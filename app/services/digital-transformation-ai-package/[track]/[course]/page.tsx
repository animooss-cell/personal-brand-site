import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, Download } from "lucide-react";
import { SITE_URL } from "@/lib/site";
import { personRef } from "@/lib/schema";
import { buildBreadcrumbJsonLd, serializeJsonLd } from "@/lib/post-content";
import { HUB_PATH, courseNeighbours, coursePath, fa, getStandaloneCourse, getTrack, trackPath, trainingPackage } from "@/lib/content/training/package";
import { COURSE_PAGE_SECTIONS as S, TRAINING_BUTTONS as B, TRAINING_FACTS as F, courseCopy } from "@/lib/content/training/copy";
import CourseArt from "@/components/training/CourseArt";
import { THEMES, button, trackTheme } from "@/components/training/palette";

// صفحه‌ی هر یک از ۱۴ دوره‌ی بسته. در زمان درخواست از داده‌ی داخلی ساخته می‌شود (بدون generateStaticParams)
// و مسیر یا دوره‌ی ناشناس ۴۰۴ می‌دهد.
export const revalidate = 300;

type Params = { params: { track: string; course: string } };

export function generateMetadata({ params }: Params): Metadata {
  const c = getStandaloneCourse(params.track, params.course);
  if (!c) return {};
  const title = `${c.title} | دوره ${fa(c.hours)} ساعته`;
  const description = `${c.goal} ${fa(c.sessions.length)} جلسه، ${fa(c.hours)} ساعت، با سرفصل کامل و PDF.`;
  return { title, description, alternates: { canonical: coursePath(c) }, openGraph: { title, description, url: coursePath(c) } };
}

const SECTION = "px-4 py-20 md:px-8 md:py-28 lg:py-32";
const H2 = "[text-wrap:balance] text-3xl font-black leading-tight tracking-tight md:text-5xl";
// دکمه‌ی دوخطی دوره‌ی قبل و بعد (برچسب و عنوان دوره)
const NAV_BUTTON =
  "flex min-h-12 cursor-pointer flex-col items-start rounded-3xl px-6 py-4 text-right transition-transform duration-200 hover:-translate-y-0.5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 motion-reduce:transform-none";

export default function TrainingCoursePage({ params }: Params) {
  const c = getStandaloneCourse(params.track, params.course);
  const t = getTrack(params.track);
  if (!c || !t) notFound();
  const k = courseCopy(c.id);
  const { prev, next } = courseNeighbours(c);
  const url = `${SITE_URL}${coursePath(c)}`;
  const hero = trackTheme(t.slug);
  const canvas = THEMES.canvas;
  const mint = THEMES.mint;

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

  const facts = [
    { label: "مدت", value: `${fa(c.hours)} ساعت` },
    { label: "جلسه", value: `${fa(c.sessions.length)} جلسه` },
    F.capacity,
    F.tools,
    F.certificate,
    ...(c.delivered ? [{ label: "وضعیت", value: F.delivered }] : []),
  ];

  return (
    <div dir="rtl">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(courseJsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(breadcrumbJsonLd) }} />

      {/* هیرو به رنگ هویت مسیر؛ تیتر تمام‌عرض، و زیر آن متن کنار تصویر شاخص دوره */}
      <section className={`${hero.bg} overflow-x-clip px-4 pb-20 pt-16 md:px-8 md:pb-28 md:pt-20`}>
        <div className="mx-auto max-w-6xl">
          <h1 className={`fade-in-up [text-wrap:balance] text-[22px] font-black leading-[1.35] tracking-tight min-[380px]:text-2xl sm:text-4xl md:text-5xl lg:text-[64px] lg:leading-[1.12] xl:text-[72px] ${hero.heading}`}>
            {c.title}
          </h1>
          <div className="mt-10 grid items-center gap-12 lg:grid-cols-[1fr_1.1fr] lg:gap-16">
            <div className="fade-in-up">
              {k && <p className={`text-base font-semibold leading-8 md:text-2xl md:font-bold md:leading-10 ${hero.accent}`}>{k.tagline}</p>}
              {k && <p className={`mt-6 max-w-2xl text-base leading-8 md:text-lg md:leading-9 ${hero.body}`}>{k.summary}</p>}
              <div className="mt-10 flex flex-wrap gap-4">
                <Link href="/contact" className={button(hero, "primary")}>
                  {B.requestCourse}
                  <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                </Link>
                <a href={c.pdf} download className={button(hero, "secondary")}>
                  <Download className="h-4 w-4" aria-hidden="true" />
                  {B.downloadPdf}
                </a>
              </div>
            </div>
            <CourseArt
              course={c}
              trackSlug={t.slug}
              inverse
              bare
              priority
              className="fade-in-up -mx-4 md:-mx-8 lg:mx-0 lg:ml-[calc(max(2rem,(100vw-72rem)/2)*-1)]"
            />
          </div>
        </div>
      </section>

      {/* مشخصات دوره */}
      <section aria-labelledby="course-facts" className={`${canvas.bg} px-4 py-14 md:px-8 md:py-16`}>
        <div className="mx-auto max-w-6xl">
          <h2 id="course-facts" className={`text-2xl font-black md:text-3xl ${canvas.heading}`}>
            {S.facts}
          </h2>
          <dl className="mt-8 grid gap-x-10 gap-y-6 sm:grid-cols-2 lg:grid-cols-3">
            {facts.map((f) => (
              <div key={f.label}>
                <dt className={`text-base ${canvas.muted}`}>{f.label}</dt>
                <dd className={`mt-1 text-xl font-black leading-8 md:text-2xl md:leading-9 ${canvas.heading}`}>{f.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* نتیجه برای کار شما، و مخاطب و پیش‌نیاز */}
      {k && (
        <section className={`${mint.bg} ${SECTION}`}>
          <div className="mx-auto grid max-w-6xl gap-16 lg:grid-cols-[1.2fr_1fr] lg:gap-20">
            <div className="fade-in-up">
              <h2 className={`${H2} ${mint.heading}`}>{S.benefits}</h2>
              <ul className="mt-10 space-y-6">
                {k.benefits.map((b) => (
                  <li key={b} className={`flex gap-4 text-lg font-bold leading-8 md:text-xl md:leading-9 ${mint.heading}`}>
                    <span className="mt-3 h-3 w-3 shrink-0 rounded-full bg-[#00C389]" aria-hidden="true" />
                    {b}
                  </li>
                ))}
              </ul>
            </div>
            <div className="fade-in-up">
              <h2 className={`${H2} ${mint.heading}`}>{S.audience}</h2>
              <p className={`mt-10 text-lg leading-9 ${mint.body}`}>{k.forWho}</p>
              <dl className="mt-8 space-y-6 text-base leading-8 md:text-lg md:leading-9">
                <div>
                  <dt className={`font-bold ${mint.heading}`}>{S.audienceLabel}</dt>
                  <dd className={canvas.body}>{c.audience}</dd>
                </div>
                <div>
                  <dt className={`font-bold ${mint.heading}`}>{S.prereqLabel}</dt>
                  <dd className={canvas.body}>{c.prereq}</dd>
                </div>
              </dl>
            </div>
          </div>
        </section>
      )}

      {/* در پایان دوره چه دارید */}
      <section className={`${canvas.bg} ${SECTION}`}>
        <div className="mx-auto max-w-6xl">
          <h2 className={`${H2} ${canvas.heading}`}>{S.outputs}</h2>
          <ul className="mt-12 grid gap-x-12 gap-y-8 md:grid-cols-3">
            {c.outputs.map((o) => (
              <li key={o} className={`fade-in-up flex gap-4 text-lg font-bold leading-8 md:text-xl md:leading-9 ${canvas.heading}`}>
                <span className="mt-3 h-3 w-3 shrink-0 rounded-full bg-[#00C389]" aria-hidden="true" />
                {o}
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* سرفصل جلسه‌به‌جلسه: هر جلسه یک ردیف باز، تمرین همان جلسه در پنل کنارش */}
      <section className={`${mint.bg} ${SECTION}`}>
        <div className="mx-auto max-w-6xl">
          <h2 className={`${H2} ${mint.heading}`}>{S.sessions}</h2>
          <ol className="mt-14 space-y-16">
            {c.sessions.map((s, i) => (
              <li key={s.title} className="fade-in-up grid gap-8 lg:grid-cols-[1.3fr_1fr] lg:gap-14">
                <div>
                  <h3 className={`[text-wrap:balance] text-2xl font-black leading-snug md:text-3xl ${mint.heading}`}>
                    {S.session(fa(i + 1))}: {s.title}
                  </h3>
                  <ul className={`mt-6 list-disc space-y-2 pr-6 text-base leading-8 marker:text-[#00C389] md:text-lg md:leading-9 ${mint.body}`}>
                    {s.topics.map((tp) => (
                      <li key={tp}>{tp}</li>
                    ))}
                  </ul>
                </div>
                <div className={`self-start rounded-3xl p-7 md:p-8 ${mint.panel}`}>
                  <p className={`text-lg font-black ${mint.accent}`}>{S.exercise}</p>
                  <p className={`mt-3 text-base leading-8 md:text-lg md:leading-9 ${mint.heading}`}>{s.activity}</p>
                </div>
              </li>
            ))}
          </ol>
          {c.note && <p className={`mt-14 max-w-3xl text-base leading-8 md:text-lg md:leading-9 ${mint.muted}`}>{c.note}</p>}
          <div className="mt-12 flex flex-wrap gap-4">
            <Link href="/contact" className={button(mint, "primary")}>
              {B.requestCourse}
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            </Link>
            <a href={c.pdf} download className={button(mint, "secondary")}>
              <Download className="h-4 w-4" aria-hidden="true" />
              {B.downloadPdf}
            </a>
          </div>
        </div>
      </section>

      {/* دوره‌های دیگر همین مسیر: دوره‌ی قبل و بعد با عنوان‌شان، و بازگشت به مسیر و بسته */}
      <nav aria-label={S.nav} className={`${canvas.bg} px-4 py-16 md:px-8 md:py-20`}>
        <div className="mx-auto grid max-w-6xl gap-10 lg:grid-cols-[1fr_auto] lg:items-center">
          <div className="grid gap-4 sm:grid-cols-2">
            {prev && (
              <Link href={coursePath(prev)} className={`${NAV_BUTTON} ${canvas.secondary} ${canvas.focus}`} aria-label={`${B.prevCourse}: ${prev.title}`}>
                <span className="flex items-center gap-2 text-base font-bold">
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  {B.prevCourse}
                </span>
                <span className="mt-1 text-base font-normal leading-7">{prev.title}</span>
              </Link>
            )}
            {next && (
              <Link href={coursePath(next)} className={`${NAV_BUTTON} ${canvas.secondary} ${canvas.focus} ${prev ? "" : "sm:col-start-2"}`} aria-label={`${B.nextCourse}: ${next.title}`}>
                <span className="flex items-center gap-2 text-base font-bold">
                  {B.nextCourse}
                  <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                </span>
                <span className="mt-1 text-base font-normal leading-7">{next.title}</span>
              </Link>
            )}
          </div>
          <div className="flex flex-wrap gap-4 lg:justify-end">
            <Link href={trackPath(t)} className={button(canvas, "primary")}>
              {B.trackCourses(t.name)}
            </Link>
            <Link href={HUB_PATH} className={button(canvas, "secondary")}>
              {B.packageHub}
            </Link>
          </div>
        </div>
      </nav>

      {/* فراخوان پایانی به رنگ مسیر */}
      <section className={`${hero.bg} px-4 py-20 md:px-8 md:py-28`}>
        <div className="mx-auto grid max-w-6xl gap-10 lg:grid-cols-[1.4fr_1fr] lg:items-center">
          <div>
            <h2 className={`${H2} ${hero.heading}`}>{S.cta}</h2>
            <p className={`mt-6 text-lg leading-9 md:text-xl ${hero.body}`}>{S.ctaText}</p>
          </div>
          <div className="flex lg:justify-end">
            <Link href="/contact" className={button(hero, "primary")}>
              {B.requestCourse}
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
