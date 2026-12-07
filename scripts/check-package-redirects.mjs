// بررسی ریدایرکت‌های صفحه‌های قدیمی بسته‌ی آموزشی.
// ۱) فهرست next.config.js با package-data.ts یکی است.
// ۲) با آدرس سایت (مثلاً http://localhost:3000)، هر آدرس قدیمی ۳۰۱ می‌دهد، مستقیم (بدون زنجیره) به مقصد درست می‌رود و مقصد ۲۰۰ است.
// اجرا: node scripts/check-package-redirects.mjs [http://localhost:3000]
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
const base = process.argv[2];
const src = readFileSync(new URL("../lib/content/training/package-data.ts", import.meta.url), "utf8");
const courses = JSON.parse(src.match(/TRAINING_COURSES: TrainingCourse\[\] = (\[[\s\S]*?\n\]);/)[1]);
const tracks = JSON.parse(src.match(/TRAINING_TRACKS: TrainingTrack\[\] = (\[[\s\S]*?\n\]);/)[1]);
const HUB = "/services/digital-transformation-ai-package";
const expected = tracks.flatMap((t) => [
  [`${HUB}/${t.slug}`, `${HUB}#${t.slug}`],
  ...t.courseIds.map((id) => courses.find((c) => c.id === id)).map((c) => [`${HUB}/${t.slug}/${c.slug}`, `/services/courses/${c.slug}`]),
]);
const config = await require("../next.config.js").redirects();
let bad = 0;
for (const [from, to] of expected) {
  const r = config.find((x) => x.source === from);
  if (!r || r.destination !== to || r.statusCode !== 301) { bad++; console.log("CONFIG", from, r?.destination, r?.statusCode); }
}
console.log(`config: ${expected.length} expected, ${expected.length - bad} ok`);
if (base) {
  for (const [from, to] of expected) {
    const res = await fetch(base + from, { redirect: "manual" });
    const loc = res.headers.get("location") ?? "";
    const dest = new URL(loc, base);
    const target = await fetch(new URL(dest.pathname, base), { redirect: "manual" });
    const ok = res.status === 301 && dest.pathname + dest.hash === to && target.status === 200;
    if (!ok) bad++;
    console.log(`${ok ? "OK  " : "FAIL"} ${res.status} ${from} -> ${dest.pathname}${dest.hash} -> ${target.status}`);
  }
}
process.exit(bad ? 1 : 0);
