import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, Download } from "lucide-react";
import { SITE_URL } from "@/lib/site";
import { personRef } from "@/lib/schema";
import { buildBreadcrumbJsonLd, serializeJsonLd } from "@/lib/post-content";
import { TRAINING_COURSES, TRAINING_FULL_PDF, TRAINING_PATHS, TRAINING_TRACKS } from "@/lib/content/training/package-data";
import { coursesOf, fa, trackPath, trainingPackage as p } from "@/lib/content/training/package";
import { coursesCatalog } from "@/lib/content/courses-catalog";
import TrainingFaq from "@/components/training/TrainingFaq";
import TrainingHero from "@/components/training/TrainingHero";
import TrackBand from "@/components/training/TrackBand";
import { BAND_X, BAND_Y, DARK_BUTTON, H2, HeroStats, INK_BG, LEAD, LIGHT_BG, LIGHT_LINK, PRIMARY_BUTTON } from "@/components/training/ui";

export const revalidate = 300;

export const metadata: Metadata = {
  title: p.title,
  description: p.description,
  alternates: { canonical: p.path },
  openGraph: { title: p.title, description: p.description, url: p.path },
};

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

      <TrainingHero
        title={p.hero.title}
        lead={p.hero.lead}
        art="package"
        stats={
          <HeroStats
            items={[
              { value: fa(mainCourses.length), label: "دوره‌ی مستقل" },
              { value: fa(TRAINING_TRACKS.length), label: "مسیر بر اساس نقش" },
              { value: fa(8), label: "ساعت، حداقل مدت هر دوره" },
            ]}
          />
        }
        actions={
          <>
            <a href={TRAINING_FULL_PDF} download className={PRIMARY_BUTTON}>
              <Download className="h-4 w-4" aria-hidden="true" />
              دانلود سرفصل کامل (PDF)
            </a>
            <Link href="/contact" className={LIGHT_LINK}>
              {p.cta.button}
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            </Link>
          </>
        }
      />

      {/* چهار مسیر: سرآغاز روی سبز تیره، سپس هر مسیر یک بخش تمام‌عرض با تصویر شاخص خودش */}
      <section aria-labelledby="tracks-heading">
        <div className={`bg-brand-700 ${BAND_X} py-16 md:py-20`}>
          <div className="fade-in-up mx-auto max-w-6xl">
            <h2 id="tracks-heading" className={`max-w-4xl text-white ${H2}`}>
              {p.tracksHeading}
            </h2>
          </div>
        </div>
        {TRAINING_TRACKS.map((t, i) => {
          const list = coursesOf(t);
          return (
            <TrackBand
              key={t.id}
              track={t}
              index={i}
              courses={list}
              heading={t.name}
              intro={t.goal}
              facts={[
                { label: coursesCatalog.labels.duration, value: `${fa(t.totalHours)} ساعت در ${fa(list.length)} دوره` },
                { label: coursesCatalog.labels.audience, value: t.audience },
              ]}
              courseHref={(c) => `${trackPath(t)}#course-${c.id}`}
              button={{ href: trackPath(t), label: coursesCatalog.package.button(t.name) }}
            />
          );
        })}
      </section>

      {/* مسیرهای پیشنهادی: فهرست با تایپ بزرگ روی سبز تیره */}
      <section className={`bg-brand-700 ${BAND_X} ${BAND_Y}`}>
        <div className="mx-auto max-w-6xl">
          <h2 className={`text-white ${H2}`}>{p.pathsHeading}</h2>
          <p className={`mt-6 max-w-3xl text-white ${LEAD}`}>{p.pathsLead}</p>
          <ul className="mt-16 max-w-4xl space-y-10">
            {TRAINING_PATHS.map((x) => (
              <li key={x.name} className="fade-in-up grid items-baseline gap-x-8 gap-y-1 sm:grid-cols-[1fr_auto]">
                <p className="text-2xl font-black text-white md:text-3xl">{x.name}</p>
                <p className="text-xl text-white md:text-2xl">
                  <span className="font-black">{fa(x.hours)} ساعت</span>، {x.courses}
                </p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* دانلود سرفصل کامل */}
      <section className={`${LIGHT_BG} ${BAND_X} ${BAND_Y}`}>
        <div className="mx-auto grid max-w-6xl gap-10 lg:grid-cols-[1.4fr_1fr] lg:items-center">
          <div>
            <h2 className={`text-slate-900 dark:text-white ${H2}`}>{p.pdfHeading}</h2>
            <p className={`mt-6 max-w-2xl text-slate-800 dark:text-slate-200 ${LEAD}`}>{p.pdfText}</p>
          </div>
          <div className="flex lg:justify-end">
            <a href={TRAINING_FULL_PDF} download className={DARK_BUTTON}>
              <Download className="h-4 w-4" aria-hidden="true" />
              دانلود سرفصل کامل (PDF)
            </a>
          </div>
        </div>
      </section>

      <section className={`${BAND_X} pb-24 md:pb-32 lg:pb-40`}>
        <div className="mx-auto max-w-6xl">
          <h2 className={`mb-12 text-slate-900 dark:text-white ${H2}`}>{p.faqHeading}</h2>
          <div className="max-w-3xl">
            <TrainingFaq items={p.faqs} />
          </div>
        </div>
      </section>

      <section className={`${INK_BG} ${BAND_X} py-24 md:py-32`}>
        <div className="mx-auto grid max-w-6xl gap-10 lg:grid-cols-[1.4fr_1fr] lg:items-center">
          <div>
            <h2 className={`text-white ${H2}`}>{p.cta.heading}</h2>
            <p className={`mt-6 text-slate-200 ${LEAD}`}>{p.cta.text}</p>
          </div>
          <div className="flex lg:justify-end">
            <Link href="/contact" className={PRIMARY_BUTTON}>
              {p.cta.button}
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
