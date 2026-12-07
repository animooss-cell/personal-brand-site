import type { Course } from "@/lib/types";
import { TRAINING_TRACKS } from "@/lib/content/training/package-data";
import { HUB_PATH } from "@/lib/content/training/package";

// دوره‌های «بسته آموزش سازمانی تحول دیجیتال و هوشمندسازی» در سیستم عادی دوره‌ها (جدول courses).
// ستون program این دوره‌ها برابر PACKAGE_PROGRAM است و ستون track نامک مسیرشان را دارد
// (supabase/migration_package_courses.sql). برای دوره‌های دیگر هر دو ستون خالی است و هیچ‌چیز این فایل به کارشان نمی‌آید.

export const PACKAGE_PROGRAM = "digital-transformation-ai";

export const packageProgram = {
  label: "آموزش سازمانی تحول دیجیتال و هوشمندسازی",
  hubPath: HUB_PATH,
  hubButton: "همه‌ی دوره‌های این بسته را ببینید",
  pdfButton: "سرفصل را دانلود کنید (PDF)",
  factsHeading: "شرایط برگزاری",
  trackLabel: (name: string) => `مسیر ${name}`,
  // واقعیت‌های ثابت همه‌ی دوره‌های بسته
  facts: [
    { label: "ظرفیت هر کلاس", value: "حداکثر ۸ نفر" },
    { label: "ابزارها", value: "ابزارهای رایگان کافی است؛ اشتراک پولی لازم نیست" },
    { label: "اسناد سازمان", value: "هیچ سند محرمانه‌ای وارد ابزار عمومی نمی‌شود" },
    { label: "گواهی‌نامه", value: "از طرف شرکت ارزش آفرینان تجارت ایرانیان" },
  ],
  // منبع: پرسش «دوره حضوری است یا آنلاین؟» در lib/content/training/package.ts
  format: "درون‌سازمانی؛ حضوری در سراسر ایران یا آنلاین",
};

export const isPackageCourse = (c: Pick<Course, "program">) => c.program === PACKAGE_PROGRAM;

export const packageTrackName = (slug: string | null | undefined) => TRAINING_TRACKS.find((t) => t.slug === slug)?.name;

// دوره‌های عمومی (بدون برچسب بسته)؛ صفحه‌هایی که پیش از ورود دوره‌های بسته فهرست دوره داشتند همین را نشان می‌دهند
// تا با افزوده شدن ۱۴ ردیف جدید تغییری نکنند.
export const generalCourses = <T extends Pick<Course, "program">>(list: T[]) => list.filter((c) => !isPackageCourse(c));
