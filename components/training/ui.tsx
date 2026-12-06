// قطعه‌های مشترک ظاهر صفحه‌های دوره‌ها و بسته آموزش سازمانی (/services/courses، hub بسته و صفحه‌های مسیر).
// همه‌ی رنگ‌ها و کلاس‌ها محلی‌اند؛ چیزی به tailwind.config یا globals.css اضافه نشده است.

// مرکب تیره. در حالت تاریک کمی روشن‌تر می‌شود تا از زمینه‌ی صفحه (#020617) جدا بماند.
export const INK_BG = "bg-[#0A2540] dark:bg-[#12325A]";
export const INK_TEXT = "text-[#0A2540]";
// بخش روشنِ کناری بخش مرکب
export const LIGHT_BG = "bg-[#FAFAF9] dark:bg-slate-950";

// فاصله‌ی عمودی بخش‌ها: ۹۶ / ۱۲۸ / ۱۶۰ پیکسل
export const BAND_Y = "py-24 md:py-32 lg:py-40";
export const BAND_X = "px-4 md:px-8";

// تصویری که از سمت خودش تا لبه‌ی صفحه می‌رود؛ بخش والد باید overflow-x-clip داشته باشد.
export const BLEED_LEFT = "lg:ml-[calc(max(2rem,(100vw-72rem)/2)*-1)]";
export const BLEED_RIGHT = "lg:mr-[calc(max(2rem,(100vw-72rem)/2)*-1)]";

// تیترها
export const H1 = "[text-wrap:balance] text-[30px] font-black leading-[1.2] tracking-tight sm:text-5xl md:text-[64px] lg:text-[72px] xl:text-[88px] lg:leading-[1.05] xl:leading-[1.02]";
// تیتر هیروی بلند (بیشتر از حدود ۳۶ نویسه) با یک پله کوچک‌تر تا در همه‌ی عرض‌ها دو خط بماند
export const H1_LONG = "[text-wrap:balance] text-[28px] font-black leading-[1.2] tracking-tight sm:text-4xl md:text-5xl lg:text-[64px] xl:text-[72px] lg:leading-[1.1]";
export const H2 = "[text-wrap:balance] text-4xl font-black leading-tight tracking-tight md:text-5xl lg:text-6xl lg:leading-tight";
export const LEAD = "text-lg leading-9 md:text-xl md:leading-10";

// دکمه‌ی اصلی: متن تیره روی سبز برند (کنتراست ۷٫۸ به ۱). سبز #00C389 فقط همین‌جا.
export const PRIMARY_BUTTON =
  "inline-flex min-h-12 cursor-pointer items-center gap-2 rounded-full bg-cta px-8 py-3.5 text-base font-bold text-cta-fg transition-transform duration-200 hover:-translate-y-0.5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white motion-reduce:transform-none";
// دکمه‌ی ثانویه روی زمینه‌ی روشن: متن سفید روی brand-700 (کنتراست ۵٫۷ به ۱).
export const DARK_BUTTON =
  "inline-flex min-h-12 w-fit cursor-pointer items-center gap-2 rounded-full bg-brand-700 px-7 py-3 text-base font-bold text-white transition-transform duration-200 hover:-translate-y-0.5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-700 motion-reduce:transform-none dark:focus-visible:outline-brand-300";
// دکمه‌ی ثانویه روی زمینه‌ی تیره: متن مرکب روی سفید.
export const LIGHT_BUTTON = `inline-flex min-h-12 w-fit cursor-pointer items-center gap-2 rounded-full bg-white px-7 py-3 text-base font-bold ${INK_TEXT} transition-transform duration-200 hover:-translate-y-0.5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white motion-reduce:transform-none`;
// پیوند متنی روی زمینه‌ی تیره
export const LIGHT_LINK =
  "inline-flex min-h-12 items-center gap-2 py-3 text-lg font-bold text-white underline decoration-2 underline-offset-8 hover:decoration-brand-300 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white";
// پیوند متنی روی زمینه‌ی روشن
export const DARK_LINK =
  "inline-flex min-h-12 items-center gap-2 py-3 text-lg font-bold text-brand-700 underline decoration-2 underline-offset-8 hover:no-underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-700 dark:text-brand-300 dark:focus-visible:outline-brand-300";

// ستون عنوان جدول‌های مشخصات؛ فهرست دوره‌ها هم همین ستون را برای «ساعت» به کار می‌برد تا متن‌ها از یک لبه شروع شوند.
export const FACT_COLS = "grid grid-cols-[6.5rem_1fr] gap-4 md:grid-cols-[8.5rem_1fr]";

export function Facts({ items, dark = false, stacked = false }: { items: { label: string; value: string }[]; dark?: boolean; stacked?: boolean }) {
  return (
    <dl className={`grid gap-4 text-base leading-7 ${stacked ? "" : "md:text-lg md:leading-8"}`}>
      {items.map((i) => (
        <div key={i.label} className={stacked ? "grid gap-1" : FACT_COLS}>
          <dt className={`font-bold ${dark ? "text-white" : "text-slate-900 dark:text-white"}`}>{i.label}</dt>
          <dd className={dark ? "text-slate-200" : "text-slate-800 dark:text-slate-200"}>{i.value}</dd>
        </div>
      ))}
    </dl>
  );
}

// عددهای کوتاه زیر تیتر هیرو؛ عدد بالای برچسب دیده می‌شود ولی صفحه‌خوان اول برچسب را می‌خواند.
export function HeroStats({ items }: { items: { value: string; label: string }[] }) {
  return (
    <dl className="grid grid-cols-3 gap-4 sm:flex sm:flex-wrap sm:gap-x-12 sm:gap-y-6">
      {items.map((s) => (
        <div key={s.label} className="flex flex-col-reverse justify-end">
          <dt className="mt-2 text-base leading-6 text-slate-200 md:text-lg">{s.label}</dt>
          <dd className="text-4xl font-black text-white md:text-[40px]">{s.value}</dd>
        </div>
      ))}
    </dl>
  );
}
