// کنتراست همه‌ی جفت‌های متن/زمینه و دکمه/متن دکمه در رنگ‌بندی صفحه‌های دوره‌ها.
// اجرا: node scripts/training-contrast.mjs  (خروجی: جدول Markdown؛ با --check اگر جفتی زیر حد باشد خطا می‌دهد)
import { readFileSync } from "node:fs";

const P = JSON.parse(readFileSync(new URL("../lib/content/training/palette.json", import.meta.url), "utf8"));
const hex = (name) => P.colors[name];
const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const lin = (c) => {
  const s = c / 255;
  return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
};
const lum = ([r, g, b]) => 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
const ratio = (a, b) => {
  const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m);
  return (x + 0.05) / (y + 0.05);
};
// متن نیمه‌شفاف روی زمینه: رنگ نهایی پس از ترکیب
const blend = (fg, alpha, bg) => fg.map((c, i) => Math.round(c * alpha + bg[i] * (1 - alpha)));
const toHex = (c) => "#" + c.map((v) => v.toString(16).padStart(2, "0")).join("").toUpperCase();

const rows = [];
const fails = [];
const add = (kind, where, what, fg, bg, min) => {
  const r = ratio(fg, bg);
  const ok = r >= min;
  if (!ok) fails.push(`${kind} ${where} ${what} ${r.toFixed(2)} < ${min}`);
  rows.push(`| ${kind} | ${where} | ${what} | ${toHex(fg)} روی ${toHex(bg)} | ${r.toFixed(2)} | ${min} | ${ok ? "✅" : "❌"} |`);
};

for (const [gname, g] of Object.entries(P.grounds)) {
  for (const mode of ["light", "dark"]) {
    const bgName = mode === "light" ? g.bg : g.darkBg;
    const tone = mode === "light" ? g.tone : g.darkTone;
    const bg = rgb(hex(bgName));
    const where = `${g.label} (${mode === "light" ? "روشن" : "تاریک"})`;
    for (const [role, t] of Object.entries(P.text[tone])) {
      const fg = blend(rgb(hex(t.color)), t.alpha, bg);
      // تیتر حداقل ۲۴px است (متن بزرگ)، بقیه متن عادی
      add("متن", where, role, fg, bg, role === "heading" ? 3 : 4.5);
    }
    const set = tone === "dark" ? P.buttons.dark : bgName === "green50" ? P.buttons.lightOnMint : P.buttons.light;
    for (const [role, b] of Object.entries(set)) {
      add("دکمه (متن)", where, role, rgb(hex(b.fg)), rgb(hex(b.bg)), 4.5);
      // مرز دکمه نسبت به زمینه (WCAG 1.4.11، اجزای رابط): حداقل ۳. اگر دکمه حاشیه‌ی ۲px دارد، حاشیه سنجیده می‌شود.
      add("دکمه (مرز)", where, b.border ? `${role} (حاشیه‌ی ۲px)` : role, rgb(hex(b.border ?? b.bg)), bg, 3);
    }
  }
}

console.log("| نوع | زمینه | نقش | رنگ | کنتراست | حداقل | نتیجه |\n|---|---|---|---|---|---|---|\n" + rows.join("\n"));
if (fails.length) {
  console.error(`\n${fails.length} pair(s) below minimum:\n` + fails.join("\n"));
  if (process.argv.includes("--check")) process.exit(1);
}
