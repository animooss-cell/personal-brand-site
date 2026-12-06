import type { ReactNode } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import TrainingArt, { TRACK_ART } from "@/components/training/TrainingArt";
import type { TrainingCourse, TrainingTrack } from "@/lib/content/training/package-data";
import { fa } from "@/lib/content/training/package";
import { BAND_X, BAND_Y, BLEED_LEFT, BLEED_RIGHT, DARK_BUTTON, FACT_COLS, Facts, INK_BG, LIGHT_BG, LIGHT_BUTTON } from "@/components/training/ui";

// یک مسیر بسته در یک بخش تمام‌عرض: تصویر شاخص مسیر از سمت خودش تا لبه‌ی صفحه می‌رود و بخش‌ها یک‌درمیان
// روشن و مرکب‌اند. ساعت دوره‌ها در همان ستونی می‌نشیند که عنوان‌های جدول مشخصات، تا متن‌ها از یک لبه شروع شوند.
export default function TrackBand({
  track: t,
  index,
  courses,
  facts,
  intro,
  heading,
  courseHref,
  button,
  image,
  headingLevel = "h3",
}: {
  track: TrainingTrack;
  index: number;
  courses: TrainingCourse[];
  facts?: { label: string; value: string }[];
  intro?: string;
  heading: ReactNode;
  courseHref?: (c: TrainingCourse) => string;
  button: { href: string; label: string };
  image?: string;
  headingLevel?: "h2" | "h3";
}) {
  const dark = index % 2 === 1;
  const Heading = headingLevel;
  const text = dark ? "text-white" : "text-slate-900 dark:text-white";
  const soft = dark ? "text-slate-200" : "text-slate-800 dark:text-slate-200";
  return (
    <article aria-labelledby={`track-${t.slug}`} className={`overflow-x-clip ${BAND_X} ${BAND_Y} ${dark ? INK_BG : LIGHT_BG}`}>
      <div className="mx-auto grid max-w-6xl items-center gap-12 lg:grid-cols-2 lg:gap-20">
        <TrainingArt
          art={TRACK_ART[t.slug] ?? "package"}
          image={image}
          sizes="(min-width: 1024px) 50vw, 100vw"
          className={`fade-in-up -mx-4 md:-mx-8 lg:mx-0 ${dark ? `lg:order-last ${BLEED_LEFT}` : BLEED_RIGHT}`}
        />
        <div className="fade-in-up">
          <Heading id={`track-${t.slug}`} className={`[text-wrap:balance] text-4xl font-black leading-tight tracking-tight md:text-5xl ${text}`}>
            {heading}
          </Heading>
          <p className={`mt-4 text-xl font-bold md:text-2xl ${dark ? "text-brand-300" : "text-brand-700 dark:text-brand-300"}`}>{t.headline}</p>
          {intro && <p className={`mt-6 text-base leading-8 md:text-lg md:leading-9 ${soft}`}>{intro}</p>}
          {facts && (
            <div className="mt-10">
              <Facts dark={dark} items={facts} />
            </div>
          )}
          <ul className={`mt-10 space-y-4 text-base leading-7 md:text-lg ${text}`}>
            {courses.map((c) => (
              <li key={c.id} className={FACT_COLS}>
                <span className={`order-first ${soft}`}>{fa(c.hours)} ساعت</span>
                {courseHref ? (
                  <Link
                    href={courseHref(c)}
                    className={`font-semibold underline decoration-2 underline-offset-8 hover:decoration-brand-300 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 ${dark ? "focus-visible:outline-white" : "focus-visible:outline-brand-700"}`}
                  >
                    {c.title}
                  </Link>
                ) : (
                  <span className="font-semibold">{c.title}</span>
                )}
              </li>
            ))}
          </ul>
          <Link href={button.href} className={`mt-12 ${dark ? LIGHT_BUTTON : DARK_BUTTON}`}>
            {button.label}
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </article>
  );
}
