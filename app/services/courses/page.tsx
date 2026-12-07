import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { ArrowLeft, ArrowDown } from "lucide-react";
import TrainingArt, { TRACK_ART } from "@/components/training/TrainingArt";
import { SITE_URL } from "@/lib/site";
import { getPublishedCourses } from "@/lib/data";
import { buildBreadcrumbJsonLd, serializeJsonLd } from "@/lib/post-content";
import { fa } from "@/lib/content/training/package";
import { PACKAGE_PATH, coursePagePath, coursesCatalog as c, packageTracks, toPersianDigits } from "@/lib/content/courses-catalog";
import { isPackageCourse, packageProgram, packageTrackName } from "@/lib/content/training/program";
import PackageLabel from "@/components/training/PackageLabel";

// فهرست دوره‌ها. دوره‌های آماده از Supabase می‌آیند و هر ۵ دقیقه تازه می‌شوند؛ صفحه پارامتر پویا ندارد.
export const revalidate = 300;

export const metadata: Metadata = {
  title: c.title,
  description: c.description,
  alternates: { canonical: c.path },
  openGraph: { title: c.title, description: c.description, url: c.path },
};

// رنگ‌های این صفحه. مرکب تیره (#0A2540) فقط در همین صفحه به کار می‌رود و به tailwind.config اضافه نشده است.
// سبز #00C389 (bg-cta) فقط روی دکمه‌ی اصلی می‌آید.
const INK_BG = "bg-[#0A2540]";
// تصویر شاخص هر مسیر از سمت خودش تا لبه‌ی صفحه می‌رود (بخش با overflow-x-clip بریده می‌شود تا اسکرول افقی نسازد).
const BLEED_LEFT = "lg:ml-[calc(max(2rem,(100vw-72rem)/2)*-1)]";
const BLEED_RIGHT = "lg:mr-[calc(max(2rem,(100vw-72rem)/2)*-1)]";

// دکمه‌ی اصلی: متن تیره روی سبز برند (کنتراست ۷٫۸ به ۱).
const primaryButton =
  "inline-flex min-h-12 cursor-pointer items-center gap-2 rounded-full bg-cta px-8 py-3.5 text-base font-bold text-cta-fg transition-transform duration-200 hover:-translate-y-0.5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white motion-reduce:transform-none";
// دکمه‌ی ثانویه روی زمینه‌ی روشن: متن سفید روی brand-700 (کنتراست ۵٫۷ به ۱).
const darkButton =
  "inline-flex min-h-12 w-fit cursor-pointer items-center gap-2 rounded-full bg-brand-700 px-7 py-3 text-base font-bold text-white transition-transform duration-200 hover:-translate-y-0.5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-700 motion-reduce:transform-none dark:focus-visible:outline-brand-300";
// دکمه‌ی ثانویه روی زمینه‌ی تیره: متن مرکب روی سفید.
const lightButton =
  "inline-flex min-h-12 w-fit cursor-pointer items-center gap-2 rounded-full bg-white px-7 py-3 text-base font-bold text-[#0A2540] transition-transform duration-200 hover:-translate-y-0.5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white motion-reduce:transform-none";
const lightLink =
  "inline-flex min-h-12 items-center gap-2 py-3 text-lg font-bold text-white underline decoration-2 underline-offset-8 hover:decoration-brand-300 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white";

// stacked: عنوان بالای مقدار، برای کارت‌های باریک
function Facts({ items, dark = false, stacked = false }: { items: { label: string; value: string }[]; dark?: boolean; stacked?: boolean }) {
  return (
    <dl className={`grid gap-4 text-base leading-7 ${stacked ? "" : "md:text-lg md:leading-8"}`}>
      {items.map((i) => (
        <div key={i.label} className={stacked ? "grid gap-1" : "grid grid-cols-[7.5rem_1fr] gap-4 md:grid-cols-[9rem_1fr]"}>
          <dt className={`font-bold ${dark ? "text-white" : "text-slate-900 dark:text-white"}`}>{i.label}</dt>
          <dd className={dark ? "text-slate-200" : "text-slate-800 dark:text-slate-200"}>{i.value}</dd>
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

      {/* هیرو: زمینه‌ی مرکب تیره، تیتر خیلی بزرگ و تصویر شاخص بسته */}
      <section className={`${INK_BG} px-4 pb-24 pt-20 md:px-8 md:pb-32 md:pt-28 lg:pb-40`}>
        <div className="mx-auto grid max-w-6xl items-center gap-14 lg:grid-cols-[1.6fr_1fr] lg:gap-12">
          <div className="fade-in-up">
            <h1 className="[text-wrap:balance] text-5xl font-black leading-[1.1] tracking-tight text-white md:text-[64px] lg:text-[72px] xl:text-[88px] lg:leading-[1.05] xl:leading-[1.02]">{c.hero.title}</h1>
            <p className="mt-8 max-w-2xl text-lg leading-9 text-slate-200 md:text-xl md:leading-10">{c.hero.lead}</p>
            <dl className="mt-12 grid grid-cols-3 gap-4 sm:flex sm:flex-wrap sm:gap-x-12 sm:gap-y-6">
              {courses.length > 0 && (
                <div className="flex flex-col-reverse justify-end">
                  <dt className="mt-2 text-base leading-6 text-slate-200 md:text-lg">دوره‌ی آماده</dt>
                  <dd className="text-4xl font-black text-white md:text-[40px]">{fa(courses.length)}</dd>
                </div>
              )}
              <div className="flex flex-col-reverse justify-end">
                <dt className="mt-2 text-base leading-6 text-slate-200 md:text-lg">دوره در بسته‌ی سازمانی</dt>
                <dd className="text-4xl font-black text-white md:text-[40px]">{fa(packageCourseCount)}</dd>
              </div>
              <div className="flex flex-col-reverse justify-end">
                <dt className="mt-2 text-base leading-6 text-slate-200 md:text-lg">مسیر بر اساس نقش</dt>
                <dd className="text-4xl font-black text-white md:text-[40px]">{fa(tracks.length)}</dd>
              </div>
            </dl>
            <div className="mt-12 flex flex-wrap items-center gap-x-8 gap-y-4">
              <a href={`#${c.ready.id}`} className={primaryButton}>
                {c.hero.primary}
                <ArrowDown className="h-4 w-4" aria-hidden="true" />
              </a>
              <a href={`#${c.package.id}`} className={lightLink}>
                {c.hero.secondary}
                <ArrowDown className="h-4 w-4" aria-hidden="true" />
              </a>
            </div>
          </div>
          <TrainingArt art="package" priority className="fade-in-up hidden rounded-[2rem] md:block" />
        </div>
      </section>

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
                    {isPackageCourse(k) && <PackageLabel trackName={packageTrackName(k.track)} className="mt-4" />}
                    {k.description && <p className="mt-4 text-base leading-8 text-slate-800 dark:text-slate-200">{k.description}</p>}
                    <div className="mb-8 mt-6">
                      <Facts
                        stacked
                        items={[
                          ...(k.duration ? [{ label: l.duration, value: toPersianDigits(k.duration) }] : []),
                          ...(k.audience ? [{ label: l.audience, value: k.audience }] : []),
                          { label: l.format, value: isPackageCourse(k) ? packageProgram.format : c.ready.format },
                        ]}
                      />
                    </div>
                    <Link href={coursePagePath(k.slug)} className={`${darkButton} mt-auto`} aria-label={`${c.ready.button}: ${k.title}`}>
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
              <Link href={PACKAGE_PATH} className={lightLink}>
                {c.package.hubLink}
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              </Link>
            </p>
          </div>
        </div>

        {tracks.map(({ track: t, path, courses: list }, i) => {
          const dark = i % 2 === 1;
          return (
            <article
              key={t.id}
              aria-labelledby={`track-${t.slug}`}
              className={`overflow-x-clip px-4 py-24 md:px-8 md:py-32 lg:py-40 ${dark ? INK_BG : "bg-[#FAFAF9] dark:bg-slate-900"}`}
            >
              <div className="mx-auto grid max-w-6xl items-center gap-12 lg:grid-cols-2 lg:gap-20">
                <TrainingArt
                  art={TRACK_ART[t.slug] ?? "package"}
                  className={`fade-in-up -mx-4 md:-mx-8 lg:mx-0 ${i % 2 === 1 ? `lg:order-last ${BLEED_LEFT}` : BLEED_RIGHT}`}
                />
                <div className="fade-in-up">
                  <h3
                    id={`track-${t.slug}`}
                    className={`text-4xl font-black leading-tight tracking-tight md:text-5xl ${dark ? "text-white" : "text-slate-900 dark:text-white"}`}
                  >
                    {t.name}
                  </h3>
                  <p className={`mt-4 text-xl font-bold md:text-2xl ${dark ? "text-brand-300" : "text-brand-700 dark:text-brand-300"}`}>{t.headline}</p>
                  <div className="mt-10">
                    <Facts
                      dark={dark}
                      items={[
                        { label: l.duration, value: `${fa(t.totalHours)} ساعت در ${fa(list.length)} دوره` },
                        { label: l.audience, value: t.audience },
                        { label: l.format, value: c.package.format },
                      ]}
                    />
                  </div>
                  <ul className={`mt-10 space-y-4 text-base leading-7 md:text-lg ${dark ? "text-white" : "text-slate-900 dark:text-white"}`}>
                    {list.map((k) => (
                      <li key={k.id} className="flex items-baseline justify-between gap-6">
                        <span className="font-semibold">{k.title}</span>
                        <span className={`shrink-0 ${dark ? "text-slate-200" : "text-slate-800 dark:text-slate-200"}`}>{fa(k.hours)} ساعت</span>
                      </li>
                    ))}
                  </ul>
                  <Link href={path} className={`mt-12 ${dark ? lightButton : darkButton}`}>
                    {c.package.button(t.name)}
                    <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                  </Link>
                </div>
              </div>
            </article>
          );
        })}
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
        <div className="mx-auto grid max-w-6xl gap-10 md:grid-cols-[1.4fr_1fr] md:items-center">
          <div>
            <h2 className="[text-wrap:balance] text-4xl font-black leading-tight tracking-tight text-white md:text-5xl lg:text-6xl">{c.cta.heading}</h2>
            <p className="mt-6 text-lg leading-9 text-slate-200 md:text-xl">{c.cta.text}</p>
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
