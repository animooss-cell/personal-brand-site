import { packageProgram } from "@/lib/content/training/program";

// برچسب تمایز دوره‌های «بسته آموزش سازمانی تحول دیجیتال و هوشمندسازی» روی کارت و صفحه‌ی دوره.
// برچسب اصلی: متن سفید روی آبی برند #0F4C81 (کنتراست ۸٫۸۶). مسیر: متن آبی روی زمینه‌ی روشن
// (۸٫۱۵ روی brand-50، ۸٫۸۶ روی سفید) و سبز ۲۰۰ در حالت تاریک. فقط متن است، لینک نیست.
export default function PackageLabel({ trackName, className = "" }: { trackName?: string; className?: string }) {
  return (
    <p className={`flex flex-wrap items-center gap-x-4 gap-y-2 ${className}`}>
      <span className="rounded-md bg-[#0F4C81] px-2.5 py-0.5 text-sm font-bold leading-6 text-white">{packageProgram.label}</span>
      {trackName && (
        <span className="text-sm font-bold leading-6 text-[#0F4C81] dark:text-brand-200">{packageProgram.trackLabel(trackName)}</span>
      )}
    </p>
  );
}
