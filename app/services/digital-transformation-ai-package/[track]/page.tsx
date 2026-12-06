import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, Download, Plus } from "lucide-react";
import { SITE_URL } from "@/lib/site";
import { personRef } from "@/lib/schema";
import { buildBreadcrumbJsonLd, serializeJsonLd } from "@/lib/post-content";
import { TRAINING_FULL_PDF, TRAINING_TRACKS } from "@/lib/content/training/package-data";
import TrainingHero from "@/components/training/TrainingHero";
import { TRACK_ART } from "@/components/training/TrainingArt";
import { BAND_X, DARK_LINK, FACT_COLS, Facts, H2, HeroStats, INK_BG, LEAD, LIGHT_BG, LIGHT_LINK, PRIMARY_BUTTON } from "@/components/training/ui";
import { HUB_PATH, coursePath, hasStandalonePage, coursesOf, fa, getTrack, industryModule, trackPath, trainingPackage } from "@/lib/content/training/package";

export const revalidate = 300;

export function generateMetadata({ params }: { params: { track: string } }): Metadata {
  const t = getTrack(params.track);
  if (!t) return {};
  const title = `دوره‌های هوش مصنوعی برای ${t.name} | سرفصل کامل`;
  const description = `${t.goal} ${fa(t.courseIds.length)} دوره، مجموعاً ${fa(t.totalHours)} ساعت، با سرفصل جلسه‌به‌جلسه و PDF.`;
  return { title, description, alternates: { canonical: trackPath(t) }, openGraph: { title, description, url: trackPath(t) } };
}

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

      <TrainingHero
        title={<>دوره‌های هوش مصنوعی برای {t.name}</>}
        long={`دوره‌های هوش مصنوعی برای ${t.name}`.length > 36}
        lead={t.goal}
        art={TRACK_ART[t.slug] ?? "package"}
        stats={
          <HeroStats
            items={[
              { value: fa(t.totalHours), label: "ساعت" },
              { value: fa(t.courseIds.length), label: "دوره" },
            ]}
          />
        }
        actions={
          <>
            <Link href="/contact" className={PRIMARY_BUTTON}>
              {trainingPackage.cta.button}
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            </Link>
            <a href="#downloads" className={LIGHT_LINK}>
              <Download className="h-4 w-4" aria-hidden="true" />
              دانلود سرفصل‌ها (PDF)
            </a>
          </>
        }
      />

      {/* فهرست دوره‌های مسیر: ساعت و عنوان روی یک خط، از همان لبه‌ی جدول‌های مشخصات */}
      <section className={`${BAND_X} py-24 md:py-32`}>
        <div className="mx-auto max-w-6xl">
          <Link href={HUB_PATH} className={DARK_LINK}>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
            همه‌ی مسیرهای {trainingPackage.name}
          </Link>
          <h2 className={`mt-10 text-slate-900 dark:text-white ${H2}`}>فهرست دوره‌ها</h2>
          <ol className="fade-in-up mt-12 max-w-4xl space-y-5 text-lg leading-8 md:text-xl md:leading-9">
            {courses.map((c) => (
              <li key={c.id} className={FACT_COLS}>
                <span className="text-slate-800 dark:text-slate-200">{fa(c.hours)} ساعت</span>
                <a
                  href={`#course-${c.id}`}
                  className="font-bold text-slate-900 underline decoration-2 underline-offset-8 hover:decoration-brand-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-700 dark:text-white"
                >
                  {c.title}
                </a>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {courses.map((c, i) => {
        const tint = i % 2 === 0;
        return (
          <section
            key={c.id}
            id={`course-${c.id}`}
            className={`scroll-mt-24 ${BAND_X} py-24 md:py-32 ${tint ? "bg-brand-50 dark:bg-slate-900" : LIGHT_BG}`}
          >
            <div className="mx-auto max-w-6xl">
              <h2 className="fade-in-up max-w-4xl [text-wrap:balance] text-xl font-black leading-tight tracking-tight text-slate-900 dark:text-white sm:text-3xl md:text-5xl md:leading-tight">
                {c.title}
              </h2>
              <p className="mt-6 text-lg text-slate-900 dark:text-white">
                <span className="text-[40px] font-black leading-none text-brand-700 dark:text-brand-300">{fa(c.hours)}</span> ساعت{" "}
                {c.delivered && <span className="mr-4 font-semibold text-brand-700 dark:text-brand-300">برگزار شده است</span>}
              </p>

              <div className="mt-12 grid gap-12 lg:grid-cols-[1fr_1.2fr] lg:gap-16">
                <div className="fade-in-up">
                  <p className="text-base leading-8 text-slate-800 dark:text-slate-200 md:text-lg md:leading-9">{c.goal}</p>
                  <div className="mt-8">
                    <Facts
                      items={[
                        { label: "مخاطب", value: c.audience },
                        { label: "پیش‌نیاز", value: c.prereq },
                      ]}
                    />
                  </div>
                  <h3 className="mt-12 text-2xl font-black text-slate-900 dark:text-white">در پایان دوره چه دارید</h3>
                  <ul className="mt-4 list-disc space-y-2 pr-6 text-base leading-8 text-slate-800 dark:text-slate-200 md:text-lg md:leading-9">
                    {c.outputs.map((o) => (
                      <li key={o}>{o}</li>
                    ))}
                  </ul>
                  <div className="mt-10 flex flex-wrap gap-x-8">
                    {hasStandalonePage(c) && (
                      <Link href={coursePath(c)} className={DARK_LINK}>
                        صفحه‌ی اختصاصی این دوره
                        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                      </Link>
                    )}
                    <a href={c.pdf} download className={DARK_LINK}>
                      <Download className="h-4 w-4" aria-hidden="true" />
                      دانلود PDF همین دوره
                    </a>
                  </div>
                </div>

                <div className="fade-in-up">
                  <h3 className="text-2xl font-black text-slate-900 dark:text-white">سرفصل جلسه‌به‌جلسه</h3>
                  <ol className="mt-8 space-y-8">
                    {c.sessions.map((s) => (
                      <li key={s.title}>
                        <details className="group" open>
                          <summary className="flex cursor-pointer list-none items-center justify-between gap-4 rounded-xl py-1 text-lg font-bold text-slate-900 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-700 dark:text-white md:text-xl [&::-webkit-details-marker]:hidden">
                            {s.title}
                            <Plus className="h-5 w-5 shrink-0 rotate-45 text-brand-700 transition-transform duration-200 group-open:rotate-0 dark:text-brand-300 motion-reduce:transition-none" aria-hidden="true" />
                          </summary>
                          <div className="pt-3">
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
                </div>
              </div>
            </div>
          </section>
        );
      })}

      {mod && t.id === 3 && (
        <section className={`${BAND_X} py-24 md:py-32`}>
          <div className="mx-auto max-w-6xl">
            <h2 className={`text-slate-900 dark:text-white ${H2}`}>ماژول اختیاری برای صنعت</h2>
            <p className={`mt-6 max-w-3xl text-slate-800 dark:text-slate-200 ${LEAD}`}>
              {mod.title}؛ {fa(mod.hours)} ساعت، قابل افزودن به هر دوره.{" "}
              <a href={mod.pdf} download className="font-bold text-brand-700 underline decoration-2 underline-offset-8 hover:no-underline dark:text-brand-300">
                سرفصل ماژول (PDF)
              </a>
            </p>
          </div>
        </section>
      )}

      {/* دانلود سرفصل‌ها: PDF هر دوره و سرفصل کامل بسته */}
      <section id="downloads" className={`scroll-mt-24 bg-brand-700 ${BAND_X} py-24 md:py-32`}>
        <div className="mx-auto grid max-w-6xl gap-12 lg:grid-cols-[1fr_1.2fr] lg:items-start lg:gap-16">
          <div>
            <h2 className={`text-white ${H2}`}>دانلود سرفصل‌ها (PDF)</h2>
            <a
              href={TRAINING_FULL_PDF}
              download
              className="mt-10 inline-flex min-h-12 w-fit cursor-pointer items-center gap-2 rounded-full bg-white px-7 py-3 text-base font-bold text-[#0A2540] transition-transform duration-200 hover:-translate-y-0.5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white motion-reduce:transform-none"
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              دانلود سرفصل کامل (PDF)
            </a>
          </div>
          <ul className="space-y-5 text-lg leading-8">
            {courses.map((c) => (
              <li key={c.id}>
                <a
                  href={c.pdf}
                  download
                  className="inline-flex items-start gap-3 font-bold text-white underline decoration-2 underline-offset-8 hover:decoration-brand-300 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                >
                  <Download className="mt-2 h-4 w-4 shrink-0" aria-hidden="true" />
                  {c.title}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className={`${INK_BG} ${BAND_X} py-24 md:py-32`}>
        <div className="mx-auto grid max-w-6xl gap-10 lg:grid-cols-[1.4fr_1fr] lg:items-center">
          <div>
            <h2 className={`text-white ${H2}`}>این مسیر را برای تیم خودتان می‌خواهید؟</h2>
            <p className={`mt-6 text-slate-200 ${LEAD}`}>
              تعداد شرکت‌کنندگان و هدف‌تان را بگویید تا ترکیب دوره‌ها را مشخص کنیم.
              {next && (
                <>
                  {" "}
                  مسیر بعدی:{" "}
                  <Link href={trackPath(next)} className="font-bold text-white underline decoration-2 underline-offset-8 hover:decoration-brand-300">
                    {next.name}
                  </Link>
                </>
              )}
            </p>
          </div>
          <div className="flex lg:justify-end">
            <Link href="/contact" className={PRIMARY_BUTTON}>
              {trainingPackage.cta.button}
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
