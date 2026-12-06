import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, Download } from "lucide-react";
import { SITE_URL } from "@/lib/site";
import { personRef } from "@/lib/schema";
import { buildBreadcrumbJsonLd, serializeJsonLd } from "@/lib/post-content";
import { TRAINING_COURSES, TRAINING_FULL_PDF, TRAINING_PATHS, TRAINING_TRACKS } from "@/lib/content/training/package-data";
import { coursesOf, fa, trackPath, trainingPackage as p } from "@/lib/content/training/package";
import TrainingFaq from "@/components/training/TrainingFaq";

export const revalidate = 300;

export const metadata: Metadata = {
  title: p.title,
  description: p.description,
  alternates: { canonical: p.path },
  openGraph: { title: p.title, description: p.description, url: p.path },
};

const ctaClass =
  "inline-flex cursor-pointer items-center gap-2 rounded-full bg-cta px-7 py-3.5 text-base font-semibold text-cta-fg transition-colors duration-200 hover:bg-cta-hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white";

export default function TrainingPackagePage() {
  const url = `${SITE_URL}${p.path}`;
  const mainCourses = TRAINING_COURSES.filter((c) => c.trackId !== 0);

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
              <Link href="/contact" className="inline-flex items-center gap-2 px-2 py-3 text-base font-semibold text-white underline underline-offset-4 hover:no-underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white">
                {p.cta.button}
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
          <dl className="grid grid-cols-3 gap-4 rounded-3xl bg-brand-800 p-6 text-white lg:grid-cols-1 lg:gap-8 lg:p-10">
            <div>
              <dd className="text-5xl font-extrabold md:text-6xl">{fa(mainCourses.length)}</dd>
              <dt className="mt-1 text-base md:text-lg">دوره‌ی مستقل</dt>
            </div>
            <div>
              <dd className="text-5xl font-extrabold md:text-6xl">{fa(TRAINING_TRACKS.length)}</dd>
              <dt className="mt-1 text-base md:text-lg">مسیر بر اساس نقش</dt>
            </div>
            <div>
              <dd className="text-5xl font-extrabold md:text-6xl">{fa(8)}</dd>
              <dt className="mt-1 text-base md:text-lg">ساعت، حداقل مدت هر دوره</dt>
            </div>
          </dl>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-16 md:px-8 md:py-24">
        <h2 className="mb-10 text-3xl font-extrabold text-slate-900 dark:text-white md:text-4xl">{p.tracksHeading}</h2>
        <div className="space-y-6">
          {TRAINING_TRACKS.map((t, i) => (
            <article key={t.id} className="fade-in-up grid gap-8 rounded-3xl bg-brand-50 p-6 md:grid-cols-[1fr_1.2fr] md:p-10 dark:bg-slate-800" style={{ animationDelay: `${i * 80}ms` }}>
              <div>
                <h3 className="text-2xl font-extrabold text-slate-900 md:text-3xl dark:text-white">
                  <Link href={trackPath(t)} className="hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-700">
                    {t.name}
                  </Link>
                </h3>
                <p className="mt-2 text-lg font-semibold text-brand-700 dark:text-brand-300">{t.headline}</p>
                <p className="mt-4 text-base leading-8 text-slate-800 dark:text-slate-200">{t.goal}</p>
                <p className="mt-4 text-base text-slate-800 dark:text-slate-200">
                  <span className="text-3xl font-extrabold text-slate-900 dark:text-white">{fa(t.totalHours)}</span> ساعت در {fa(t.courseIds.length)} دوره
                </p>
              </div>
              <ul className="space-y-3 self-center">
                {coursesOf(t).map((c) => (
                  <li key={c.id} className="flex items-baseline justify-between gap-4 text-base leading-7 text-slate-900 dark:text-white">
                    <Link href={`${trackPath(t)}#course-${c.id}`} className="font-semibold hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-700">
                      {c.title}
                    </Link>
                    <span className="shrink-0 text-slate-800 dark:text-slate-200">{fa(c.hours)} ساعت</span>
                  </li>
                ))}
              </ul>
            </article>
          ))}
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
