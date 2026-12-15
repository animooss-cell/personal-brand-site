import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, ArrowDown } from "lucide-react";
import TrainingArt from "@/components/training/TrainingArt";
import { SITE_URL } from "@/lib/site";
import { getPublishedCourses } from "@/lib/data";
import { buildBreadcrumbJsonLd, serializeJsonLd } from "@/lib/post-content";
import { fa } from "@/lib/content/training/package";
import { TRAINING_COURSES } from "@/lib/content/training/package-data";
import { isPackageCourse } from "@/lib/content/training/program";
import { PACKAGE_PATH, coursePagePath, coursesCatalog as c, packageTracks } from "@/lib/content/courses-catalog";
import CatalogCourseCard, { catalogSecondaryButton } from "@/components/courses-page/CatalogCourseCard";

// فهرست دوره‌ها. دوره‌های آماده از Supabase می‌آیند و هر ۱۲ ساعت تازه می‌شوند (revalidate پایین)؛ صفحه پارامتر پویا ندارد.
// صفحه‌ی کم‌تغییر: ISR هر ۱۲ ساعت (بودجه‌ی نوشتن KV؛ docs/perf/cache-images.md)
export const revalidate = 43200;

export const metadata: Metadata = {
  title: c.title,
  description: c.description,
  alternates: { canonical: c.path },
  openGraph: { title: c.title, description: c.description, url: c.path },
};

// رنگ‌ها و دکمه‌های فقط همین صفحه (کلاس‌های Tailwind داخل همین فایل؛ چیزی به استایل سراسری اضافه نشده است).
// مرکب #0A2540 برای زمینه‌ی هیرو و فراخوان و متن تیره؛ سبز #00C389 فقط روی دکمه‌ی اصلی.
const INK_BG = "bg-[#0A2540]";
const H2 = "[text-wrap:balance] text-3xl font-black leading-tight text-[#0A2540] md:text-5xl dark:text-white";

// سه سطح دکمه: اصلی (سبز پر، متن مرکب ۶٫۷۸)، ثانویه (خط‌دار، catalogSecondaryButton)، متنی
const primaryButton =
  "inline-flex min-h-12 cursor-pointer items-center gap-2 rounded-full bg-[#00C389] px-7 py-3 text-base font-bold text-[#0A2540] transition-transform duration-200 hover:-translate-y-0.5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white motion-reduce:transform-none";
const textOnDark =
  "inline-flex min-h-12 cursor-pointer items-center gap-2 px-1 text-base font-bold text-white hover:text-brand-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white";
const textOnLight =
  "inline-flex min-h-12 cursor-pointer items-center gap-2 px-1 text-base font-bold text-[#0F4C81] hover:text-brand-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0F4C81] dark:text-brand-200 dark:hover:text-brand-100 dark:focus-visible:outline-brand-200";

// «برگزار شده» از داده‌ی بسته (فقط دوره‌ی مهندسی پرامپت)
const DELIVERED = new Set(TRAINING_COURSES.filter((k) => k.delivered).map((k) => k.slug));

export default async function CoursesCatalogPage() {
  const courses = await getPublishedCourses();
  const tracks = packageTracks();
  const l = c.labels;
  // دوره‌های عمومی در بخش خودشان؛ دوره‌های بسته زیر مسیرشان
  const generalCourses = courses.filter((k) => !isPackageCourse(k));
  const packageCourses = courses.filter(isPackageCourse);

  const itemListJsonLd = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: c.name,
    url: `${SITE_URL}${c.path}`,
    itemListElement: [
      ...courses.map((k) => ({
        name: k.title,
        url: `${SITE_URL}${coursePagePath(k.slug)}`,
      })),
      ...tracks.map(({ track: t, path }) => ({
        name: c.package.trackTitle(t.name),
        url: `${SITE_URL}${path}`,
      })),
    ].map((item, i) => ({ "@type": "ListItem", position: i + 1, ...item })),
  };
  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: "خانه", path: "/" },
    { name: "خدمات", path: "/services" },
    { name: c.name, path: c.path },
  ]);

  return (
    <div dir="rtl" className="courses-page">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(itemListJsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(breadcrumbJsonLd) }} />

      {/* هیرو: تیتر، یک جمله، دکمه‌ی اصلی رزرو جلسه و دو دکمه‌ی متنی برای پرش به بخش‌ها */}
      <section className={`${INK_BG} px-4 pb-20 pt-16 md:px-8 md:pb-28 md:pt-24`}>
        <div className="mx-auto grid max-w-6xl items-center gap-12 lg:grid-cols-[1.5fr_1fr]">
          <div className="fade-in-up">
            <h1 className="[text-wrap:balance] text-4xl font-black leading-[1.2] text-white sm:text-5xl md:text-[56px] lg:text-[64px] xl:text-[72px] lg:leading-[1.15]">{c.hero.title}</h1>
            <p className="mt-6 max-w-2xl text-lg leading-9 text-slate-200 md:mt-8 md:text-xl md:leading-10">{c.hero.lead}</p>
            <div className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-3">
              <Link href="/contact" className={primaryButton}>
                {c.hero.cta}
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              </Link>
              <div className="flex flex-wrap gap-x-6">
              <a href={`#${c.ready.id}`} className={textOnDark}>
                {c.hero.primary}
                <ArrowDown className="h-4 w-4" aria-hidden="true" />
              </a>
              <a href={`#${c.package.id}`} className={textOnDark}>
                {c.hero.secondary}
                <ArrowDown className="h-4 w-4" aria-hidden="true" />
              </a>
              </div>
            </div>
          </div>
          <TrainingArt art="package" priority className="fade-in-up hidden rounded-[2rem] md:block" />
        </div>
      </section>

      {/* دوره‌های عمومی (غیر از بسته) */}
      <section id={c.ready.id} className="scroll-mt-28 px-4 py-20 md:px-8 md:py-28">
        <div className="mx-auto max-w-6xl">
          <h2 className={H2}>{c.ready.heading}</h2>
          <p className="mt-5 max-w-3xl text-lg leading-9 text-slate-800 dark:text-slate-200">{c.ready.lead}</p>
          {generalCourses.length > 0 ? (
            <ul className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {generalCourses.map((k, i) => (
                <CatalogCourseCard key={k.id} course={k} index={i} delivered={DELIVERED.has(k.slug)} />
              ))}
            </ul>
          ) : (
            <p className="mt-12 max-w-3xl rounded-3xl bg-brand-50 p-8 text-lg leading-9 text-[#0A2540] dark:bg-slate-900 dark:text-white">{c.ready.empty}</p>
          )}
        </div>
      </section>

      {/* بسته آموزش سازمانی: سرآغاز روی نعنایی، سپس ۱۴ دوره زیر چهار مسیر */}
      <section id={c.package.id} className="scroll-mt-28">
        <div className="bg-brand-50 px-4 py-20 md:px-8 md:py-24 dark:bg-slate-900">
          <div className="fade-in-up mx-auto max-w-6xl">
            <h2 className={`max-w-4xl ${H2}`}>{c.package.heading}</h2>
            <p className="mt-5 max-w-3xl text-lg leading-9 text-slate-800 dark:text-slate-200">{c.package.lead}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href={PACKAGE_PATH} className={catalogSecondaryButton}>
                {c.package.hubLink}
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>

        <div className="bg-white px-4 pb-20 md:px-8 md:pb-28 dark:bg-transparent">
          <div className="mx-auto max-w-6xl">
            {tracks.map(({ track: t, path, courses: list }) => {
              const cards = packageCourses.filter((k) => k.track === t.slug);
              return (
                <article key={t.id} aria-labelledby={`track-${t.slug}`} className="pt-20 md:pt-28">
                  <div>
                      <h3 id={`track-${t.slug}`} className="[text-wrap:balance] text-2xl font-black leading-snug text-[#0A2540] md:text-4xl dark:text-white">
                        {c.package.trackTitle(t.name)}
                      </h3>
                      <p className="mt-3 text-lg font-bold text-[#0F4C81] md:text-xl dark:text-brand-200">{t.headline}</p>
                      <p className="mt-3 max-w-3xl text-base leading-8 text-slate-800 dark:text-slate-200">{t.goal}</p>
                    <dl className="mt-5 flex flex-wrap gap-x-8 gap-y-2 text-base leading-7">
                      {[
                        { label: l.duration, value: `${fa(t.totalHours)} ساعت در ${fa(list.length)} دوره` },
                        { label: l.audience, value: t.audience },
                        { label: l.format, value: c.package.format },
                      ].map((f) => (
                        <div key={f.label} className="flex gap-2">
                          <dt className="shrink-0 font-bold text-[#0A2540] dark:text-white">{f.label}:</dt>
                          <dd className="text-slate-700 dark:text-slate-300">{f.value}</dd>
                        </div>
                      ))}
                    </dl>
                  </div>
                  {cards.length > 0 ? (
                    // ۲ یا ۴ دوره در دو ستون، بقیه در سه ستون؛ تا کارت تنها در ردیف آخر نماند
                    <ul className={`mt-10 grid gap-6 sm:grid-cols-2 ${cards.length % 2 === 0 && cards.length < 6 ? "" : "lg:grid-cols-3"}`}>
                      {cards.map((k, i) => (
                        <CatalogCourseCard key={k.id} course={k} index={i} heading="h4" delivered={DELIVERED.has(k.slug)} />
                      ))}
                    </ul>
                  ) : (
                    // اگر دیتابیس در دسترس نباشد، فهرست عنوان‌ها از داده‌ی بسته
                    <ul className="mt-8 space-y-3 text-base leading-7 text-[#0A2540] dark:text-white">
                      {list.map((k) => (
                        <li key={k.id} className="flex items-baseline justify-between gap-6">
                          <span className="font-semibold">{k.title}</span>
                          <span className="shrink-0 text-slate-700 dark:text-slate-300">{fa(k.hours)} ساعت</span>
                        </li>
                      ))}
                    </ul>
                  )}
                  <Link href={path} className={`mt-6 ${textOnLight}`}>
                    {c.package.button(t.name)}
                    <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                  </Link>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* قالب‌های دیگر برگزاری: دو مسیر دیگر، هرکدام با دکمه */}
      <section className="bg-brand-50 px-4 py-20 md:px-8 md:py-28 dark:bg-slate-900">
        <div className="mx-auto max-w-6xl">
          <h2 className={H2}>{c.others.heading}</h2>
          <ul className="mt-10 grid gap-10 md:grid-cols-2">
            {c.others.items.map((item) => (
              <li key={item.href} className="flex flex-col">
                <p className="text-lg leading-9 text-slate-800 dark:text-slate-200">{item.text}</p>
                <Link href={item.href} className={`mt-5 ${catalogSecondaryButton}`}>
                  {item.label}
                  <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* فراخوان پایانی روی مرکب */}
      <section className={`${INK_BG} px-4 py-20 md:px-8 md:py-28`}>
        <div className="mx-auto grid max-w-6xl gap-10 md:grid-cols-[1.4fr_1fr] md:items-center">
          <div>
            <h2 className="[text-wrap:balance] text-3xl font-black leading-tight text-white md:text-5xl">{c.cta.heading}</h2>
            <p className="mt-5 text-lg leading-9 text-slate-200 md:text-xl">{c.cta.text}</p>
          </div>
          <div className="flex flex-wrap gap-4 md:justify-end">
            <Link href="/contact" className={primaryButton}>
              {c.cta.button}
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
