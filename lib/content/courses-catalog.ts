import { mdHeading, mdJoin, mdLink, mdList } from "@/lib/markdown";
import type { Course } from "@/lib/types";
import { TRAINING_COURSES, TRAINING_TRACKS } from "@/lib/content/training/package-data";
import { HUB_PATH as PACKAGE_PATH, coursesOf, fa, trackPath } from "@/lib/content/training/package";
import { isPackageCourse, packageProgram, packageTrackName } from "@/lib/content/training/program";

// صفحه‌ی فهرست دوره‌ها (/services/courses). صفحه‌ی HTML، نسخه‌ی Markdown و llms-full هر دو از همین فایل می‌خوانند.
// عبارت هدف این صفحه «فهرست دوره‌های هوش مصنوعی» است؛ عمداً روی «آموزش هوش مصنوعی در اهواز»
// (/services/ai-training-ahvaz) و «دوره هوش مصنوعی سازمانی» (/services/corporate-ai-training) رقابت نمی‌کند
// و به هر دو لینک می‌دهد.
export const COURSES_CATALOG_PATH = "/services/courses";

export const coursePagePath = (slug: string) => `${COURSES_CATALOG_PATH}/${slug}`;

// همان تبدیل components/HomeCourses.tsx (مثلاً «16 ساعت» → «۱۶ ساعت»)
export const toPersianDigits = (s: string) => s.replace(/\d/g, (d) => "۰۱۲۳۴۵۶۷۸۹"[Number(d)]);

const packageCourseCount = TRAINING_COURSES.filter((c) => c.trackId !== 0).length;

export const coursesCatalog = {
  path: COURSES_CATALOG_PATH,
  title: "فهرست دوره‌های هوش مصنوعی و سرفصل‌ها",
  description:
    "فهرست دوره‌های هوش مصنوعی عبدالله احمدیان: دوره‌های آماده و بسته‌ی سازمانی بر اساس نقش، با مدت، مخاطب، نحوه‌ی برگزاری و سرفصل هر دوره.",
  name: "فهرست دوره‌های هوش مصنوعی",
  hero: {
    // H1 و عنوان بخش‌ها با اجازه‌ی صریح مالک سایت عوض شده‌اند؛ title، description و name (متا و schema) دست نخورده‌اند.
    title: "دوره‌های هوش مصنوعی برای تیم شما",
    lead: "همه‌ی دوره‌ها در یک صفحه. مدت، مخاطب و نحوه‌ی برگزاری هر دوره را ببینید و دوره‌ی مناسب تیم‌تان را انتخاب کنید.",
    // دکمه‌ی اصلی؛ همان متن دکمه‌ی هدر سایت
    cta: "رزرو جلسه رایگان",
    // دکمه‌های متنی پرش به بخش‌ها
    primary: "دوره‌های موضوعی",
    secondary: "دوره‌ها به تفکیک نقش",
  },
  labels: { duration: "مدت", audience: "مخاطب", format: "نحوه‌ی برگزاری" },
  ready: {
    id: "ready-courses",
    heading: "دوره‌های موضوعی برای یک تیم مشخص",
    lead: "دوره‌هایی با سرفصل مشخص. صفحه‌ی هر دوره سرفصل کامل و جزئیات آن را دارد.",
    // منبع: بخش «کلاس حضوری، آنلاین یا درون‌سازمانی؟» در lib/content/services/ai-training-ahvaz.ts.
    // جدول courses ستونی برای نحوه‌ی برگزاری هر دوره ندارد؛ این جمله برای همه‌ی دوره‌های آماده یکسان است.
    format: "حضوری در اهواز، آنلاین یا درون‌سازمانی",
    button: "جزئیات و سرفصل دوره",
    empty:
      "هنوز دوره‌ی آماده‌ای در این فهرست منتشر نشده است. بسته‌ی سازمانی پایین همین صفحه را ببینید یا برای برگزاری دوره برای تیم‌تان پیام بدهید.",
  },
  package: {
    id: "role-based-package",
    heading: "بسته آموزش سازمانی تحول دیجیتال",
    lead: `${fa(packageCourseCount)} دوره در ${fa(TRAINING_TRACKS.length)} مسیر، تا هر گروه شغلی در سازمان همان چیزی را یاد بگیرد که در کارش لازم دارد. هر دوره حداقل ${fa(8)} ساعت است.`,
    // منبع: پرسش «دوره حضوری است یا آنلاین؟» در lib/content/training/package.ts
    format: "درون‌سازمانی؛ حضوری در سراسر ایران یا آنلاین",
    button: (trackName: string) => `سرفصل دوره‌های ${trackName}`,
    trackTitle: (trackName: string) => `دوره‌های هوش مصنوعی برای ${trackName}`,
    hubLink: "معرفی کامل بسته و دانلود سرفصل (PDF)",
  },
  others: {
    heading: "قالب‌های دیگر برگزاری",
    items: [
      {
        href: "/services/ai-training-ahvaz",
        label: "آموزش هوش مصنوعی در اهواز",
        text: "کلاس و کارگاه حضوری برای تیم‌ها و سازمان‌های اهواز و خوزستان.",
      },
      {
        href: "/services/corporate-ai-training",
        label: "دوره هوش مصنوعی سازمانی",
        text: "قالب‌های ۸ ساعته، ۱۶ ساعته و کارگاه مدیران، برای سازمان‌های سراسر ایران.",
      },
    ],
  },
  cta: {
    heading: "دوره‌ی مناسب را پیدا نکردید؟",
    text: "نقش شرکت‌کنندگان و هدف‌تان را بگویید تا با هم دوره‌ی مناسب را انتخاب کنیم.",
    button: "رزرو جلسه مشاوره",
  },
};

export const packageTracks = () =>
  TRAINING_TRACKS.map((t) => ({
    track: t,
    path: trackPath(t),
    courses: coursesOf(t),
  }));

export { PACKAGE_PATH };

export function coursesCatalogMarkdown(courses: Course[]) {
  const c = coursesCatalog;
  const l = c.labels;
  return mdJoin([
    mdHeading(1, c.hero.title),
    c.hero.lead,
    mdHeading(2, c.ready.heading),
    c.ready.lead,
    courses.length
      ? courses
          .map((k) =>
            mdJoin([
              mdHeading(3, mdLink(k.title, coursePagePath(k.slug))),
              k.description,
              mdList(
                [
                  isPackageCourse(k) &&
                    `**برچسب:** ${[packageProgram.label, packageTrackName(k.track) && packageProgram.trackLabel(packageTrackName(k.track)!)].filter(Boolean).join("، ")}`,
                  k.duration && `**${l.duration}:** ${toPersianDigits(k.duration)}`,
                  k.audience && `**${l.audience}:** ${k.audience}`,
                  `**${l.format}:** ${isPackageCourse(k) ? packageProgram.format : c.ready.format}`,
                ].filter((x): x is string => !!x),
              ),
            ]).trim(),
          )
          .join("\n\n")
      : c.ready.empty,
    mdHeading(2, c.package.heading),
    c.package.lead,
    packageTracks()
      .map(({ track: t, path, courses: list }) =>
        mdJoin([
          mdHeading(3, mdLink(c.package.trackTitle(t.name), path)),
          t.headline,
          mdList([
            `**${l.duration}:** ${fa(t.totalHours)} ساعت در ${fa(list.length)} دوره`,
            `**${l.audience}:** ${t.audience}`,
            `**${l.format}:** ${c.package.format}`,
          ]),
          mdList(list.map((k) => `${k.title} (${fa(k.hours)} ساعت)`)),
        ]).trim(),
      )
      .join("\n\n"),
    mdLink(c.package.hubLink, PACKAGE_PATH),
    mdHeading(2, c.others.heading),
    mdList(c.others.items.map((i) => `${mdLink(i.label, i.href)}: ${i.text}`)),
    mdHeading(2, c.cta.heading),
    `${c.cta.text} ${mdLink(c.cta.button, "/contact")}`,
  ]);
}
