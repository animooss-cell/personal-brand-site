import Image from "next/image";
import Link from "next/link";
import type { Course } from "@/lib/types";
import PackageLabel from "@/components/training/PackageLabel";
import { coursePagePath, coursesCatalog as c, toPersianDigits } from "@/lib/content/courses-catalog";
import { isPackageCourse, packageProgram, packageTrackName } from "@/lib/content/training/program";
import { siteImagePath } from "@/lib/image-loader";

// کارت استاندارد دوره (فهرست /services/courses و صفحه‌ی بسته‌ی آموزشی). دوره‌های بسته برچسب تمایز و نحوه‌ی برگزاری خودشان را می‌گیرند.
// دکمه‌ی دوم روی زمینه‌ی روشن: متن سفید روی brand-700 (کنتراست ۵٫۷ به ۱).
const darkButton =
  "inline-flex min-h-12 w-fit cursor-pointer items-center gap-2 rounded-full bg-brand-700 px-7 py-3 text-base font-bold text-white transition-transform duration-200 hover:-translate-y-0.5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-700 motion-reduce:transform-none dark:focus-visible:outline-brand-300";

export default function CourseCard({ course: k, index, heading: H = "h3" }: { course: Course; index: number; heading?: "h3" | "h4" }) {
  const l = c.labels;
  const pkg = isPackageCourse(k);
  const facts = [
    ...(k.duration ? [{ label: l.duration, value: toPersianDigits(k.duration) }] : []),
    ...(k.audience ? [{ label: l.audience, value: k.audience }] : []),
    { label: l.format, value: pkg ? packageProgram.format : c.ready.format },
  ];
  return (
    <li
      className="fade-in-up group flex flex-col overflow-hidden rounded-[2rem] bg-brand-50 md:grid md:grid-cols-[1fr_1.3fr] lg:flex lg:flex-col transition-transform duration-300 hover:-translate-y-1 motion-reduce:transform-none dark:bg-slate-900"
      style={{ animationDelay: `${(index % 3) * 80}ms` }}
    >
      {k.image && (
        <div className="relative aspect-[16/9] overflow-hidden md:aspect-auto md:min-h-full lg:aspect-[16/9] lg:min-h-0">
          <Image
            src={siteImagePath(k.image)}
            alt=""
            fill
            sizes="(min-width: 1280px) 368px, (min-width: 1024px) 50vw, (min-width: 768px) 40vw, 100vw"
            className="object-cover transition-transform duration-500 group-hover:scale-[1.03] motion-reduce:transform-none"
          />
        </div>
      )}
      <div className="flex flex-1 flex-col p-7 md:p-8">
        <H className="text-xl font-black leading-snug text-slate-900 sm:text-2xl dark:text-white">{k.title}</H>
        {pkg && <PackageLabel trackName={packageTrackName(k.track)} className="mt-4" />}
        {k.description && <p className="mt-4 text-base leading-8 text-slate-800 dark:text-slate-200">{k.description}</p>}
        <div className="mb-8 mt-6">
          <dl className="grid gap-4 text-base leading-7">
            {facts.map((i) => (
              <div key={i.label} className="grid gap-1">
                <dt className="font-bold text-slate-900 dark:text-white">{i.label}</dt>
                <dd className="text-slate-800 dark:text-slate-200">{i.value}</dd>
              </div>
            ))}
          </dl>
        </div>
        <Link href={coursePagePath(k.slug)} className={`${darkButton} mt-auto`} aria-label={`${c.ready.button}: ${k.title}`}>
          {c.ready.button}
        </Link>
      </div>
    </li>
  );
}
