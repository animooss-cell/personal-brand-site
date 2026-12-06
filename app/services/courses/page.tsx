import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { ArrowLeft, ArrowDown } from "lucide-react";
import { SITE_URL } from "@/lib/site";
import { getPublishedCourses } from "@/lib/data";
import { buildBreadcrumbJsonLd, serializeJsonLd } from "@/lib/post-content";
import { fa } from "@/lib/content/training/package";
import { PACKAGE_PATH, coursePagePath, coursesCatalog as c, packageTracks, toPersianDigits } from "@/lib/content/courses-catalog";

// فهرست دوره‌ها. دوره‌های آماده از Supabase می‌آیند و هر ۵ دقیقه تازه می‌شوند؛ صفحه پارامتر پویا ندارد.
export const revalidate = 300;

export const metadata: Metadata = {
  title: c.title,
  description: c.description,
  alternates: { canonical: c.path },
  openGraph: { title: c.title, description: c.description, url: c.path },
};

// دکمه‌ی اصلی: متن تیره روی سبز برند (کنتراست ۷٫۸ به ۱).
const primaryButton =
  "inline-flex min-h-12 cursor-pointer items-center gap-2 rounded-full bg-cta px-7 py-3 text-base font-semibold text-cta-fg transition-colors duration-200 hover:bg-cta-hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2";
// دکمه‌ی کارت‌ها: متن سفید روی brand-700 (کنتراست ۵٫۷ به ۱).
const cardButton =
  "mt-auto inline-flex min-h-12 w-fit cursor-pointer items-center gap-2 rounded-full bg-brand-700 px-6 py-3 text-base font-semibold text-white transition-colors duration-200 hover:bg-brand-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-700 dark:focus-visible:outline-brand-300";

function Facts({ items }: { items: { label: string; value: string }[] }) {
  return (
    <dl className="mb-8 grid gap-3 text-base leading-7">
      {items.map((i) => (
        <div key={i.label} className="grid grid-cols-[7.5rem_1fr] gap-3">
          <dt className="font-bold text-slate-900 dark:text-white">{i.label}</dt>
          <dd className="text-slate-800 dark:text-slate-200">{i.value}</dd>
        </div>
      ))}
    </dl>
  );
}

export default async function CoursesCatalogPage() {
  const courses = await getPublishedCourses();
  const tracks = packageTracks();
  const l = c.labels;
  const packageCourseCount = tracks.reduce((n, t) => n + t.courses.length, 0);

  const itemListJsonLd = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: c.name,
    url: `${SITE_URL}${c.path}`,
    itemListElement: [
      ...courses.map((k) => ({
        name: k.title,
        url: `${SITE_URL}${coursePagePath(k.slug)}`,
      })),
      ...tracks.map(({ track: t, path }) => ({
        name: c.package.trackTitle(t.name),
        url: `${SITE_URL}${path}`,
      })),
    ].map((item, i) => ({ "@type": "ListItem", position: i + 1, ...item })),
  };
  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: "خانه", path: "/" },
    { name: "خدمات", path: "/services" },
    { name: c.name, path: c.path },
  ]);

  return (
    <div dir="rtl">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(itemListJsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(breadcrumbJsonLd) }} />

      <section className="bg-brand-50 px-4 py-16 md:px-8 md:py-24 dark:bg-slate-900">
        <div className="fade-in-up mx-auto max-w-6xl">
          <h1 className="text-4xl font-extrabold leading-tight text-slate-900 md:text-6xl md:leading-tight lg:text-7xl lg:leading-tight dark:text-white">
            {c.hero.title}
          </h1>
          <p className="mt-6 max-w-3xl text-lg leading-8 text-slate-800 md:text-xl md:leading-9 dark:text-slate-200">{c.hero.lead}</p>
          <dl className="mt-10 flex flex-wrap gap-x-12 gap-y-6">
            {courses.length > 0 && (
              <div className="flex flex-col-reverse">
                <dt className="mt-1 text-base text-slate-800 md:text-lg dark:text-slate-200">دوره‌ی آماده</dt>
                <dd className="text-4xl font-extrabold text-brand-700 md:text-5xl dark:text-brand-300">{fa(courses.length)}</dd>
              </div>
            )}
            <div className="flex flex-col-reverse">
              <dt className="mt-1 text-base text-slate-800 md:text-lg dark:text-slate-200">دوره در بسته‌ی سازمانی</dt>
              <dd className="text-4xl font-extrabold text-brand-700 md:text-5xl dark:text-brand-300">{fa(packageCourseCount)}</dd>
            </div>
            <div className="flex flex-col-reverse">
              <dt className="mt-1 text-base text-slate-800 md:text-lg dark:text-slate-200">مسیر بر اساس نقش</dt>
              <dd className="text-4xl font-extrabold text-brand-700 md:text-5xl dark:text-brand-300">{fa(tracks.length)}</dd>
            </div>
          </dl>
          <div className="mt-10 flex flex-wrap items-center gap-4">
            <a href={`#${c.ready.id}`} className={`${primaryButton} focus-visible:outline-brand-700`}>
              {c.hero.primary}
              <ArrowDown className="h-4 w-4" aria-hidden="true" />
            </a>
            <a
              href={`#${c.package.id}`}
              className="inline-flex min-h-12 items-center gap-2 px-2 py-3 text-base font-semibold text-brand-700 underline underline-offset-4 hover:no-underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-700 dark:text-brand-300"
            >
              {c.hero.secondary}
              <ArrowDown className="h-4 w-4" aria-hidden="true" />
            </a>
          </div>
        </div>
      </section>

      <section id={c.ready.id} className="scroll-mt-28 px-4 py-16 md:px-8 md:py-24">
        <div className="mx-auto max-w-6xl">
          <h2 className="text-3xl font-extrabold text-slate-900 md:text-4xl dark:text-white">{c.ready.heading}</h2>
          <p className="mt-4 max-w-3xl text-lg leading-8 text-slate-800 dark:text-slate-200">{c.ready.lead}</p>

          {courses.length > 0 ? (
            <ul className="mt-10 grid gap-6 md:grid-cols-2">
              {courses.map((k, i) => (
                <li
                  key={k.id}
                  className="fade-in-up flex flex-col overflow-hidden rounded-3xl bg-brand-50 dark:bg-slate-800"
                  style={{ animationDelay: `${(i % 2) * 80}ms` }}
                >
                  {k.image && (
                    <div className="relative aspect-[16/9]">
                      <Image src={k.image} alt="" fill sizes="(min-width: 768px) 560px, 100vw" className="object-cover" />
                    </div>
                  )}
                  <div className="flex flex-1 flex-col p-6 md:p-8">
                    <h3 className="text-2xl font-extrabold leading-snug text-slate-900 dark:text-white">{k.title}</h3>
                    {k.description && <p className="mt-3 text-base leading-8 text-slate-800 dark:text-slate-200">{k.description}</p>}
                    <div className="mt-6">
                      <Facts
                        items={[
                          ...(k.duration
                            ? [
                                {
                                  label: l.duration,
                                  value: toPersianDigits(k.duration),
                                },
                              ]
                            : []),
                          ...(k.audience ? [{ label: l.audience, value: k.audience }] : []),
                          { label: l.format, value: c.ready.format },
                        ]}
                      />
                    </div>
                    <Link href={coursePagePath(k.slug)} className={cardButton} aria-label={`${c.ready.button}: ${k.title}`}>
                      {c.ready.button}
                    </Link>
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-10 max-w-3xl rounded-3xl bg-brand-50 p-8 text-lg leading-8 text-slate-900 dark:bg-slate-800 dark:text-white">
              {c.ready.empty}
            </p>
          )}
        </div>
      </section>

      <section id={c.package.id} className="scroll-mt-28 bg-brand-50 px-4 py-16 md:px-8 md:py-24 dark:bg-slate-900">
        <div className="mx-auto max-w-6xl">
          <h2 className="text-3xl font-extrabold text-slate-900 md:text-4xl dark:text-white">{c.package.heading}</h2>
          <p className="mt-4 max-w-3xl text-lg leading-8 text-slate-800 dark:text-slate-200">{c.package.lead}</p>

          <div className="mt-10 space-y-6">
            {tracks.map(({ track: t, path, courses: list }, i) => (
              <article
                key={t.id}
                className="fade-in-up grid gap-8 rounded-3xl bg-white p-6 md:grid-cols-[1fr_1.2fr] md:p-10 dark:bg-slate-800"
                style={{ animationDelay: `${i * 80}ms` }}
              >
                <div>
                  <h3 className="text-2xl font-extrabold leading-snug text-slate-900 md:text-3xl dark:text-white">{t.name}</h3>
                  <p className="mt-2 text-lg font-semibold text-brand-700 dark:text-brand-300">{t.headline}</p>
                  <div className="mt-6">
                    <Facts
                      items={[
                        {
                          label: l.duration,
                          value: `${fa(t.totalHours)} ساعت در ${fa(list.length)} دوره`,
                        },
                        { label: l.audience, value: t.audience },
                        { label: l.format, value: c.package.format },
                      ]}
                    />
                  </div>
                </div>
                <div className="flex flex-col">
                  <ul className="mb-8 space-y-3 text-base leading-7 text-slate-900 dark:text-white">
                    {list.map((k) => (
                      <li key={k.id} className="flex items-baseline justify-between gap-4">
                        <span>{k.title}</span>
                        <span className="shrink-0 text-slate-800 dark:text-slate-200">{fa(k.hours)} ساعت</span>
                      </li>
                    ))}
                  </ul>
                  <Link href={path} className={cardButton}>
                    {c.package.button(t.name)}
                  </Link>
                </div>
              </article>
            ))}
          </div>

          <p className="mt-10 text-lg">
            <Link
              href={PACKAGE_PATH}
              className="font-semibold text-brand-700 underline underline-offset-4 hover:no-underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-700 dark:text-brand-300"
            >
              {c.package.hubLink}
            </Link>
          </p>
        </div>
      </section>

      <section className="px-4 py-16 md:px-8 md:py-24">
        <div className="mx-auto max-w-6xl">
          <h2 className="text-3xl font-extrabold text-slate-900 md:text-4xl dark:text-white">{c.others.heading}</h2>
          <ul className="mt-8 grid gap-8 md:grid-cols-2">
            {c.others.items.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className="text-xl font-bold text-brand-700 underline underline-offset-4 hover:no-underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-700 dark:text-brand-300"
                >
                  {item.label}
                </Link>
                <p className="mt-2 text-base leading-8 text-slate-800 dark:text-slate-200">{item.text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="px-4 pb-16 md:px-8 md:pb-24">
        <div className="mx-auto grid max-w-6xl gap-8 rounded-3xl bg-brand-dark px-6 py-14 md:grid-cols-[1.4fr_1fr] md:items-center md:px-12">
          <div>
            <h2 className="text-3xl font-extrabold text-white md:text-4xl">{c.cta.heading}</h2>
            <p className="mt-4 text-lg leading-8 text-white">{c.cta.text}</p>
          </div>
          <div className="flex flex-wrap gap-4 md:justify-end">
            <Link href="/contact" className={`${primaryButton} focus-visible:outline-white`}>
              {c.cta.button}
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
