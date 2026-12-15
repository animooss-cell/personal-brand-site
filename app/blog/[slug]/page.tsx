import { notFound, permanentRedirect } from "next/navigation";
import { absoluteSiteImageUrl, siteImagePath } from "@/lib/image-loader";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Instagram, Send, MessageCircle, ArrowLeft } from "lucide-react";
import { createStaticClient } from "@/lib/supabase/static";
import { getPostBySlug, getAboutContent, getSettings, withRetry } from "@/lib/data";
import { Post } from "@/lib/types";
import { personRef } from "@/lib/schema";
import { SITE_URL, resolveBlogCanonical } from "@/lib/site";
import { toWhatsappHref } from "@/lib/social";
import { BLOG_ARTICLE_CATEGORIES, NEWS_CATEGORY } from "@/lib/categories";
import {
  normalizeContentLinks,
  fillEmptyImageAlt,
  extractFaq,
  buildFaqJsonLd,
  buildBreadcrumbJsonLd,
  serializeJsonLd,
  wrapFaqAccordion,
  optimizeContentImages,
} from "@/lib/post-content";

// مقاله/خبر: ISR هر ۸ ساعت (بودجه‌ی نوشتن KV؛ docs/perf/cache-images.md)
export const revalidate = 28800;

// هیچ مسیری در زمان build ساخته نمی‌شود؛ هر صفحه در اولین درخواست ساخته و با ISR (همان revalidate) کش می‌شود.
// dynamicParams پیش‌فرض (true) می‌ماند تا صفحه‌های تازه‌ی دیتابیس هم بدون build دوباره باز شوند.
export function generateStaticParams() {
  return [];
}

type RelatedPost = Pick<
  Post,
  "slug" | "title" | "excerpt" | "category" | "featured_image" | "published_at"
>;

const RELATED_POSTS_LIMIT = 6;

// «مطالب پیشنهادی» بخشی غیرحیاتی از صفحه است — اگر بعد از retry هم خطا بدهد،
// به‌جای پرت‌کردن exception (که کل صفحه‌ی پست را ۵۰۰ می‌کند)، لیست خالی
// برمی‌گردانیم تا خودِ پست همچنان درست رندر شود.
async function getRelatedPosts(post: Post): Promise<RelatedPost[]> {
  // کوئری فقط خواندنی عمومی؛ کلاینت استاتیک (بدون cookies()) تا این صفحه هم
  // مثل بقیه‌ی صفحات لیست وبلاگ واقعاً قابل کش/ISR بماند (رجوع کنید به
  // توضیح مشابه در lib/data.ts).
  const supabase = createStaticClient();
  const fields = "slug, title, excerpt, category, featured_image, published_at";

  try {
    const sameCategory = post.category
      ? await withRetry(() =>
          supabase
            .from("posts")
            .select(fields)
            .eq("status", "published")
            .eq("category", post.category as string)
            .neq("slug", post.slug)
            .order("published_at", { ascending: false })
            .limit(RELATED_POSTS_LIMIT)
        )
      : { data: [], error: null };

    if (sameCategory.error) throw sameCategory.error;
    const related = (sameCategory.data ?? []) as RelatedPost[];

    if (related.length < RELATED_POSTS_LIMIT) {
      const excludeSlugs = [post.slug, ...related.map((p) => p.slug)];
      const { data: fillerPosts, error: fillerError } = await withRetry(() =>
        supabase
          .from("posts")
          .select(fields)
          .eq("status", "published")
          .or(`category.is.null,category.neq.${NEWS_CATEGORY.value}`)
          .not("slug", "in", `(${excludeSlugs.join(",")})`)
          .order("published_at", { ascending: false })
          .limit(RELATED_POSTS_LIMIT - related.length)
      );
      if (fillerError) throw fillerError;

      related.push(...((fillerPosts ?? []) as RelatedPost[]));
    }

    return related;
  } catch (err) {
    console.error("getRelatedPosts failed after retry", err);
    return [];
  }
}

const defaultAuthorSocialLinks: Record<string, string> = {
  instagram: "https://www.instagram.com/aiabed.ir",
  telegram: "https://t.me/abedahm",
  whatsapp: "09161002550",
};

async function getAuthor() {
  const [a, s] = await Promise.all([getAboutContent(), getSettings()]);

  const socialLinks: Record<string, string> = { ...defaultAuthorSocialLinks };
  for (const [key, value] of Object.entries(a?.social_links ?? {})) {
    if (value) socialLinks[key] = value;
  }

  return {
    name: a?.full_name || s?.full_name || "عبدالله احمدیان",
    avatar: a?.avatar_image || s?.avatar_image || "/profile.png",
    socialLinks,
  };
}

export async function generateMetadata({
  params,
}: {
  params: { slug: string };
}): Promise<Metadata> {
  const post = await getPostBySlug(params.slug);
  if (!post) return {};

  return {
    title: post.seo_title || post.title,
    description: post.meta_description || post.excerpt || undefined,
    alternates: { canonical: resolveBlogCanonical(post.canonical_url, post.slug) },
    robots: post.noindex ? { index: false, follow: false } : undefined,
    openGraph: {
      type: "article",
      title: post.seo_title || post.title,
      description: post.meta_description || post.excerpt || undefined,
      url: `/blog/${post.slug}`,
      publishedTime: post.published_at || undefined,
      tags: post.tags,
      images: post.og_image ? [absoluteSiteImageUrl(post.og_image)] : post.featured_image ? [absoluteSiteImageUrl(post.featured_image)] : undefined,
    },
  };
}

export default async function PostPage({ params }: { params: { slug: string } }) {
  const [post, author] = await Promise.all([getPostBySlug(params.slug), getAuthor()]);
  if (!post) notFound();

  // اخبار دیگر زیر /blog نیستند؛ لینک‌های قدیمی به‌طور دائمی به /news هدایت می‌شوند.
  if (post.category === NEWS_CATEGORY.value) {
    permanentRedirect(`/news/${post.slug}`);
  }

  const relatedPosts = await getRelatedPosts(post);

  // ترتیب مهم است: اول extractFaq روی HTML اصلی برای JSON-LD، بعد نرمال‌سازی
  // لینک‌ها، و در آخر wrapFaqAccordion فقط برای نمایش.
  const faqItems = extractFaq(post.content);
  const faqJsonLd = buildFaqJsonLd(faqItems);
  const normalizedContent = wrapFaqAccordion(
    fillEmptyImageAlt(optimizeContentImages(normalizeContentLinks(post.content)), post.title)
  );

  const postCategory = post.category
    ? BLOG_ARTICLE_CATEGORIES.find((c) => c.value === post.category)
    : undefined;
  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: "خانه", path: "/" },
    { name: "وبلاگ", path: "/blog" },
    ...(postCategory ? [{ name: postCategory.label, path: `/blog/category/${postCategory.slug}` }] : []),
    { name: post.title, path: `/blog/${post.slug}` },
  ]);

  const authorSocialItems = [
    { key: "instagram", icon: Instagram, href: author.socialLinks.instagram },
    { key: "telegram", icon: Send, href: author.socialLinks.telegram },
    {
      key: "whatsapp",
      icon: MessageCircle,
      href: author.socialLinks.whatsapp ? toWhatsappHref(author.socialLinks.whatsapp) : "",
    },
  ].filter((item) => item.href);

  const postJsonLd = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    // همان عنوان و توضیحی که در نتایج جست‌وجو دیده می‌شود (seo_title / meta_description)
    headline: post.seo_title || post.title,
    description: post.meta_description || post.excerpt || undefined,
    image: post.featured_image ? [post.featured_image] : undefined,
    datePublished: post.published_at || undefined,
    dateModified: post.updated_at || post.published_at || undefined,
    author: personRef,
    mainEntityOfPage: `${SITE_URL}/blog/${post.slug}`,
    keywords: post.tags?.length ? post.tags.join(", ") : undefined,
  };

  return (
    <div dir="rtl">
    <article className="mx-auto max-w-3xl px-6 py-16 md:py-24">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(postJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(breadcrumbJsonLd) }}
      />
      {faqJsonLd && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: serializeJsonLd(faqJsonLd) }}
        />
      )}
      <div className="mb-8 text-center">
        {post.category && (
          <span className="mb-4 inline-block rounded-full bg-brand-50 px-3 py-1 text-xs font-semibold text-brand-700 dark:bg-brand-900/30 dark:text-brand-300">
            {post.category}
          </span>
        )}
        <h1 className="text-3xl font-bold leading-tight text-slate-900 dark:text-white md:text-4xl">{post.title}</h1>
        {post.published_at && (
          <time className="mt-4 block text-sm text-slate-400 dark:text-slate-500">
            {new Date(post.published_at).toLocaleDateString("fa-IR")}
          </time>
        )}
      </div>

      {post.featured_image && (
        <div className="relative mb-8 aspect-video w-full overflow-hidden rounded-3xl">
          <Image
            src={siteImagePath(post.featured_image)}
            alt={post.title}
            fill
            priority
            sizes="(max-width: 768px) 100vw, 768px"
            className="object-cover"
          />
        </div>
      )}

      <div className="mb-10 flex items-center gap-3 border-b border-gray-100 pb-6 text-sm dark:border-slate-800">
        <Image
          src={siteImagePath(author.avatar)}
          alt={author.name}
          width={36}
          height={36}
          className="h-9 w-9 rounded-full object-cover"
        />
        <span className="font-medium text-slate-700 dark:text-slate-300">{author.name}</span>
        {authorSocialItems.length > 0 && (
          <div className="mr-auto flex items-center gap-2">
            {authorSocialItems.map((item) => {
              const Icon = item.icon;
              return (
                <a
                  key={item.key}
                  href={item.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full text-brand-600 transition-colors duration-200 hover:bg-brand-50 dark:hover:bg-brand-900/30"
                >
                  <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              );
            })}
          </div>
        )}
      </div>

      <div className="prose-content" dir="rtl" dangerouslySetInnerHTML={{ __html: normalizedContent }} />

      {post.tags?.length > 0 && (
        <div className="mt-10 flex flex-wrap gap-2 border-t border-gray-100 pt-6 dark:border-slate-800">
          {post.tags.map((tag) => (
            <span key={tag} className="rounded-full bg-slate-100 px-3 py-1 text-xs text-slate-600 dark:bg-slate-800 dark:text-slate-300">
              #{tag}
            </span>
          ))}
        </div>
      )}
    </article>

    {relatedPosts.length > 0 && (
      <section className="mx-auto max-w-6xl px-6 py-16">
        <h2 className="mb-10 text-center text-2xl font-bold text-slate-900 dark:text-white md:text-3xl">
          مطالب پیشنهادی
        </h2>
        <div className="grid gap-8 md:grid-cols-3">
          {relatedPosts.map((related) => (
            <Link
              key={related.slug}
              href={`/blog/${related.slug}`}
              className="flex flex-col rounded-3xl border border-gray-200 bg-white p-6 shadow-sm transition-shadow duration-200 hover:shadow-md dark:border-slate-700 dark:bg-slate-900"
            >
              {related.featured_image && (
                <div className="relative mb-4 h-36 w-full overflow-hidden rounded-2xl">
                  <Image
                    src={siteImagePath(related.featured_image)}
                    alt={related.title}
                    fill
                    sizes="(max-width: 768px) 100vw, 400px"
                    className="object-cover"
                  />
                </div>
              )}
              {related.category && (
                <span className="mb-3 inline-block w-fit rounded-full bg-brand-50 px-3 py-1 text-xs font-semibold text-brand-700 dark:bg-brand-900/30 dark:text-brand-300">
                  {related.category}
                </span>
              )}
              <h3 className="mb-2 text-base font-bold leading-7 text-slate-900 dark:text-white">{related.title}</h3>
              <p className="mb-4 line-clamp-2 text-sm leading-6 text-slate-600 dark:text-slate-300">{related.excerpt}</p>
              {related.published_at && (
                <time className="mt-auto text-xs text-slate-400">
                  {new Date(related.published_at).toLocaleDateString("fa-IR")}
                </time>
              )}
            </Link>
          ))}
        </div>
      </section>
    )}

    <section className="px-4 pb-16 md:px-8">
      <div className="mx-auto max-w-6xl rounded-[2rem] bg-brand-dark px-6 py-16 text-center md:py-20">
        <h2 className="text-2xl font-bold text-white md:text-3xl">
          آماده‌اید کسب‌وکارتان را متحول کنید؟
        </h2>
        <p className="mt-4 text-base text-white/90 md:text-lg">
          یک جلسه هماهنگی رایگان با من داشته باشید، بدون تعهد.
        </p>
        <Link
          href="/contact"
          className="mt-8 inline-flex cursor-pointer items-center gap-2 rounded-full bg-cta px-7 py-3.5 text-base font-semibold text-cta-fg shadow-sm transition-colors duration-200 hover:bg-cta-hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cta-fg focus-visible:ring-2 focus-visible:ring-white"
        >
          جلسه رایگان رزرو کن
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        </Link>
      </div>
    </section>
    </div>
  );
}
