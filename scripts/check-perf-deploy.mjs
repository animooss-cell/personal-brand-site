// بررسی خودکار بعد از deploy (نسخه‌ی پیش‌نمایش یا سایت زنده): کش صفحه‌ها، نبودِ supabase.co در HTML،
// ادمین، ریدایرکت‌ها، /img، نسخه‌ی Markdown و فایل‌های سئو. فقط درخواست GET/HEAD می‌فرستد و چیزی را تغییر نمی‌دهد.
// اجرا: node scripts/check-perf-deploy.mjs https://personal-brand-site-preview.<subdomain>.workers.dev
//       node scripts/check-perf-deploy.mjs https://aiabed.ir
import { createRequire } from "node:module";
const require = createRequire(import.meta.url);

const base = (process.argv[2] || "").replace(/\/$/, "");
if (!base) {
  console.error("نشانی سایت را بدهید: node scripts/check-perf-deploy.mjs https://...");
  process.exit(2);
}

let failed = 0;
const report = (ok, label, detail = "") => {
  if (!ok) failed++;
  console.log(`${ok ? "PASS" : "FAIL"}  ${label}${detail ? `  — ${detail}` : ""}`);
};
const get = (path, init = {}) => fetch(base + path, { redirect: "manual", ...init });

// ۱) صفحه‌های عمومی: کش‌پذیر (s-maxage)، نه no-store. درخواست دوم تا اثر کش هم دیده شود.
const PUBLIC = ["/", "/about", "/services", "/services/courses", "/services/digital-transformation-ai-package",
  "/services/ai-training-ahvaz", "/services/corporate-ai-training", "/blog", "/news", "/contact", "/case-studies"];
const htmlByPath = {};
for (const path of PUBLIC) {
  await get(path);
  const t0 = performance.now();
  const res = await get(path);
  const ttfb = Math.round(performance.now() - t0);
  const html = await res.text();
  htmlByPath[path] = html;
  const cc = res.headers.get("cache-control") || "";
  const cache = res.headers.get("x-opennext-cache") || res.headers.get("x-nextjs-cache") || "-";
  report(res.status === 200 && /s-maxage=\d+/.test(cc) && !/no-store/.test(cc), `کش ${path}`,
    `${res.status} | ${cc || "بدون cache-control"} | cache=${cache} | cf=${res.headers.get("cf-cache-status") || "-"} | ${ttfb}ms`);
}

// ۲) هیچ نشانی supabase.co در HTML، به‌جز فیلد image داخل JSON-LD (که عمداً دست نخورده است)
const ldImage = /\\*"image\\*":\s*\[?\\*"$/;
for (const [path, html] of Object.entries(htmlByPath)) {
  const bad = [];
  for (const m of html.matchAll(/https:\/\/[a-z0-9-]+\.supabase\.co[^"'\s\\)]*/g)) {
    if (!ldImage.test(html.slice(Math.max(0, m.index - 20), m.index))) bad.push(m[0]);
  }
  report(bad.length === 0, `بدون supabase.co در HTML ${path}`, bad.length ? `${bad.length} مورد، مثلاً ${bad[0]}` : "");
}

// ۳) /img: یک نشانی تصویر از خود صفحه‌ها برداشته و بررسی می‌شود
const imgPath = Object.values(htmlByPath).join("\n").match(/\/img\/[^"\s&]+(?:\?w=\d+(?:&amp;|&)q=\d+)?/)?.[0]?.replace(/&amp;/g, "&");
if (imgPath) {
  const res = await get(imgPath);
  report(res.ok && (res.headers.get("content-type") || "").startsWith("image/") && /immutable/.test(res.headers.get("cache-control") || ""),
    `تصویر ${imgPath}`, `${res.status} | ${res.headers.get("content-type")} | ${res.headers.get("cache-control")}`);
} else {
  console.log("INFO  هیچ نشانی /img در صفحه‌ها نبود (شاید هیچ تصویری از Supabase در این صفحه‌ها نیست)");
}

// ۴) ادمین: کش نمی‌شود و بدون ورود به صفحه‌ی login می‌رود
for (const path of ["/admin", "/admin/dashboard"]) {
  const res = await get(path);
  const loc = res.headers.get("location") || "";
  report([302, 303, 307, 308].includes(res.status) && loc.includes("/admin/login") && !/s-maxage/.test(res.headers.get("cache-control") || ""),
    `ادمین ${path}`, `${res.status} → ${loc}`);
}
{
  const res = await get("/admin/login");
  const html = await res.text();
  report(res.status === 200 && /type="password"/.test(html), "صفحه‌ی /admin/login", `${res.status}`);
}

// ۵) ریدایرکت‌ها: همه‌ی ۲۲ مورد next.config.js و دو نمونه از ریدایرکت‌های middleware
const redirects = await require("../next.config.js").redirects();
let redirectOk = 0;
for (const r of redirects) {
  const res = await get(r.source);
  const loc = new URL(res.headers.get("location") || "", base);
  const status = r.statusCode ?? (r.permanent ? 308 : 307);
  if (res.status === status && loc.pathname + loc.hash === r.destination) redirectOk++;
  else report(false, `ریدایرکت ${r.source}`, `${res.status} → ${loc.pathname}${loc.hash}، انتظار ${status} → ${r.destination}`);
}
report(redirectOk === redirects.length, `ریدایرکت‌های next.config.js`, `${redirectOk}/${redirects.length}`);
for (const [from, to] of [["/blog?page=2", "/blog/page/2"], [`/blog/category/${encodeURIComponent("هوش مصنوعی")}`, "/blog/category/ai"]]) {
  const res = await get(from);
  const loc = new URL(res.headers.get("location") || "", base);
  report(res.status === 301 && loc.pathname === to, `ریدایرکت middleware ${decodeURIComponent(from)}`, `${res.status} → ${loc.pathname}`);
}

// ۶) نسخه‌ی Markdown و فایل‌های سئو
{
  const res = await get("/", { headers: { Accept: "text/markdown" } });
  report(res.status === 200 && (res.headers.get("content-type") || "").includes("text/markdown"), "Markdown صفحه‌ی اصلی", res.headers.get("content-type") || "");
}
for (const path of ["/sitemap.xml", "/robots.txt", "/llms.txt", "/llms-full.txt"]) {
  const res = await get(path);
  report(res.status === 200 && (await res.text()).length > 0, path, `${res.status}`);
}

console.log(failed ? `\n${failed} مورد FAIL` : "\nهمه PASS");
process.exit(failed ? 1 : 0);
