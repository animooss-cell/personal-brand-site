"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { BLOG_CATEGORIES, NEWS_CATEGORY } from "@/lib/categories";
import { BLOG_PAGE_SIZE, getPublishedPostsCount } from "@/lib/data";
import { PostStatus } from "@/lib/types";

export type RevalidateBlogCachesInput = {
  slug: string;
  category: string | null;
  status: PostStatus;
  // فقط برای ویرایش پست موجود پر می‌شوند؛ در انتشار پست جدید یا حذف، خالی بمانند.
  previousSlug?: string | null;
  previousCategory?: string | null;
  previousStatus?: PostStatus;
};

export type RevalidateBlogCachesResult = { ok: true } | { ok: false; error: string };

function isNewsCategory(value: string | null | undefined): boolean {
  return value === NEWS_CATEGORY.value;
}

function sectionBasePath(value: string | null | undefined): "/blog" | "/news" {
  return isNewsCategory(value) ? "/news" : "/blog";
}

function categorySlugForValue(value: string | null | undefined): string | null {
  if (!value) return null;
  return BLOG_CATEGORIES.find((c) => c.value === value)?.slug ?? null;
}

async function totalPagesFor(category?: string, excludeCategory?: string): Promise<number> {
  const count = await getPublishedPostsCount(category, excludeCategory);
  return Math.max(1, Math.ceil(count / BLOG_PAGE_SIZE));
}

// فهرست /blog یا /news و صفحه‌بندی‌اش (صفحه‌ی ۱ همان مسیر پایه است).
async function revalidateSectionListing(isNews: boolean) {
  const basePath = isNews ? "/news" : "/blog";
  revalidatePath(basePath);

  const totalPages = await totalPagesFor(
    isNews ? NEWS_CATEGORY.value : undefined,
    isNews ? undefined : NEWS_CATEGORY.value
  );
  for (let page = 2; page <= totalPages; page++) {
    revalidatePath(`${basePath}/page/${page}`);
  }
}

// صفحه‌ی یک دسته‌بندی وبلاگ (غیر از اخبار) و صفحه‌بندی‌اش.
async function revalidateCategoryListing(categoryValue: string) {
  const slug = categorySlugForValue(categoryValue);
  if (!slug) return;

  revalidatePath(`/blog/category/${slug}`);

  const totalPages = await totalPagesFor(categoryValue);
  for (let page = 2; page <= totalPages; page++) {
    revalidatePath(`/blog/category/${slug}/page/${page}`);
  }
}

/**
 * بعد از ذخیره، انتشار، ویرایش یا حذف یک پست در پنل ادمین صدا زده می‌شود تا کش
 * ISR صفحه‌های عمومی مرتبط فوراً تازه شود. فقط برای ادمین لاگین‌شده قابل اجراست
 * (همان نشست Supabase که بقیه‌ی پنل استفاده می‌کند؛ RLS هم جدا کنترل می‌کند).
 *
 * اگر پست نه قبل و نه بعد از این تغییر منتشرشده نبوده (مثلاً ذخیره‌ی یک
 * پیش‌نویس)، هیچ صفحه‌ی عمومی‌ای تحت تأثیر نیست و برای حفظ سهمیه‌ی نوشتن KV
 * (docs/perf/cache-images.md) هیچ revalidate‌ای انجام نمی‌شود.
 */
export async function revalidateBlogCaches({
  slug,
  category,
  status,
  previousSlug,
  previousCategory,
  previousStatus,
}: RevalidateBlogCachesInput): Promise<RevalidateBlogCachesResult> {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { ok: false, error: "برای تازه‌سازی کش باید وارد پنل ادمین شوید." };

  const wasPublished = previousStatus === "published";
  const isPublished = status === "published";
  if (!wasPublished && !isPublished) {
    return { ok: true };
  }

  try {
    const slugChanged = Boolean(previousSlug && previousSlug !== slug);
    const categoryChanged = previousCategory !== undefined && previousCategory !== category;

    // صفحه‌ی خود پست؛ و نشانی قبلی‌اش هم اگر slug عوض شده (تا نسخه‌ی کش‌شده‌ی قبلی به‌جای ماندن تا پایان revalidate، فوراً تازه/۴۰۴ شود).
    revalidatePath(`${sectionBasePath(category)}/${slug}`);
    if (slugChanged) {
      revalidatePath(`${sectionBasePath(categoryChanged ? previousCategory : category)}/${previousSlug}`);
    }

    // فهرست /blog یا /news (و صفحه‌بندی)؛ اگر دسته بین اخبار/غیر اخبار جابه‌جا شده، هر دو فهرست تازه می‌شوند.
    await revalidateSectionListing(isNewsCategory(category));
    if (categoryChanged && isNewsCategory(previousCategory) !== isNewsCategory(category)) {
      await revalidateSectionListing(isNewsCategory(previousCategory));
    }

    // صفحه‌ی دسته‌بندی وبلاگ فعلی، و قبلی اگر عوض شده.
    if (!isNewsCategory(category) && category) {
      await revalidateCategoryListing(category);
    }
    if (categoryChanged && previousCategory && !isNewsCategory(previousCategory)) {
      await revalidateCategoryListing(previousCategory);
    }

    // نقشه‌ی سایت شامل اسلاگ‌ها و تعداد صفحه‌های هر دسته است.
    revalidatePath("/sitemap.xml");

    return { ok: true };
  } catch (err) {
    console.error("revalidateBlogCaches error:", err);
    return { ok: false, error: "تازه‌سازی فوری کش با خطا مواجه شد؛ پست ذخیره شده و با ISR معمولی به‌روز می‌شود." };
  }
}
