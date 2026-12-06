import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, Download } from "lucide-react";
import { SITE_URL } from "@/lib/site";
import { personRef } from "@/lib/schema";
import { buildBreadcrumbJsonLd, serializeJsonLd } from "@/lib/post-content";
import { TRAINING_COURSES } from "@/lib/content/training/package-data";
import {
  HUB_PATH,
  coursePath,
  fa,
  getStandaloneCourse,
  getTrack,
  hasStandalonePage,
  trackOfCourse,
  trackPath,
  trainingPackage,
} from "@/lib/content/training/package";

export const revalidate = 300;
export const dynamicParams = false;

export function generateStaticParams() {
  return TRAINING_COURSES.filter(hasStandalonePage).flatMap((c) => {
    const t = trackOfCourse(c);
    return t ? [{ track: t.slug, course: c.slug }] : [];
  });
}

type Params = { params: { track: string; course: string } };

export function generateMetadata({ params }: Params): Metadata {
  const c = getStandaloneCourse(params.track, params.course);
  if (!c) return {};
  const title = `${c.title} | دوره ${fa(c.hours)} ساعته`;
  const description = `${c.goal} ${fa(c.sessions.length)} جلسه، ${fa(c.hours)} ساعت، با سرفصل کامل و PDF.`;
  return { title, description, alternates: { canonical: coursePath(c) }, openGraph: { title, description, url: coursePath(c) } };
}

const ctaClass =
  "inline-flex cursor-pointer items-center gap-2 rounded-full bg-cta px-7 py-3.5 text-base font-semibold text-cta-fg transition-colors duration-200 hover:bg-cta-hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white";
const linkClass =
  "inline-flex items-center gap-2 text-base font-semibold text-brand-700 underline underline-offset-4 hover:no-underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-700 dark:text-brand-300";

export default function TrainingCoursePage({ params }: Params) {
  const c = getStandaloneCourse(params.track, params.course);
  const t = getTrack(params.track);
  if (!c || !t) notFound();
  const url = `${SITE_URL}${coursePath(c)}`;

  const courseJsonLd = {
    "@context": "https://schema.org",
    "@type": "Course",
    name: c.title,
    description: c.goal,
    url,
    provider: personRef,
    timeRequired: `PT${c.hours}H`,
    inLanguage: "fa",
    audience: { "@type": "Audience", audienceType: c.audience },
    syllabusSections: c.sessions.map((s) => ({ "@type": "Syllabus", name: s.title, description: s.topics.join("، ") })),
    hasCourseInstance: { "@type": "CourseInstance", courseMode: ["Onsite", "Online"] },
  };
  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: "خانه", path: "/" },
    { name: "خدمات", path: "/services" },
    { name: trainingPackage.name, path: HUB_PATH },
    { name: t.name, path: trackPath(t) },
    { name: c.title, path: coursePath(c) },
  ]);

  return (
    <div dir="rtl">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(courseJsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(breadcrumbJsonLd) }} />

      <section className="bg-brand-700 px-4 py-14 md:px-8 md:py-20">
        <div className="fade-in-up mx-auto max-w-6xl">
          <h1 className="max-w-4xl text-3xl font-extrabold leading-tight text-white sm:text-4xl md:text-6xl md:leading-tight">{c.title}</h1>
          <p className="mt-6 max-w-3xl text-lg leading-8 text-white md:text-xl md:leading-9">{c.goal}</p>
          <p className="mt-6 text-lg text-white">
            <span className="text-4xl font-extrabold">{fa(c.hours)}</span> ساعت در {fa(c.sessions.length)} جلسه
            {c.delivered && <span className="mr-4 font-semibold">برگزار شده است</span>}
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-4">
            <a href={c.pdf} download className={ctaClass}>
              <Download className="h-4 w-4" aria-hidden="true" />
              دانلود سرفصل (PDF)
            </a>
            <Link href="/contact" className="inline-flex items-center gap-2 px-2 py-3 text-base font-semibold text-white underline underline-offset-4 hover:no-underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white">
              {trainingPackage.cta.button}
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-14 md:px-8 md:py-20">
        <dl className="grid gap-8 md:grid-cols-2">
          <div>
            <dt className="text-xl font-bold text-slate-900 dark:text-white">مخاطب</dt>
            <dd className="mt-2 text-base leading-8 text-slate-800 dark:text-slate-200">{c.audience}</dd>
          </div>
          <div>
            <dt className="text-xl font-bold text-slate-900 dark:text-white">پیش‌نیاز</dt>
            <dd className="mt-2 text-base leading-8 text-slate-800 dark:text-slate-200">{c.prereq}</dd>
          </div>
        </dl>

        <h2 className="mt-14 text-2xl font-extrabold text-slate-900 dark:text-white md:text-3xl">در پایان دوره چه دارید</h2>
        <ul className="mt-4 list-disc space-y-1 pr-6 text-base leading-8 text-slate-800 dark:text-slate-200">
          {c.outputs.map((o) => (
            <li key={o}>{o}</li>
          ))}
        </ul>

        <h2 className="mt-14 text-2xl font-extrabold text-slate-900 dark:text-white md:text-3xl">سرفصل جلسه‌به‌جلسه</h2>
        <ol className="mt-6 space-y-4">
          {c.sessions.map((s) => (
            <li key={s.title} className="rounded-3xl bg-brand-50 p-6 dark:bg-slate-800 md:p-8">
              <h3 className="text-xl font-bold text-slate-900 dark:text-white">{s.title}</h3>
              <ul className="mt-4 list-disc space-y-1 pr-6 text-base leading-8 text-slate-800 dark:text-slate-200">
                {s.topics.map((tp) => (
                  <li key={tp}>{tp}</li>
                ))}
              </ul>
              <p className="mt-4 text-base leading-8 text-slate-900 dark:text-white">
                <span className="font-bold">تمرین: </span>
                {s.activity}
              </p>
            </li>
          ))}
        </ol>
        {c.note && <p className="mt-6 text-base leading-8 text-slate-800 dark:text-slate-200">{c.note}</p>}

        <div className="mt-10 flex flex-wrap gap-8">
          <Link href={trackPath(t)} className={linkClass}>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
            همه‌ی دوره‌های {t.name}
          </Link>
          <Link href={HUB_PATH} className={linkClass}>
            {trainingPackage.name}
          </Link>
        </div>
      </section>

      <section className="px-4 pb-16 md:px-8 md:pb-24">
        <div className="mx-auto grid max-w-6xl gap-8 rounded-3xl bg-brand-dark px-6 py-14 md:grid-cols-[1.4fr_1fr] md:items-center md:px-12">
          <div>
            <h2 className="text-3xl font-extrabold text-white md:text-4xl">این دوره را برای تیم خودتان می‌خواهید؟</h2>
            <p className="mt-4 text-lg leading-8 text-white">تعداد شرکت‌کنندگان و هدف‌تان را بگویید تا زمان و قالب برگزاری را مشخص کنیم.</p>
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
