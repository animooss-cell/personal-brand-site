import { Plus } from "lucide-react";

// پرسش‌های رایج مخصوص صفحه‌های بسته‌ی آموزشی: پنل تخت با پس‌زمینه‌ی نعنایی، بدون کادر و سایه.
export default function TrainingFaq({ items }: { items: { q: string; a: string }[] }) {
  return (
    <div className="space-y-3">
      {items.map((item) => (
        <details key={item.q} className="group rounded-2xl bg-brand-50 dark:bg-slate-800">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-4 rounded-2xl px-5 py-4 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-700 [&::-webkit-details-marker]:hidden">
            <h3 className="text-base font-bold text-slate-900 dark:text-white md:text-lg">{item.q}</h3>
            <Plus className="h-5 w-5 shrink-0 text-brand-700 transition-transform duration-200 group-open:rotate-45 dark:text-brand-300" aria-hidden="true" />
          </summary>
          <p className="px-5 pb-5 text-base leading-8 text-slate-800 dark:text-slate-200">{item.a}</p>
        </details>
      ))}
    </div>
  );
}
