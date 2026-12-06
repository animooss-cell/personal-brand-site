import { Plus } from "lucide-react";

// پرسش‌های رایج مخصوص صفحه‌های بسته‌ی آموزشی: بدون جعبه، کادر و سایه؛ پرسش‌ها با فاصله از هم جدا می‌شوند.
export default function TrainingFaq({ items }: { items: { q: string; a: string }[] }) {
  return (
    <div className="space-y-6">
      {items.map((item) => (
        <details key={item.q} className="group">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-4 rounded-xl py-2 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-700 [&::-webkit-details-marker]:hidden">
            <h3 className="text-lg font-bold text-slate-900 dark:text-white md:text-xl">{item.q}</h3>
            <Plus className="h-5 w-5 shrink-0 text-brand-700 transition-transform duration-200 group-open:rotate-45 dark:text-brand-300" aria-hidden="true" />
          </summary>
          <p className="pb-2 pt-3 text-base leading-8 text-slate-800 dark:text-slate-200 md:text-lg md:leading-9">{item.a}</p>
        </details>
      ))}
    </div>
  );
}
