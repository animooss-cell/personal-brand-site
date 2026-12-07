import { Plus } from "lucide-react";

// سؤالات متداول فقط برای /services/corporate-ai-training. کامپوننت مشترک FaqAccordion دست نخورده است.
// <details> بومی: پاسخ‌ها در HTML هستند و بدون JavaScript هم باز و بسته می‌شوند. بدون کادر خطی؛ جدایی با پله‌ی رنگ زمینه.
export default function CorpFaq({ items }: { items: { q: string; a: string }[] }) {
  return (
    <div className="space-y-3">
      {items.map((item) => (
        <details key={item.q} className="group rounded-2xl bg-white dark:bg-slate-900">
          <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 rounded-2xl px-5 py-4 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F4C81] dark:focus-visible:outline-brand-300 [&::-webkit-details-marker]:hidden">
            <h3 className="text-base font-bold leading-7 text-[#0A2540] group-open:text-[#0F4C81] md:text-lg dark:text-white dark:group-open:text-brand-200">{item.q}</h3>
            <Plus className="h-5 w-5 shrink-0 text-[#0F4C81] transition-transform duration-200 group-open:rotate-45 motion-reduce:transition-none dark:text-brand-300" aria-hidden="true" />
          </summary>
          <p className="px-5 pb-5 text-base leading-8 text-slate-700 dark:text-slate-300">{item.a}</p>
        </details>
      ))}
    </div>
  );
}
