// کنتراست رنگ نوشتار صفحه‌ی دوره (app/services/courses/[slug]/course-prose.css) روی پس‌زمینه‌های واقعی.
// رنگ‌ها از خود فایل CSS و پس‌زمینه‌ها از app/globals.css خوانده می‌شوند (body روشن و تاریک، کادر سؤالات متداول).
// متن ≥ ۴٫۵، نشانه‌ی فهرست و زیرخط ≥ ۳. اجرا: node scripts/course-prose-contrast.mjs [--check]
import { readFileSync } from "node:fs";
const css = readFileSync(new URL("../app/services/courses/[slug]/course-prose.css", import.meta.url), "utf8");
const globals = readFileSync(new URL("../app/globals.css", import.meta.url), "utf8");

const block = (sel) => css.match(new RegExp(`(?:^|\\n)${sel.replace(/\./g, "\\.")}\\s*\\{([^}]*)\\}`))[1];
const vars = (b) => Object.fromEntries([...b.matchAll(/--([\w-]+):\s*([^;]+);/g)].map((m) => [m[1], m[2].trim()]));
const light = vars(block(".prose-content.course-prose"));
const dark = vars(block(".dark .prose-content.course-prose"));
const bgOf = (sel) => globals.match(new RegExp(`(?:^|\\n)${sel.replace(/\./g, "\\.").replace(/\[/g, "\\[")}\\s*\\{[^}]*background-color:\\s*(#[0-9a-fA-F]{6})`))[1];
const BG = {
  light: { page: bgOf("body"), faq: bgOf(".prose-content .faq-item") },
  dark: { page: bgOf(".dark body"), faq: bgOf(".dark .prose-content .faq-item") },
};

const rgb = (c) => {
  if (c.startsWith("#")) return { r: parseInt(c.slice(1, 3), 16), g: parseInt(c.slice(3, 5), 16), b: parseInt(c.slice(5, 7), 16), a: 1 };
  const [r, g, b, a = 1] = c.match(/[\d.]+/g).map(Number);
  return { r, g, b, a };
};
const blend = (fg, bg) => {
  const f = rgb(fg), b = rgb(bg);
  return { r: f.r * f.a + b.r * (1 - f.a), g: f.g * f.a + b.g * (1 - f.a), b: f.b * f.a + b.b * (1 - f.a) };
};
const lum = ({ r, g, b }) => [r, g, b].map((v) => v / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)).reduce((s, v, i) => s + v * [0.2126, 0.7152, 0.0722][i], 0);
const ratio = (fg, bg) => {
  const B = blend(bg, "#000000"), F = blend(fg, `rgb(${B.r},${B.g},${B.b})`);
  const x = lum(F), y = lum(B);
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
};

// [نقش، متغیر رنگ، پس‌زمینه، حداقل]
const PAIRS = [
  ["H2 تیتر بخش", "cp-h2", "page", 4.5],
  ["H3 جلسه", "cp-h3", "page", 4.5],
  ["H3 پرسش (کادر سؤالات)", "cp-h3", "faq", 4.5],
  ["متن بدنه و فهرست", "cp-body", "page", 4.5],
  ["متن پاسخ سؤالات", "cp-body", "faq", 4.5],
  ["برچسب اول جمله", "cp-label", "page", 4.5],
  ["برچسب «تمرین:» (accent-amber)", "accent-amber", "page", 4.5],
  ["لینک (accent-teal)", "accent-teal", "page", 4.5],
  ["لینک در هاور", "cp-link-hover", "page", 4.5],
  ["نشانه‌ی فهرست", "cp-marker", "page", 3],
  ["زیرخط لینک", "cp-underline", "page", 3],
];
let fail = 0;
const out = ["| نقش | حالت | رنگ روی پس‌زمینه | کنتراست | حداقل | نتیجه |", "|---|---|---|---|---|---|"];
for (const [mode, v] of [["روشن", light], ["تاریک", dark]]) {
  const bg = mode === "روشن" ? BG.light : BG.dark;
  const vv = { ...light, ...v };
  for (const [name, key, where, min] of PAIRS) {
    const r = ratio(vv[key], bg[where]);
    if (r < min) fail++;
    out.push(`| ${name} | ${mode} | ${vv[key]} روی ${bg[where]} | ${r.toFixed(2)} | ${min} | ${r >= min ? "✅" : "❌"} |`);
  }
  // mark: متن روی پس‌زمینه‌ی mark که خودش روی پس‌زمینه‌ی صفحه نشسته است
  const mb = blend(vv["cp-mark-bg"], bg.page);
  const r = ratio(vv["cp-mark-fg"], `rgb(${mb.r},${mb.g},${mb.b})`);
  if (r < 4.5) fail++;
  out.push(`| mark (accent-amber) | ${mode} | ${vv["cp-mark-fg"]} روی ${vv["cp-mark-bg"]} | ${r.toFixed(2)} | 4.5 | ${r >= 4.5 ? "✅" : "❌"} |`);
}
console.log(out.join("\n"));
console.log(`\n${out.length - 2} جفت، ${fail} رد. پس‌زمینه‌ها: روشن ${BG.light.page} (کادر سؤالات ${BG.light.faq})، تاریک ${BG.dark.page} (کادر سؤالات ${BG.dark.faq})`);
if (process.argv.includes("--check") && fail) process.exit(1);
