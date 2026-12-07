// تصویر شاخص ۱۶:۹ هر دوره‌ی بسته را از components/training/CourseArt.tsx (نسخه‌ی wide، با عنوان دوره و aiabed.ir)
// به PNG در public/images/courses/package/<slug>.png تبدیل می‌کند؛ همان مسیری که ستون image در seed دارد.
// فونت Vazirmatn از سایت در حال اجرا گرفته می‌شود، پس اول سایت را بالا بیاورید (npm run build && npm start).
// اجرا: npx tsx --tsconfig scripts/tsconfig.json scripts/export-course-images.tsx [http://localhost:3000]
import { mkdirSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import CourseArt from "../components/training/CourseArt";
import { TRAINING_COURSES } from "../lib/content/training/package-data";
import { hasStandalonePage, trackOfCourse } from "../lib/content/training/package";

// playwright نیازمندی پروژه نیست؛ از نصب سراسری محیط خوانده می‌شود
// eslint-disable-next-line @typescript-eslint/no-require-imports
const { chromium } = require("playwright") as { chromium: any }; // eslint-disable-line @typescript-eslint/no-explicit-any

const base = process.argv[2] ?? "http://localhost:3000";
const OUT = "public/images/courses/package";
const W = 1600;
const H = 900;

(async () => {
  mkdirSync(OUT, { recursive: true });
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 1 });
  // فقط برگه‌های سبک (فونت‌ها) و کلاس متغیر فونت را از سایت برمی‌داریم
  await page.goto(`${base}/about`, { waitUntil: "load" });
  const head = await page.evaluate(() =>
    [...document.querySelectorAll('link[rel="stylesheet"]')].map((l) => `<link rel="stylesheet" href="${(l as HTMLLinkElement).href}">`).join(""),
  );
  const htmlClass = await page.evaluate(() => document.documentElement.className + " " + document.body.className);
  for (const c of TRAINING_COURSES.filter(hasStandalonePage)) {
    const svg = renderToStaticMarkup(<CourseArt course={c} trackSlug={trackOfCourse(c)!.slug} wide />);
    await page.setContent(
      `<!doctype html><html class="${htmlClass}"><head>${head}<style>html,body{margin:0}#art>div{width:${W}px;height:${H}px}</style></head><body class="${htmlClass}"><div id="art" style="width:${W}px;height:${H}px">${svg}</div></body></html>`,
      { waitUntil: "load" },
    );
    await page.evaluate(() => document.fonts.ready);
    await page.locator("#art").screenshot({ path: `${OUT}/${c.slug}.png` });
    console.log(`${OUT}/${c.slug}.png`);
  }
  await browser.close();
})();
