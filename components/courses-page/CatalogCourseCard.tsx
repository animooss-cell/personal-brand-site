import Image from "next/image";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import type { Course } from "@/lib/types";
import PackageLabel from "@/components/training/PackageLabel";
import { coursePagePath, coursesCatalog as c, toPersianDigits } from "@/lib/content/courses-catalog";
import { isPackageCourse } from "@/lib/content/training/program";
import { TRAINING_FACTS } from "@/lib/content/training/copy";
import { siteImagePath } from "@/lib/image-loader";

// کارت دوره فقط برای صفحه‌ی /services/courses. کارت مشترک components/CourseCard.tsx (صفحه‌ی بسته) دست نخورده است.
// همه‌ی متن‌ها از ردیف دوره در جدول courses می‌آیند؛ «برگزار شده» از داده‌ی بسته (delivered) خوانده می‌شود.
// دکمه‌ی ثانویه: خط‌دار آبی برند روی کارت روشن (۸٫۸۶ روی سفید)، سبز ۳۰۰ روی کارت تیره.
export const catalogSecondaryButton =
  "inline-flex min-h-12 w-fit cursor-pointer items-center gap-2 rounded-full border-2 border-[#0F4C81] px-6 py-2.5 text-base font-bold text-[#0F4C81] transition-transform duration-200 hover:-translate-y-0.5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0F4C81] motion-reduce:transform-none dark:border-brand-300 dark:text-brand-300 dark:focus-visible:outline-brand-300";

export default function CatalogCourseCard({
  course: k,
  index,
  heading: H = "h3",
  delivered = false,
  surface = "mint",
}: {
  course: Course;
  index: number;
  heading?: "h3" | "h4";
  delivered?: boolean;
  // زمینه‌ی کارت یک پله با زمینه‌ی بخش فرق دارد
  surface?: "mint" | "white";
}) {
  const l = c.labels;
  const facts = [
    ...(k.audience ? [{ label: l.audience, value: k.audience }] : []),
    ...(k.duration ? [{ label: l.duration, value: toPersianDigits(k.duration) }] : []),
    ...(k.level ? [{ label: "سطح", value: k.level }] : []),
  ];
  return (
    <li
      className={`fade-in-up flex flex-col overflow-hidden rounded-3xl ${surface === "mint" ? "bg-brand-50 dark:bg-slate-900" : "bg-white dark:bg-[#0A2540]"}`}
      style={{ animationDelay: `${(index % 3) * 80}ms` }}
    >
      {k.image && (
        <div className="relative aspect-[16/9] overflow-hidden">
          <Image
            src={siteImagePath(k.image)}
            alt=""
            fill
            sizes="(min-width: 1024px) 368px, (min-width: 640px) 50vw, 100vw"
            className="object-cover"
          />
        </div>
      )}
      <div className="flex flex-1 flex-col p-6 md:p-7">
        <H className="text-xl font-black leading-snug text-[#0A2540] dark:text-white">{k.title}</H>
        {(isPackageCourse(k) || delivered) && (
          <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2">
            {isPackageCourse(k) && <PackageLabel />}
            {delivered && (
              <span className="rounded-md bg-brand-100 px-2.5 py-0.5 text-sm font-bold leading-6 text-brand-800 dark:bg-brand-900 dark:text-brand-200">
                {TRAINING_FACTS.delivered}
              </span>
            )}
          </div>
        )}
        {facts.length > 0 && (
          <dl className="mt-5 grid gap-2 text-base leading-7">
            {facts.map((f) => (
              <div key={f.label} className="flex gap-2">
                <dt className="shrink-0 font-bold text-[#0A2540] dark:text-white">{f.label}:</dt>
                <dd className="text-slate-700 dark:text-slate-300">{f.value}</dd>
              </div>
            ))}
          </dl>
        )}
        {k.description && <p className="mt-4 line-clamp-3 text-base leading-8 text-slate-700 dark:text-slate-300">{k.description}</p>}
        <div className="mt-auto pt-6">
          <Link href={coursePagePath(k.slug)} className={catalogSecondaryButton} aria-label={`${c.ready.button}: ${k.title}`}>
            {c.ready.button}
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </li>
  );
}
