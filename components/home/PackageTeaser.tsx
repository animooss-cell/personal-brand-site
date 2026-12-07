import Link from "next/link";
import { ArrowLeft, Compass, ClipboardList, Laptop, Workflow, type LucideIcon } from "lucide-react";
import PackageLabel from "@/components/training/PackageLabel";
import { TRAINING_COURSES, TRAINING_TRACKS } from "@/lib/content/training/package-data";
import { HUB_PATH, fa } from "@/lib/content/training/package";

// بخش کوتاه «بسته‌ی تحول دیجیتال» در صفحه‌ی خانه، بعد از HomeCourses؛ تنها دروازه‌ی خانه به صفحه‌ی بسته.
// نام و شعار مسیرها، شمار دوره‌ها و ساعت‌ها همه از package-data.ts می‌آیند؛ هیچ عددی دستی نوشته نشده است.
// ظاهر فقط با کلاس‌های همین فایل؛ زمینه‌ی نعنایی تمام‌عرض برای تناوب با بخش دوره‌ها (روشن) و «چرا با من» (کارت سفید).

const HEADING = "آموزش سازمانی به تفکیک نقش";

// آیکون هر مسیر، به ترتیب TRAINING_TRACKS: تصمیم مدیران ارشد، مسئله‌ی واحد، کار روزانه، پروژه
const TRACK_ICONS: Record<string, LucideIcon> = {
  "ai-for-senior-managers": Compass,
  "ai-for-managers-and-heads": ClipboardList,
  "ai-for-experts": Laptop,
  "ai-project-teams": Workflow,
};

const primaryButton =
  "inline-flex min-h-12 cursor-pointer items-center gap-2 rounded-full bg-[#00C389] px-7 py-3 text-base font-bold text-[#0A2540] transition-transform duration-200 hover:-translate-y-0.5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0F4C81] motion-reduce:transform-none dark:focus-visible:outline-white";
const secondaryButton =
  "inline-flex min-h-12 cursor-pointer items-center gap-2 rounded-full border-2 border-[#0F4C81] px-6 py-2.5 text-base font-bold text-[#0F4C81] transition-transform duration-200 hover:-translate-y-0.5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0F4C81] motion-reduce:transform-none dark:border-brand-300 dark:text-brand-300 dark:focus-visible:outline-brand-300";

export default function PackageTeaser() {
  const courses = TRAINING_COURSES.filter((c) => c.trackId !== 0);
  const minHours = Math.min(...courses.map((c) => c.hours));
  const lead = `${fa(courses.length)} دوره در ${fa(TRAINING_TRACKS.length)} مسیر بر اساس نقش شغلی؛ هر دوره حداقل ${fa(minHours)} ساعت، با سرفصل کامل در صفحه‌ی بسته.`;

  return (
    <section aria-labelledby="home-package-teaser" className="home-package-teaser bg-brand-50 dark:bg-slate-900" dir="rtl">
      <div className="mx-auto max-w-7xl px-6 py-16 md:py-24">
        <div className="fade-in-up max-w-3xl">
          <h2 id="home-package-teaser" className="text-balance text-3xl font-extrabold leading-tight text-[#0A2540] md:text-5xl dark:text-white">
            {HEADING}
          </h2>
          <PackageLabel className="mt-4" />
          <p className="mt-4 text-lg leading-9 text-slate-800 dark:text-slate-200">{lead}</p>
        </div>

        <ul className="mt-8 grid gap-4 sm:grid-cols-2 md:mt-10 lg:grid-cols-4">
          {TRAINING_TRACKS.map((t, i) => {
            const Icon = TRACK_ICONS[t.slug] ?? Compass;
            return (
              <li key={t.id} className="fade-in-up" style={{ animationDelay: `${i * 80}ms` }}>
                <Link
                  href={`${HUB_PATH}#${t.slug}`}
                  className="group flex h-full flex-col rounded-3xl bg-white p-5 lg:p-6 transition-transform duration-200 hover:-translate-y-1 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0F4C81] motion-reduce:transform-none dark:bg-[#0A2540] dark:focus-visible:outline-brand-300"
                >
                  {/* موبایل و تبلت: آیکون کنار عنوان؛ دسکتاپ: آیکون بالای عنوان */}
                  <div className="flex items-center gap-3 lg:flex-col lg:items-start lg:gap-5">
                    <Icon className="h-7 w-7 shrink-0 text-[#0F4C81] dark:text-brand-300" aria-hidden="true" />
                    <h3 className="text-xl font-black leading-7 text-[#0A2540] dark:text-white">{t.name}</h3>
                  </div>
                  <p className="mt-2 text-base leading-7 text-slate-700 dark:text-slate-300">{t.headline}</p>
                  <p className="mt-auto flex items-center justify-between gap-3 pt-4 text-base lg:pt-6 font-bold text-[#0F4C81] dark:text-brand-200">
                    <span>
                      {fa(t.courseIds.length)} دوره، {fa(t.totalHours)} ساعت
                    </span>
                    <ArrowLeft className="h-4 w-4 shrink-0 transition-transform duration-200 group-hover:-translate-x-1 motion-reduce:transform-none" aria-hidden="true" />
                  </p>
                </Link>
              </li>
            );
          })}
        </ul>

        <div className="mt-10 flex flex-wrap items-center gap-4">
          <Link href={HUB_PATH} className={primaryButton}>
            مشاهده‌ی بسته
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          </Link>
          <Link href="/contact" className={secondaryButton}>
            رزرو جلسه‌ی مشاوره‌ی رایگان
          </Link>
        </div>
      </div>
    </section>
  );
}
