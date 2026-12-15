import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, CheckCircle2, ListChecks, Building2 } from "lucide-react";
import { SITE_URL } from "@/lib/site";
import { personRef } from "@/lib/schema";
import { corporateAiTraining } from "@/lib/content/services/corporate-ai-training";
import { CASE_STUDIES, caseStudyPath } from "@/lib/case-studies";
import { buildBreadcrumbJsonLd, serializeJsonLd } from "@/lib/post-content";
import RichText from "@/components/RichText";
import CorpFaq from "@/components/corporate-training/CorpFaq";
import CorpEntityBio from "@/components/corporate-training/CorpEntityBio";

// صفحه‌ی کم‌تغییر: ISR هر ۱۲ ساعت (بودجه‌ی نوشتن KV؛ docs/perf/cache-images.md)
export const revalidate = 43200;

const c = corporateAiTraining;
const { title, description } = c;

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: c.path },
  openGraph: { title, description, url: c.path },
};

// ظاهر فقط همین صفحه (کلاس‌های Tailwind داخل همین فایل و دو کامپوننت components/corporate-training)؛ متن‌ها همه از lib/content است.
// مرکب #0A2540 برای متن تیره، آبی برند #0F4C81 برای تأکید و دکمه‌ی متنی، سبز #00C389 فقط روی دکمه‌ی اصلی.
const H2 = "text-2xl font-black leading-snug text-[#0A2540] md:text-4xl dark:text-white";
const SECTION = "px-4 py-16 md:px-8 md:py-24";
const primaryButton =
  "inline-flex min-h-12 cursor-pointer items-center gap-2 rounded-full bg-[#00C389] px-7 py-3 text-base font-bold text-[#0A2540] transition-transform duration-200 hover:-translate-y-0.5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white motion-reduce:transform-none";
const textButton =
  "inline-flex min-h-12 w-fit cursor-pointer items-center gap-2 text-base font-bold text-[#0F4C81] hover:text-brand-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0F4C81] dark:text-brand-200 dark:hover:text-brand-100 dark:focus-visible:outline-brand-200";
const inlineLink =
  "font-bold text-[#0F4C81] underline decoration-[#00C389] decoration-2 underline-offset-4 hover:text-brand-800 dark:text-brand-200 dark:hover:text-brand-100";

export default function CorporateAiTrainingPage() {
  const url = `${SITE_URL}${c.path}`;

  const serviceJsonLd = {
    "@context": "https://schema.org",
    "@type": "Service",
    name: c.name,
    serviceType: c.serviceType,
    provider: personRef,
    areaServed: "IR",
    url,
    description,
  };

  const courseJsonLd = {
    "@context": "https://schema.org",
    "@type": "Course",
    name: c.name,
    description,
    url,
    provider: personRef,
    hasCourseInstance: {
      "@type": "CourseInstance",
      courseMode: ["Onsite", "Online"],
      location: { "@type": "Place", address: { "@type": "PostalAddress", addressCountry: "IR" } },
    },
    // بدون price ساختگی؛ هزینه بعد از شناخت نیاز سازمان اعلام می‌شود. Course خودش areaServed ندارد؛ روی Offer می‌آید.
    offers: { "@type": "Offer", category: "Paid", availability: "https://schema.org/InStock", areaServed: "IR" },
  };

  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: c.faqs.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a },
    })),
  };

  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: "خانه", path: "/" },
    { name: "خدمات", path: "/services" },
    { name: c.name, path: c.path },
  ]);

  return (
    <div dir="rtl" className="corporate-training-page">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(serviceJsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(courseJsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(faqJsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(breadcrumbJsonLd) }} />

      {/* هیرو: زمینه‌ی برند با گرادیان ملایم مرکب به سبز تیره، H1 بزرگ، توضیح و دکمه‌ی اصلی (همان متن و مقصد دکمه‌ی پایان صفحه) */}
      <section className="bg-gradient-to-bl from-[#0A2540] via-[#0A2540] to-brand-900 px-4 pb-20 pt-16 md:px-8 md:pb-32 md:pt-28">
        <div className="fade-in-up mx-auto max-w-6xl">
          <h1 className="max-w-4xl [text-wrap:balance] text-4xl font-black leading-[1.2] text-white md:text-6xl lg:text-[88px] lg:leading-[1.1]">{c.hero.title}</h1>
          <p className="mt-6 max-w-3xl text-lg leading-9 text-slate-200 md:mt-8 md:text-xl md:leading-10">{c.hero.lead}</p>
          <Link href="/contact" className={`mt-10 ${primaryButton}`}>
            {c.cta.button}
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </section>

      {/* معرفی و مدرس */}
      <section className={SECTION}>
        <div className="mx-auto grid max-w-6xl gap-12 lg:grid-cols-2 lg:gap-20">
          <p className="text-lg leading-9 text-slate-800 dark:text-slate-200">
            <RichText parts={c.intro} linkClassName={inlineLink} />
          </p>
          <CorpEntityBio headingClass={H2} linkClass={textButton} />
        </div>
      </section>

      {/* مخاطبان */}
      <section className={`bg-brand-50 dark:bg-slate-900 ${SECTION}`}>
        <div className="mx-auto max-w-6xl">
          <h2 className={`flex items-center gap-3 ${H2}`}>
            <Building2 className="h-7 w-7 shrink-0 text-[#0F4C81] dark:text-brand-300" aria-hidden="true" />
            {c.audiencesHeading}
          </h2>
          <ul className="mt-10 grid gap-x-12 gap-y-5 text-base leading-8 text-slate-800 md:grid-cols-2 md:text-lg dark:text-slate-200">
            {c.audiences.map((item) => (
              <li key={item} className="flex items-start gap-3">
                <CheckCircle2 className="mt-1.5 h-5 w-5 shrink-0 text-brand-700 dark:text-brand-300" aria-hidden="true" />
                {item}
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* قالب‌ها: سه کارت هم‌ارتفاع؛ کارت میانی برجسته */}
      <section className={SECTION}>
        <div className="mx-auto max-w-6xl">
          <h2 className={H2}>{c.formatsHeading}</h2>
          <div className="mt-10 grid gap-6 lg:grid-cols-3">
            {c.formats.map(({ title: formatTitle, desc }, i) => {
              const featured = i === 1;
              return (
                <div
                  key={formatTitle}
                  className={`fade-in-up flex h-full flex-col rounded-3xl p-7 transition-transform duration-200 hover:-translate-y-1 motion-reduce:transform-none md:p-8 ${
                    featured ? "bg-[#0F4C81] text-white" : "bg-brand-50 dark:bg-slate-900"
                  }`}
                  style={{ animationDelay: `${i * 80}ms` }}
                >
                  <h3 className={`text-2xl font-black ${featured ? "text-white" : "text-[#0A2540] dark:text-white"}`}>{formatTitle}</h3>
                  <p className={`mt-3 text-base leading-8 ${featured ? "text-white/90" : "text-slate-700 dark:text-slate-300"}`}>{desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* سرفصل‌ها */}
      <section className={`bg-brand-50 dark:bg-slate-900 ${SECTION}`}>
        <div className="mx-auto max-w-6xl">
          <h2 className={`flex items-center gap-3 ${H2}`}>
            <ListChecks className="h-7 w-7 shrink-0 text-[#0F4C81] dark:text-brand-300" aria-hidden="true" />
            {c.curriculumHeading}
          </h2>
          <ul className="mt-10 grid gap-x-12 gap-y-5 text-base leading-8 text-slate-800 md:grid-cols-2 md:text-lg dark:text-slate-200">
            {c.curriculum.map((item) => (
              <li key={item} className="flex items-start gap-3">
                <CheckCircle2 className="mt-1.5 h-5 w-5 shrink-0 text-brand-700 dark:text-brand-300" aria-hidden="true" />
                {item}
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* سوابق: همان فهرست؛ هر لینک یک دکمه‌ی متنی */}
      <section className={SECTION}>
        <div className="mx-auto max-w-6xl">
          <h2 className={H2}>{c.recordsHeading}</h2>
          <p className="mt-5 max-w-3xl text-lg leading-9 text-slate-800 dark:text-slate-200">{c.recordsIntro}</p>
          <ul className="mt-8 max-w-3xl space-y-2">
            {CASE_STUDIES.map((cs) => (
              <li key={cs.slug}>
                <Link href={caseStudyPath(cs.slug)} className={textButton}>
                  {cs.title}
                  <ArrowLeft className="h-4 w-4 shrink-0" aria-hidden="true" />
                </Link>
              </li>
            ))}
            {c.courseRecords.map((r) => (
              <li key={r.path} className="pb-2">
                <Link href={r.path} className={textButton}>
                  {r.title}
                  <ArrowLeft className="h-4 w-4 shrink-0" aria-hidden="true" />
                </Link>
                {r.note && <span className="block text-base leading-7 text-slate-700 dark:text-slate-300"> ({r.note})</span>}
              </li>
            ))}
            {c.otherRecords.map((r) => (
              <li key={r.title} className="py-2 text-base leading-7">
                <span className="font-bold text-[#0A2540] dark:text-white">{r.title}</span>
                <span className="text-slate-700 dark:text-slate-300"> ({r.note})</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* سوالات متداول */}
      <section className={`bg-brand-50 dark:bg-slate-900/60 ${SECTION}`}>
        <div className="mx-auto max-w-4xl">
          <h2 className={H2}>سوالات متداول</h2>
          <div className="mt-10">
            <CorpFaq items={c.faqs} />
          </div>
        </div>
      </section>

      {/* فراخوان پایانی: نوار تمام‌عرض آبی برند */}
      <section className="bg-[#0F4C81] px-4 py-16 md:px-8 md:py-24">
        <div className="mx-auto grid max-w-6xl gap-8 md:grid-cols-[1.4fr_1fr] md:items-center">
          <div>
            <h2 className="text-2xl font-black leading-snug text-white md:text-4xl">{c.cta.heading}</h2>
            <p className="mt-4 text-lg leading-9 text-white/90">{c.cta.text}</p>
          </div>
          <div className="flex md:justify-end">
            <Link href="/contact" className={primaryButton}>
              {c.cta.button}
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
