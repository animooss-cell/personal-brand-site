import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, Download } from "lucide-react";
import { SITE_URL } from "@/lib/site";
import { personRef } from "@/lib/schema";
import { buildBreadcrumbJsonLd, serializeJsonLd } from "@/lib/post-content";
import { TRAINING_TRACKS } from "@/lib/content/training/package-data";
import { HUB_PATH, coursePath, hasStandalonePage, coursesOf, fa, getTrack, industryModule, trackPath, trainingPackage } from "@/lib/content/training/package";

export const revalidate = 300;
export const dynamicParams = false;

export function generateStaticParams() {
  return TRAINING_TRACKS.map((t) => ({ track: t.slug }));
}

export function generateMetadata({ params }: { params: { track: string } }): Metadata {
  const t = getTrack(params.track);
  if (!t) return {};
  const title = `دوره‌های هوش مصنوعی برای ${t.name} | سرفصل کامل`;
  const description = `${t.goal} ${fa(t.courseIds.length)} دوره، مجموعاً ${fa(t.totalHours)} ساعت، با سرفصل جلسه‌به‌جلسه و PDF.`;
  return { title, description, alternates: { canonical: trackPath(t) }, openGraph: { title, description, url: trackPath(t) } };
}

const ctaClass =
  "inline-flex cursor-pointer items-center gap-2 rounded-full bg-cta px-7 py-3.5 text-base font-semibold text-cta-fg transition-colors duration-200 hover:bg-cta-hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white";

export default function TrainingTrackPage({ params }: { params: { track: string } }) {
  const t = getTrack(params.track);
  if (!t) notFound();
  const courses = coursesOf(t);
  const mod = industryModule();
  const idx = TRAINING_TRACKS.findIndex((x) => x.id === t.id);
  const next = TRAINING_TRACKS[idx + 1];
  const url = `${SITE_URL}${trackPath(t)}`;

  const listJsonLd = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: `دوره‌های ${t.name}`,
    url,
    itemListElement: courses.map((c, i) => ({
      "@type": "ListItem",
      position: i + 1,
      item: {
        "@type": "Course",
        name: c.title,
        description: c.goal,
        provider: personRef,
        timeRequired: `PT${c.hours}H`,
        inLanguage: "fa",
        syllabusSections: c.sessions.map((s) => ({ "@type": "Syllabus", name: s.title, description: s.topics.join("، ") })),
        hasCourseInstance: { "@type": "CourseInstance", courseMode: ["Onsite", "Online"] },
      },
    })),
  };
  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: "خانه", path: "/" },
    { name: "خدمات", path: "/services" },
    { name: trainingPackage.name, path: HUB_PATH },
    { name: t.name, path: trackPath(t) },
  ]);

  return (
    <div dir="rtl">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(listJsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(breadcrumbJsonLd) }} />

      <section className="bg-brand-700 px-4 py-14 md:px-8 md:py-20">
        <div className="fade-in-up mx-auto max-w-6xl">
          <h1 className="max-w-4xl text-3xl font-extrabold leading-tight text-white sm:text-4xl md:text-6xl md:leading-tight">
            دوره‌های هوش مصنوعی برای {t.name}
          </h1>
          <p className="mt-6 max-w-3xl text-lg leading-8 text-white md:text-xl md:leading-9">{t.goal}</p>
          <p className="mt-6 text-lg text-white">
            <span className="text-4xl font-extrabold">{fa(t.totalHours)}</span> ساعت در {fa(t.courseIds.length)} دوره
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-12 md:px-8 md:py-16">
        <div><Link href={HUB_PATH} className="mb-8 inline-flex items-center gap-2 text-base font-semibold text-brand-700 underline underline-offset-4 hover:no-underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-700 dark:text-brand-300">
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
          همه‌ی مسیرهای {trainingPackage.name}
        </Link></div>
        <h2 className="mb-6 text-2xl font-extrabold text-slate-900 dark:text-white md:text-3xl">فهرست دوره‌ها</h2>
        <ol className="grid gap-3 md:grid-cols-2">
          {courses.map((c) => (
            <li key={c.id}>
              <a href={`#course-${c.id}`} className="flex items-baseline justify-between gap-4 rounded-2xl bg-brand-50 px-5 py-4 text-base font-semibold leading-7 text-slate-900 hover:bg-brand-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-700 dark:bg-slate-800 dark:text-white dark:hover:bg-slate-700">
                <span>{c.title}</span>
                <span className="shrink-0 font-normal">{fa(c.hours)} ساعت</span>
              </a>
            </li>
          ))}
        </ol>
      </section>

      {courses.map((c, i) => (
        <section
          key={c.id}
          id={`course-${c.id}`}
          className={`scroll-mt-24 px-4 py-14 md:px-8 md:py-20 ${i % 2 === 0 ? "bg-white dark:bg-slate-950" : "bg-brand-50 dark:bg-slate-900"}`}
        >
          <div className="mx-auto max-w-6xl">
            <h2 className="max-w-4xl text-2xl font-extrabold leading-tight text-slate-900 dark:text-white sm:text-3xl md:text-4xl md:leading-tight">{c.title}</h2>
            <p className="mt-4 text-lg text-slate-900 dark:text-white">
              <span className="text-4xl font-extrabold text-brand-700 dark:text-brand-300">{fa(c.hours)}</span> ساعت
              {c.delivered && <span className="mr-4 font-semibold text-brand-700 dark:text-brand-300">برگزار شده است</span>}
            </p>
            <p className="mt-5 max-w-3xl text-base leading-8 text-slate-800 dark:text-slate-200 md:text-lg md:leading-9">{c.goal}</p>

            <dl className="mt-8 grid gap-6 md:grid-cols-2">
              <div>
                <dt className="text-lg font-bold text-slate-900 dark:text-white">مخاطب</dt>
                <dd className="mt-1 text-base leading-8 text-slate-800 dark:text-slate-200">{c.audience}</dd>
              </div>
              <div>
                <dt className="text-lg font-bold text-slate-900 dark:text-white">پیش‌نیاز</dt>
                <dd className="mt-1 text-base leading-8 text-slate-800 dark:text-slate-200">{c.prereq}</dd>
              </div>
            </dl>

            <h3 className="mt-10 text-xl font-bold text-slate-900 dark:text-white">در پایان دوره چه دارید</h3>
            <ul className="mt-3 list-disc space-y-1 pr-6 text-base leading-8 text-slate-800 dark:text-slate-200">
              {c.outputs.map((o) => (
                <li key={o}>{o}</li>
              ))}
            </ul>

            <h3 className="mt-10 text-xl font-bold text-slate-900 dark:text-white">سرفصل جلسه‌به‌جلسه</h3>
            <ol className="mt-4 space-y-3">
              {c.sessions.map((s) => (
                <li key={s.title}>
                  <details className={`group rounded-2xl ${i % 2 === 0 ? "bg-brand-50 dark:bg-slate-800" : "bg-white dark:bg-slate-800"}`} open>
                    <summary className="cursor-pointer list-none rounded-2xl px-5 py-4 text-lg font-bold text-slate-900 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-700 dark:text-white [&::-webkit-details-marker]:hidden">
                      {s.title}
                    </summary>
                    <div className="px-5 pb-5">
                      <ul className="list-disc space-y-1 pr-6 text-base leading-8 text-slate-800 dark:text-slate-200">
                        {s.topics.map((tp) => (
                          <li key={tp}>{tp}</li>
                        ))}
                      </ul>
                      <p className="mt-4 text-base leading-8 text-slate-900 dark:text-white">
                        <span className="font-bold">تمرین: </span>
                        {s.activity}
                      </p>
                    </div>
                  </details>
                </li>
              ))}
            </ol>
            {c.note && <p className="mt-6 text-base leading-8 text-slate-800 dark:text-slate-200">{c.note}</p>}
            {hasStandalonePage(c) && (
              <Link href={coursePath(c)} className="mt-8 ml-6 inline-flex items-center gap-2 text-base font-semibold text-brand-700 underline underline-offset-4 hover:no-underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-700 dark:text-brand-300">
                صفحه‌ی اختصاصی این دوره
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              </Link>
            )}
            <a href={c.pdf} download className="mt-8 inline-flex items-center gap-2 text-base font-semibold text-brand-700 underline underline-offset-4 hover:no-underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-700 dark:text-brand-300">
              <Download className="h-4 w-4" aria-hidden="true" />
              دانلود PDF همین دوره
            </a>
          </div>
        </section>
      ))}

      {mod && t.id === 3 && (
        <section className="mx-auto max-w-6xl px-4 py-14 md:px-8">
          <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white md:text-3xl">ماژول اختیاری برای صنعت</h2>
          <p className="mt-3 max-w-3xl text-base leading-8 text-slate-800 dark:text-slate-200">
            {mod.title}؛ {fa(mod.hours)} ساعت، قابل افزودن به هر دوره.{" "}
            <a href={mod.pdf} download className="font-semibold text-brand-700 underline underline-offset-4 hover:no-underline dark:text-brand-300">
              سرفصل ماژول (PDF)
            </a>
          </p>
        </section>
      )}

      <section className="px-4 py-14 md:px-8 md:py-20">
        <div className="mx-auto grid max-w-6xl gap-8 rounded-3xl bg-brand-dark px-6 py-14 md:grid-cols-[1.4fr_1fr] md:items-center md:px-12">
          <div>
            <h2 className="text-3xl font-extrabold text-white md:text-4xl">این مسیر را برای تیم خودتان می‌خواهید؟</h2>
            <p className="mt-4 text-lg leading-8 text-white">
              تعداد شرکت‌کنندگان و هدف‌تان را بگویید تا ترکیب دوره‌ها را مشخص کنیم.
              {next && (
                <>
                  {" "}
                  مسیر بعدی: <Link href={trackPath(next)} className="font-semibold underline underline-offset-4 hover:no-underline">{next.name}</Link>
                </>
              )}
            </p>
          </div>
          <div className="flex flex-wrap gap-4 md:justify-end">
            <Link href="/contact" className={ctaClass}>
              {trainingPackage.cta.button}
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
