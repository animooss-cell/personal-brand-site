import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, Download } from "lucide-react";
import { SITE_URL } from "@/lib/site";
import { personRef } from "@/lib/schema";
import { buildBreadcrumbJsonLd, serializeJsonLd } from "@/lib/post-content";
import { TRAINING_COURSES, TRAINING_FULL_PDF, TRAINING_PATHS, TRAINING_TRACKS } from "@/lib/content/training/package-data";
import { coursesOf, fa, industryModule, trainingPackage as p } from "@/lib/content/training/package";
import { isPackageCourse, packageProgram } from "@/lib/content/training/program";
import { COURSES_CATALOG_PATH } from "@/lib/content/courses-catalog";
import { getPublishedCourses } from "@/lib/data";
import TrainingFaq from "@/components/training/TrainingFaq";
import CourseCard from "@/components/CourseCard";

// صفحه‌ی کم‌تغییر: ISR هر ۱۲ ساعت (بودجه‌ی نوشتن KV؛ docs/perf/cache-images.md)
export const revalidate = 43200;

export const metadata: Metadata = {
  title: p.title,
  description: p.description,
  alternates: { canonical: p.path },
  openGraph: { title: p.title, description: p.description, url: p.path },
};

// دکمه‌ی ثانویه روی زمینه‌ی سبز تیره: متن مرکب روی سفید
const lightButton =
  "inline-flex min-h-12 cursor-pointer items-center gap-2 rounded-full bg-white px-7 py-3.5 text-base font-semibold text-[#0A2540] transition-transform duration-200 hover:-translate-y-0.5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white motion-reduce:transform-none";
// دکمه‌ی ثانویه روی زمینه‌ی روشن: متن سفید روی brand-700 (۵٫۷)
const darkButton =
  "inline-flex min-h-12 w-fit cursor-pointer items-center gap-2 rounded-full bg-brand-700 px-7 py-3 text-base font-bold text-white transition-transform duration-200 hover:-translate-y-0.5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-700 motion-reduce:transform-none dark:focus-visible:outline-brand-300";
// دکمه‌ی پرش به بخش هر مسیر: نعنایی با متن و حاشیه‌ی آبی
const anchorButton =
  "inline-flex min-h-12 cursor-pointer items-center rounded-full border-2 border-[#0F4C81] bg-brand-100 px-5 py-2.5 text-base font-bold text-[#0F4C81] transition-transform duration-200 hover:-translate-y-0.5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0F4C81] motion-reduce:transform-none dark:border-transparent dark:bg-white dark:text-[#0A2540] dark:focus-visible:outline-white";

// جمله‌ی فرق این دوره‌ها با دوره‌های عمومی سایت؛ فقط از واقعیت‌های بسته (درون‌سازمانی، به تفکیک نقش، سرفصل جلسه‌به‌جلسه و PDF)
const tracksLead =
  "این ۱۴ دوره درون‌سازمانی‌اند و هرکدام برای یک نقش مشخص در سازمان نوشته شده است. کارت هر دوره برچسب «آموزش سازمانی تحول دیجیتال و هوشمندسازی» دارد و صفحه‌اش سرفصل جلسه‌به‌جلسه و PDF همان دوره را نشان می‌دهد. دوره‌های عمومی سایت در فهرست دوره‌ها هستند.";

const ctaClass =
  "inline-flex cursor-pointer items-center gap-2 rounded-full bg-cta px-7 py-3.5 text-base font-semibold text-cta-fg transition-colors duration-200 hover:bg-cta-hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white";

export default async function TrainingPackagePage() {
  const url = `${SITE_URL}${p.path}`;
  const mainCourses = TRAINING_COURSES.filter((c) => c.trackId !== 0);
  const mod = industryModule();
  // کارت‌ها از سیستم عادی دوره‌ها (جدول courses) می‌آیند؛ ترتیب همان position است
  const published = (await getPublishedCourses()).filter(isPackageCourse);

  const courseJsonLd = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: p.name,
    url,
    itemListElement: mainCourses.map((c, i) => ({
      "@type": "ListItem",
      position: i + 1,
      item: {
        "@type": "Course",
        name: c.title,
        description: c.goal,
        provider: personRef,
        timeRequired: `PT${c.hours}H`,
        inLanguage: "fa",
        hasCourseInstance: { "@type": "CourseInstance", courseMode: ["Onsite", "Online"] },
      },
    })),
  };
  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: p.faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
  };
  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: "خانه", path: "/" },
    { name: "خدمات", path: "/services" },
    { name: p.name, path: p.path },
  ]);

  return (
    <div dir="rtl">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(courseJsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(faqJsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(breadcrumbJsonLd) }} />

      <section className="bg-brand-700 px-4 py-16 md:px-8 md:py-24">
        <div className="fade-in-up mx-auto grid max-w-6xl gap-12 lg:grid-cols-[1.6fr_1fr] lg:items-center lg:gap-16">
          <div>
            <h1 className="text-4xl font-extrabold leading-tight text-white md:text-6xl lg:leading-tight">{p.hero.title}</h1>
            <p className="mt-6 max-w-2xl text-lg leading-8 text-white md:text-xl md:leading-9">{p.hero.lead}</p>
            <div className="mt-10 flex flex-wrap items-center gap-4">
              <a href={TRAINING_FULL_PDF} download className={ctaClass}>
                <Download className="h-4 w-4" aria-hidden="true" />
                دانلود سرفصل کامل (PDF)
              </a>
              <Link href="/contact" className={lightButton}>
                {p.cta.button}
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
          {/* شرایط ثابت همه‌ی دوره‌های بسته */}
          <dl className="grid gap-5 rounded-3xl bg-brand-800 p-6 text-white sm:grid-cols-2 lg:grid-cols-1 lg:p-10">
            {[...packageProgram.facts, { label: "نحوه‌ی برگزاری", value: packageProgram.format }].map((f) => (
              <div key={f.label}>
                <dt className="text-base text-white/80">{f.label}</dt>
                <dd className="mt-1 text-lg font-bold leading-8">{f.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* چهار مسیر: هر مسیر یک بخش با لنگر #<slug مسیر> و کارت‌های استاندارد دوره‌ها */}
      <section className="px-4 py-16 md:px-8 md:py-24">
        <div className="mx-auto max-w-6xl">
          <h2 className="text-3xl font-extrabold text-slate-900 dark:text-white md:text-4xl">{p.tracksHeading}</h2>
          <p className="mt-6 max-w-3xl text-lg leading-9 text-slate-800 dark:text-slate-200">{tracksLead}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            {TRAINING_TRACKS.map((t) => (
              <a key={t.id} href={`#${t.slug}`} className={anchorButton}>
                {t.name}
              </a>
            ))}
            <Link href={COURSES_CATALOG_PATH} className={darkButton}>
              همه‌ی دوره‌های سایت را ببینید
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          {TRAINING_TRACKS.map((t) => {
            const cards = published.filter((k) => k.track === t.slug);
            return (
              <section key={t.id} id={t.slug} aria-labelledby={`track-${t.slug}`} className="mt-20 scroll-mt-28 md:mt-28">
                <h3 id={`track-${t.slug}`} className="text-2xl font-extrabold text-slate-900 md:text-4xl dark:text-white">
                  {t.name}
                </h3>
                <p className="mt-3 text-xl font-bold text-[#0F4C81] dark:text-brand-200">{t.headline}</p>
                <p className="mt-4 max-w-3xl text-base leading-8 text-slate-800 dark:text-slate-200">{t.goal}</p>
                <p className="mt-4 text-base text-slate-800 dark:text-slate-200">
                  <span className="text-3xl font-extrabold text-slate-900 dark:text-white">{fa(t.totalHours)}</span> ساعت در {fa(t.courseIds.length)} دوره
                </p>
                {cards.length > 0 ? (
                  <ul className="mt-10 grid gap-8 lg:grid-cols-2 xl:grid-cols-3">
                    {cards.map((k, i) => (
                      <CourseCard key={k.id} course={k} index={i} heading="h4" />
                    ))}
                  </ul>
                ) : (
                  // اگر دیتابیس در دسترس نباشد، فهرست عنوان‌ها از داده‌ی بسته
                  <ul className="mt-8 space-y-3">
                    {coursesOf(t).map((c) => (
                      <li key={c.id} className="flex items-baseline justify-between gap-4 text-base leading-7 text-slate-900 dark:text-white">
                        <span className="font-semibold">{c.title}</span>
                        <span className="shrink-0 text-slate-800 dark:text-slate-200">{fa(c.hours)} ساعت</span>
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            );
          })}

          {mod && (
            <section aria-labelledby="industry-module" className="mt-20 rounded-3xl bg-brand-50 p-7 md:mt-28 md:p-10 dark:bg-slate-900">
              <h3 id="industry-module" className="text-xl font-extrabold text-slate-900 md:text-2xl dark:text-white">
                {mod.title}
              </h3>
              <p className="mt-3 text-base font-bold text-[#0F4C81] dark:text-brand-200">{fa(mod.hours)} ساعت، قابل افزودن به هر دوره</p>
              <p className="mt-4 max-w-3xl text-base leading-8 text-slate-800 dark:text-slate-200">{mod.goal}</p>
              <a href={mod.pdf} download className={`mt-8 ${darkButton}`}>
                <Download className="h-4 w-4" aria-hidden="true" />
                {packageProgram.pdfButton}
              </a>
            </section>
          )}
        </div>
      </section>

      <section className="bg-brand-50 px-4 py-16 md:px-8 md:py-24 dark:bg-slate-900">
        <div className="mx-auto max-w-6xl">
          <h2 className="text-3xl font-extrabold text-slate-900 dark:text-white md:text-4xl">{p.pathsHeading}</h2>
          <p className="mt-4 max-w-3xl text-base leading-8 text-slate-800 dark:text-slate-200">{p.pathsLead}</p>
          <ul className="mt-10 grid gap-x-12 gap-y-8 sm:grid-cols-2 lg:grid-cols-3">
            {TRAINING_PATHS.map((x) => (
              <li key={x.name}>
                <p className="text-xl font-bold text-slate-900 dark:text-white">{x.name}</p>
                <p className="mt-2 text-base text-slate-800 dark:text-slate-200">
                  <span className="text-3xl font-extrabold text-brand-700 dark:text-brand-300">{fa(x.hours)}</span> ساعت، {x.courses}
                </p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="mx-auto max-w-4xl px-4 py-16 md:px-8 md:py-24">
        <h2 className="mb-8 text-3xl font-extrabold text-slate-900 dark:text-white md:text-4xl">{p.faqHeading}</h2>
        <TrainingFaq items={p.faqs} />
      </section>

      <section className="px-4 pb-16 md:px-8 md:pb-24">
        <div className="mx-auto grid max-w-6xl gap-8 rounded-3xl bg-brand-dark px-6 py-14 md:grid-cols-[1.4fr_1fr] md:items-center md:px-12">
          <div>
            <h2 className="text-3xl font-extrabold text-white md:text-4xl">{p.cta.heading}</h2>
            <p className="mt-4 text-lg leading-8 text-white">{p.cta.text}</p>
          </div>
          <div className="flex flex-wrap gap-4 md:justify-end">
            <Link href="/contact" className={ctaClass}>
              {p.cta.button}
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
