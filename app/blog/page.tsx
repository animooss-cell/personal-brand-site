import type { Metadata } from "next";
import Link from "next/link";
import { Briefcase, GraduationCap, ArrowLeft } from "lucide-react";
import BlogHeroSlider from "@/components/BlogHeroSlider";
import BlogPostCard from "@/components/BlogPostCard";
import BlogPagination from "@/components/BlogPagination";
import BlogCategoryChips from "@/components/BlogCategoryChips";
import { getLatestPosts, getPaginatedPosts } from "@/lib/data";
import { NEWS_CATEGORY } from "@/lib/categories";
import { siteImagePath } from "@/lib/image-loader";

const blogTitle = "وبلاگ | آموزش هوش مصنوعی خوزستان و مشاوره کسب و کار اهواز";
const blogDescription =
  "مقالات و یادداشت‌هایی درباره آموزش هوش مصنوعی خوزستان، اتوماسیون کسب و کار با هوش مصنوعی، مشاوره کسب و کار اهواز و رشد استارتاپ‌ها.";

export const metadata: Metadata = {
  title: blogTitle,
  description: blogDescription,
  alternates: {
    canonical: "/blog",
  },
  openGraph: {
    title: blogTitle,
    description: blogDescription,
    url: "/blog",
  },
};

// فهرست مطالب: ISR هر ۴ ساعت (بودجه‌ی نوشتن KV؛ docs/perf/cache-images.md)
export const revalidate = 14400;

export default async function BlogPage() {
  const [slides, { posts, totalPages }] = await Promise.all([
    getLatestPosts(4, NEWS_CATEGORY.value),
    getPaginatedPosts({ page: 1, excludeCategory: NEWS_CATEGORY.value }),
  ]);

  return (
    <div dir="rtl">
      {/* اسلایدر بالا تیتر اصلی را به‌صورت بصری نشان می‌دهد؛ این H1 فقط برای
          ساختار صحیح سئو/دسترس‌پذیری است (دقیقاً یک H1 در صفحه). */}
      <h1 className="sr-only">{blogTitle}</h1>
      {/* فقط فیلدهای لازمِ اسلایدر (کامپوننت کلاینت) به payload صفحه می‌رود، نه متن کامل مقاله‌ها؛ تصویر هم با نشانی /img */}
      <BlogHeroSlider
        posts={slides.map(({ slug, title, excerpt, category, featured_image }) => ({
          slug,
          title,
          excerpt,
          category,
          featured_image: featured_image && siteImagePath(featured_image),
        }))}
      />

      <section className="mx-auto max-w-6xl px-6 py-16">
        <BlogCategoryChips />

        {posts.length ? (
          <div className="grid gap-8 md:grid-cols-3">
            {posts.map((post, idx) => (
              <BlogPostCard key={post.id} post={post} priority={idx < 3} />
            ))}
          </div>
        ) : (
          <p className="text-center text-slate-400">هنوز پستی منتشر نشده است.</p>
        )}

        <BlogPagination currentPage={1} totalPages={totalPages} basePath="/blog" />
      </section>

      <section className="mx-auto max-w-6xl px-6 pb-20">
        <div className="grid gap-6 md:grid-cols-2">
          <div className="fade-in-up flex flex-col items-start rounded-3xl bg-brand-dark p-8 text-white md:p-10">
            <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-2xl bg-white/15">
              <Briefcase className="h-6 w-6" aria-hidden="true" />
            </div>
            <h2 className="mb-3 text-2xl font-bold">آماده‌ای کسب‌وکارت را متحول کنی؟</h2>
            <p className="mb-7 text-sm leading-7 text-white/85">
              مشاوره کسب‌وکار و پیاده‌سازی هوش مصنوعی متناسب با نیاز شما.
            </p>
            <Link
              href="/services/ai-business-consulting"
              className="mt-auto inline-flex cursor-pointer items-center gap-2 rounded-full bg-cta px-6 py-3 text-sm font-semibold text-cta-fg transition-colors duration-200 hover:bg-cta-hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cta-fg focus-visible:ring-2 focus-visible:ring-white"
            >
              مشاهده خدمات
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <div
            style={{ animationDelay: "100ms" }}
            className="fade-in-up flex flex-col items-start rounded-3xl border-2 border-brand bg-white p-8 dark:bg-slate-900 md:p-10"
          >
            <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-50 text-brand-600 dark:bg-brand-900/30">
              <GraduationCap className="h-6 w-6" aria-hidden="true" />
            </div>
            <h2 className="mb-3 text-2xl font-bold text-slate-900 dark:text-white">دوره‌های آموزشی هوش مصنوعی</h2>
            <p className="mb-7 text-sm leading-7 text-slate-600 dark:text-slate-300">
              آموزش‌های تخصصی و کاربردی ابزارهای هوش مصنوعی برای تیم و سازمان شما.
            </p>
            <Link
              href="/services/ai-training-ahvaz"
              className="mt-auto inline-flex cursor-pointer items-center gap-2 rounded-full bg-slate-900 px-6 py-3 text-sm font-semibold text-white transition-colors duration-200 hover:bg-slate-700"
            >
              مشاهده دوره‌ها
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
