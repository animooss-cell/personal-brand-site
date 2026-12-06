import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { ArrowLeft, ArrowDown } from "lucide-react";
import TrainingHero from "@/components/training/TrainingHero";
import TrackBand from "@/components/training/TrackBand";
import { DARK_BUTTON, Facts, HeroStats, INK_BG, LIGHT_LINK, PRIMARY_BUTTON } from "@/components/training/ui";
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

      <TrainingHero
        title={c.hero.title}
        lead={c.hero.lead}
        art="package"
        stats={
          <HeroStats
            items={[
              ...(courses.length > 0 ? [{ value: fa(courses.length), label: "دوره‌ی آماده" }] : []),
              { value: fa(packageCourseCount), label: "دوره در بسته‌ی سازمانی" },
              { value: fa(tracks.length), label: "مسیر بر اساس نقش" },
            ]}
          />
        }
        actions={
          <>
            <a href={`#${c.ready.id}`} className={PRIMARY_BUTTON}>
              {c.hero.primary}
              <ArrowDown className="h-4 w-4" aria-hidden="true" />
            </a>
            <a href={`#${c.package.id}`} className={LIGHT_LINK}>
              {c.hero.secondary}
              <ArrowDown className="h-4 w-4" aria-hidden="true" />
            </a>
          </>
        }
      />

      {/* دوره‌های آماده: کارت‌های تصویری روی زمینه‌ی روشن */}
      <section id={c.ready.id} className="scroll-mt-28 px-4 py-24 md:px-8 md:py-32 lg:py-40">
        <div className="mx-auto max-w-6xl">
          <h2 className="[text-wrap:balance] text-4xl font-black tracking-tight text-slate-900 md:text-5xl lg:text-6xl dark:text-white">{c.ready.heading}</h2>
          <p className="mt-6 max-w-3xl text-lg leading-9 text-slate-800 md:text-xl md:leading-10 dark:text-slate-200">{c.ready.lead}</p>

          {courses.length > 0 ? (
            <ul className="mt-16 grid gap-8 lg:grid-cols-2 xl:grid-cols-3">
              {courses.map((k, i) => (
                <li
                  key={k.id}
                  className="fade-in-up group flex flex-col overflow-hidden rounded-[2rem] bg-brand-50 md:grid md:grid-cols-[1fr_1.3fr] lg:flex lg:flex-col transition-transform duration-300 hover:-translate-y-1 motion-reduce:transform-none dark:bg-slate-900"
                  style={{ animationDelay: `${(i % 3) * 80}ms` }}
                >
                  {k.image && (
                    <div className="relative aspect-[16/9] overflow-hidden md:aspect-auto md:min-h-full lg:aspect-[16/9] lg:min-h-0">
                      <Image
                        src={k.image}
                        alt=""
                        fill
                        sizes="(min-width: 1280px) 368px, (min-width: 1024px) 50vw, (min-width: 768px) 40vw, 100vw"
                        className="object-cover transition-transform duration-500 group-hover:scale-[1.03] motion-reduce:transform-none"
                      />
                    </div>
                  )}
                  <div className="flex flex-1 flex-col p-7 md:p-8">
                    <h3 className="text-xl font-black leading-snug text-slate-900 sm:text-2xl dark:text-white">{k.title}</h3>
                    {k.description && <p className="mt-4 text-base leading-8 text-slate-800 dark:text-slate-200">{k.description}</p>}
                    <div className="mb-8 mt-6">
                      <Facts
                        stacked
                        items={[
                          ...(k.duration ? [{ label: l.duration, value: toPersianDigits(k.duration) }] : []),
                          ...(k.audience ? [{ label: l.audience, value: k.audience }] : []),
                          { label: l.format, value: c.ready.format },
                        ]}
                      />
                    </div>
                    <Link href={coursePagePath(k.slug)} className={`${DARK_BUTTON} mt-auto`} aria-label={`${c.ready.button}: ${k.title}`}>
                      {c.ready.button}
                    </Link>
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-16 max-w-3xl rounded-[2rem] bg-brand-50 p-8 text-lg leading-9 text-slate-900 dark:bg-slate-900 dark:text-white">{c.ready.empty}</p>
          )}
        </div>
      </section>

      {/* بسته آموزش سازمانی: سرآغاز روی سبز تیره، سپس هر مسیر یک بخش تمام‌عرض با تصویر شاخص خودش */}
      <section id={c.package.id} className="scroll-mt-28">
        <div className="bg-brand-700 px-4 py-24 md:px-8 md:py-32">
          <div className="fade-in-up mx-auto max-w-6xl">
            <h2 className="max-w-4xl [text-wrap:balance] text-4xl font-black leading-tight tracking-tight text-white md:text-5xl lg:text-6xl lg:leading-tight">{c.package.heading}</h2>
            <p className="mt-6 max-w-3xl text-lg leading-9 text-white md:text-xl md:leading-10">{c.package.lead}</p>
            <p className="mt-8">
              <Link href={PACKAGE_PATH} className={LIGHT_LINK}>
                {c.package.hubLink}
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              </Link>
            </p>
          </div>
        </div>

        {tracks.map(({ track: t, path, courses: list }, i) => (
          <TrackBand
            key={t.id}
            track={t}
            index={i}
            courses={list}
            heading={t.name}
            facts={[
              { label: l.duration, value: `${fa(t.totalHours)} ساعت در ${fa(list.length)} دوره` },
              { label: l.audience, value: t.audience },
              { label: l.format, value: c.package.format },
            ]}
            button={{ href: path, label: c.package.button(t.name) }}
          />
        ))}
      </section>

      {/* راه‌های دیگر برای شروع */}
      <section className="px-4 py-24 md:px-8 md:py-32 lg:py-40">
        <div className="mx-auto max-w-6xl">
          <h2 className="[text-wrap:balance] text-4xl font-black tracking-tight text-slate-900 md:text-5xl lg:text-6xl dark:text-white">{c.others.heading}</h2>
          <ul className="mt-12 grid gap-12 md:grid-cols-2">
            {c.others.items.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className="text-xl font-bold text-brand-700 underline decoration-2 underline-offset-8 hover:no-underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-700 md:text-2xl dark:text-brand-300"
                >
                  {item.label}
                </Link>
                <p className="mt-4 text-lg leading-9 text-slate-800 dark:text-slate-200">{item.text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* فراخوان پایانی روی مرکب تیره */}
      <section className={`${INK_BG} px-4 py-24 md:px-8 md:py-32`}>
        <div className="mx-auto grid max-w-6xl gap-10 lg:grid-cols-[1.4fr_1fr] lg:items-center">
          <div>
            <h2 className="[text-wrap:balance] text-4xl font-black leading-tight tracking-tight text-white md:text-5xl lg:text-6xl">{c.cta.heading}</h2>
            <p className="mt-6 text-lg leading-9 text-slate-200 md:text-xl">{c.cta.text}</p>
          </div>
          <div className="flex lg:justify-end">
            <Link href="/contact" className={PRIMARY_BUTTON}>
              {c.cta.button}
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
