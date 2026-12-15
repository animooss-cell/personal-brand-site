"use client";

import { useState, type FormEvent } from "react";
import { Send } from "lucide-react";
import { CLIENT_LOAD_ERROR, getBrowserClient } from "@/lib/supabase/lazy-client";

export default function AboutContactForm() {
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);

    const form = e.currentTarget;
    const data = new FormData(form);
    // supabase-js فقط هنگام ارسال فرم بارگذاری می‌شود، نه با بار اول صفحه.
    const supabase = await getBrowserClient();

    const { error: insertError } = !supabase
      ? { error: CLIENT_LOAD_ERROR }
      : await supabase.from("contacts").insert({
      source: "contact",
      name: data.get("name") as string,
      email: data.get("email") as string,
      subject: (data.get("subject") as string) || null,
      message: data.get("message") as string,
    });

    setSubmitting(false);

    if (insertError) {
      setError("ارسال پیام با خطا مواجه شد. لطفاً دوباره تلاش کنید.");
      return;
    }

    setSubmitted(true);
  }

  if (submitted) {
    return (
      <div className="rounded-3xl border border-brand-200 bg-brand-50 p-8 text-center dark:border-brand-800 dark:bg-brand-900/30">
        <h3 className="mb-2 text-lg font-bold text-brand-700 dark:text-brand-300">پیام شما ارسال شد</h3>
        <p className="text-sm leading-6 text-brand-700/80 dark:text-brand-300/80">به‌زودی پاسخ می‌دهم.</p>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-3xl border border-gray-200 bg-white p-8 shadow-sm dark:border-slate-700 dark:bg-slate-900"
    >
      <div className="grid gap-5 md:grid-cols-2">
        <div>
          <label htmlFor="name" className="mb-2 block text-sm font-medium text-slate-700 dark:text-slate-300">
            نام
          </label>
          <input
            id="name"
            name="name"
            type="text"
            required
            className="w-full rounded-xl border border-gray-300 px-4 py-3 text-base text-slate-900 outline-none transition-colors duration-200 focus:border-brand focus:ring-2 focus:ring-brand-200 dark:border-slate-600 dark:bg-slate-800 dark:text-white"
            placeholder="نام و نام خانوادگی"
          />
        </div>

        <div>
          <label htmlFor="email" className="mb-2 block text-sm font-medium text-slate-700 dark:text-slate-300">
            ایمیل
          </label>
          <input
            id="email"
            name="email"
            type="email"
            required
            dir="ltr"
            className="w-full rounded-xl border border-gray-300 px-4 py-3 text-base text-slate-900 outline-none transition-colors duration-200 focus:border-brand focus:ring-2 focus:ring-brand-200 dark:border-slate-600 dark:bg-slate-800 dark:text-white"
            placeholder="example@email.com"
          />
        </div>

        <div className="md:col-span-2">
          <label htmlFor="subject" className="mb-2 block text-sm font-medium text-slate-700 dark:text-slate-300">
            موضوع
          </label>
          <input
            id="subject"
            name="subject"
            type="text"
            className="w-full rounded-xl border border-gray-300 px-4 py-3 text-base text-slate-900 outline-none transition-colors duration-200 focus:border-brand focus:ring-2 focus:ring-brand-200 dark:border-slate-600 dark:bg-slate-800 dark:text-white"
            placeholder="موضوع پیام شما"
          />
        </div>

        <div className="md:col-span-2">
          <label htmlFor="message" className="mb-2 block text-sm font-medium text-slate-700 dark:text-slate-300">
            پیام
          </label>
          <textarea
            id="message"
            name="message"
            required
            rows={5}
            className="w-full rounded-xl border border-gray-300 px-4 py-3 text-base text-slate-900 outline-none transition-colors duration-200 focus:border-brand focus:ring-2 focus:ring-brand-200 dark:border-slate-600 dark:bg-slate-800 dark:text-white"
            placeholder="پیام خود را بنویسید..."
          />
        </div>
      </div>

      {error && <p className="mt-4 rounded-xl bg-red-50 px-3 py-2 text-sm text-red-600">{error}</p>}

      <button
        type="submit"
        disabled={submitting}
        className="mt-8 inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-cta px-7 py-3.5 text-base font-semibold text-cta-fg shadow-sm transition-colors duration-200 hover:bg-cta-hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cta-fg focus-visible:ring-2 focus-visible:ring-white disabled:cursor-not-allowed disabled:opacity-70 sm:w-auto"
      >
        {submitting ? "در حال ارسال..." : "ارسال پیام"}
        {!submitting && <Send className="h-4 w-4" aria-hidden="true" />}
      </button>
    </form>
  );
}
