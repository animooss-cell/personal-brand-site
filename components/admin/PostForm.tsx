"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { slugInputError, slugify } from "@/lib/slug";
import Image from "next/image";
import { createClient } from "@/lib/supabase/client";
import { compressImage } from "@/lib/compress-image";
import { Post } from "@/lib/types";
import { BLOG_CATEGORIES } from "@/lib/categories";
import TipTapEditor from "@/components/admin/TipTapEditor";
import { Upload, Save, Trash2 } from "lucide-react";
import { revalidateBlogCaches } from "@/app/admin/blog/actions";


export default function PostForm({ post }: { post?: Post }) {
  const router = useRouter();
  const supabase = createClient();
  const isEdit = Boolean(post);

  const [title, setTitle] = useState(post?.title ?? "");
  const [slug, setSlug] = useState(post?.slug ?? "");
  const [excerpt, setExcerpt] = useState(post?.excerpt ?? "");
  const [featuredImage, setFeaturedImage] = useState(post?.featured_image ?? "");
  const [content, setContent] = useState(post?.content ?? "");
  const [status, setStatus] = useState<"draft" | "published">(post?.status ?? "draft");
  const [publishedAt, setPublishedAt] = useState(
    post?.published_at ? post.published_at.slice(0, 10) : ""
  );
  const [category, setCategory] = useState(post?.category ?? "");
  const [tags, setTags] = useState(post?.tags?.join(", ") ?? "");

  const categoryOptions =
    post?.category && !BLOG_CATEGORIES.some((c) => c.value === post.category)
      ? [...BLOG_CATEGORIES, { label: post.category, value: post.category }]
      : BLOG_CATEGORIES;

  const [seoTitle, setSeoTitle] = useState(post?.seo_title ?? "");
  const [metaDescription, setMetaDescription] = useState(post?.meta_description ?? "");
  const [canonicalUrl, setCanonicalUrl] = useState(post?.canonical_url ?? "");
  const [ogImage, setOgImage] = useState(post?.og_image ?? "");
  const [noindex, setNoindex] = useState(post?.noindex ?? false);

  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function uploadFile(rawFile: File): Promise<string | null> {
    setUploading(true);
    setError(null);
    const file = await compressImage(rawFile);
    const ext = file.name.split(".").pop();
    const path = `${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`;

    const { error: uploadError } = await supabase.storage.from("media").upload(path, file);
    setUploading(false);

    if (uploadError) {
      setError("آپلود تصویر با خطا مواجه شد.");
      return null;
    }

    const { data } = supabase.storage.from("media").getPublicUrl(path);
    return data.publicUrl;
  }

  async function handleFeaturedImageUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = await uploadFile(file);
    if (url) setFeaturedImage(url);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    const slugError = slugInputError(slug);
    if (slugError) {
      setError(slugError);
      return;
    }
    setSaving(true);

    const finalSlug = slug.trim() ? slugify(slug) : slugify(title);

    const payload = {
      title,
      slug: finalSlug,
      excerpt: excerpt || null,
      featured_image: featuredImage || null,
      content,
      status,
      published_at: publishedAt ? new Date(publishedAt).toISOString() : null,
      category: category || null,
      tags: tags
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean),
      seo_title: seoTitle || null,
      meta_description: metaDescription || null,
      canonical_url: canonicalUrl || null,
      og_image: ogImage || null,
      noindex,
    };

    const query = isEdit
      ? supabase.from("posts").update(payload).eq("id", post!.id)
      : supabase.from("posts").insert(payload);

    const { error: saveError } = await query;
    setSaving(false);

    if (saveError) {
      setError(saveError.message.includes("duplicate") ? "این نشانی (slug) قبلاً استفاده شده است." : "ذخیره با خطا مواجه شد.");
      return;
    }

    // تازه‌سازی فوری کش صفحه‌های عمومی؛ خطای آن ذخیره‌ی موفق پست را متوقف نمی‌کند.
    try {
      await revalidateBlogCaches({
        slug: finalSlug,
        category: payload.category,
        status,
        previousSlug: isEdit ? post!.slug : undefined,
        previousCategory: isEdit ? (post!.category ?? null) : undefined,
        previousStatus: isEdit ? post!.status : undefined,
      });
    } catch (revalidateError) {
      console.error("revalidateBlogCaches failed:", revalidateError);
    }

    router.push("/admin/blog");
    router.refresh();
  }

  async function handleDelete() {
    if (!post) return;
    if (!confirm("از حذف این پست مطمئن هستید؟")) return;
    await supabase.from("posts").delete().eq("id", post.id);

    try {
      await revalidateBlogCaches({
        slug: post.slug,
        category: post.category ?? null,
        status: post.status,
      });
    } catch (revalidateError) {
      console.error("revalidateBlogCaches failed:", revalidateError);
    }

    router.push("/admin/blog");
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit} className="grid gap-6 lg:grid-cols-[1fr_320px]">
      <div className="flex flex-col gap-5">
        <div className="rounded-2xl border border-gray-200 bg-white p-6">
          <label className="mb-1 block text-sm font-semibold text-slate-700">تیتر اصلی</label>
          <input
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="mb-4 w-full rounded-xl border border-gray-300 px-3 py-2.5 text-sm outline-none focus:border-brand focus:ring-1 focus:ring-brand"
          />

          <label className="mb-1 block text-sm font-semibold text-slate-700">نشانی (Slug)</label>
          <input
            value={slug}
            onChange={(e) => setSlug(e.target.value)}
            placeholder={title ? slugify(title) : "auto-generated-slug"}
            dir="ltr"
            className="mb-4 w-full rounded-xl border border-gray-300 px-3 py-2.5 text-sm outline-none focus:border-brand focus:ring-1 focus:ring-brand"
          />

          <label className="mb-1 block text-sm font-semibold text-slate-700">لید (خلاصه)</label>
          <textarea
            value={excerpt}
            onChange={(e) => setExcerpt(e.target.value)}
            rows={2}
            className="w-full resize-y rounded-xl border border-gray-300 px-3 py-2.5 text-sm outline-none focus:border-brand focus:ring-1 focus:ring-brand"
          />
        </div>

        <div className="rounded-2xl border border-gray-200 bg-white p-6">
          <h2 className="mb-4 text-sm font-semibold text-slate-700">محتوای اصلی</h2>
          <TipTapEditor value={content} onChange={setContent} />
        </div>

        <div className="rounded-2xl border border-gray-200 bg-white p-6">
          <h2 className="mb-4 text-sm font-semibold text-slate-700">سئو</h2>

          <label className="mb-1 block text-sm font-medium text-slate-600">عنوان سئو</label>
          <input
            value={seoTitle}
            onChange={(e) => setSeoTitle(e.target.value)}
            className="mb-4 w-full rounded-xl border border-gray-300 px-3 py-2.5 text-sm outline-none focus:border-brand focus:ring-1 focus:ring-brand"
          />

          <label className="mb-1 flex items-center justify-between text-sm font-medium text-slate-600">
            توضیحات متا
            <span className={metaDescription.length > 160 ? "text-red-500" : "text-slate-400"}>
              {metaDescription.length}/160
            </span>
          </label>
          <textarea
            value={metaDescription}
            onChange={(e) => setMetaDescription(e.target.value.slice(0, 160))}
            rows={2}
            className="mb-4 w-full resize-y rounded-xl border border-gray-300 px-3 py-2.5 text-sm outline-none focus:border-brand focus:ring-1 focus:ring-brand"
          />

          <label className="mb-1 block text-sm font-medium text-slate-600">Canonical URL</label>
          <input
            value={canonicalUrl}
            onChange={(e) => setCanonicalUrl(e.target.value)}
            dir="ltr"
            className="mb-4 w-full rounded-xl border border-gray-300 px-3 py-2.5 text-sm outline-none focus:border-brand focus:ring-1 focus:ring-brand"
          />

          <label className="mb-1 block text-sm font-medium text-slate-600">تصویر OG</label>
          <input
            value={ogImage}
            onChange={(e) => setOgImage(e.target.value)}
            dir="ltr"
            className="mb-4 w-full rounded-xl border border-gray-300 px-3 py-2.5 text-sm outline-none focus:border-brand focus:ring-1 focus:ring-brand"
          />

          <label className="flex items-center gap-2 text-sm font-medium text-slate-600">
            <input
              type="checkbox"
              checked={noindex}
              onChange={(e) => setNoindex(e.target.checked)}
              className="h-4 w-4 rounded border-gray-300 text-brand focus:ring-brand"
            />
            noindex (از ایندکس موتورهای جستجو حذف شود)
          </label>
        </div>
      </div>

      <div className="flex flex-col gap-5">
        <div className="rounded-2xl border border-gray-200 bg-white p-6">
          <h2 className="mb-4 text-sm font-semibold text-slate-700">انتشار</h2>

          <label className="mb-1 block text-sm font-medium text-slate-600">وضعیت</label>
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value as "draft" | "published")}
            className="mb-4 w-full rounded-xl border border-gray-300 px-3 py-2.5 text-sm outline-none focus:border-brand focus:ring-1 focus:ring-brand"
          >
            <option value="draft">پیش‌نویس</option>
            <option value="published">منتشرشده</option>
          </select>

          <label className="mb-1 block text-sm font-medium text-slate-600">تاریخ انتشار</label>
          <input
            type="date"
            value={publishedAt}
            onChange={(e) => setPublishedAt(e.target.value)}
            className="mb-4 w-full rounded-xl border border-gray-300 px-3 py-2.5 text-sm outline-none focus:border-brand focus:ring-1 focus:ring-brand"
          />

          <label className="mb-1 block text-sm font-medium text-slate-600">دسته‌بندی</label>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="mb-4 w-full rounded-xl border border-gray-300 px-3 py-2.5 text-sm outline-none focus:border-brand focus:ring-1 focus:ring-brand"
          >
            <option value="">بدون دسته‌بندی</option>
            {categoryOptions.map((c) => (
              <option key={c.value} value={c.value}>
                {c.label}
              </option>
            ))}
          </select>

          <label className="mb-1 block text-sm font-medium text-slate-600">تگ‌ها (با کاما جدا کنید)</label>
          <input
            value={tags}
            onChange={(e) => setTags(e.target.value)}
            className="w-full rounded-xl border border-gray-300 px-3 py-2.5 text-sm outline-none focus:border-brand focus:ring-1 focus:ring-brand"
          />
        </div>

        <div className="rounded-2xl border border-gray-200 bg-white p-6">
          <h2 className="mb-4 text-sm font-semibold text-slate-700">تصویر شاخص</h2>
          {featuredImage && (
            <div className="relative mb-3 h-32 w-full">
              <Image src={featuredImage} alt="" fill sizes="320px" className="rounded-xl object-cover" />
            </div>
          )}
          <input
            value={featuredImage}
            onChange={(e) => setFeaturedImage(e.target.value)}
            placeholder="آدرس تصویر (URL)"
            dir="ltr"
            className="mb-3 w-full rounded-xl border border-gray-300 px-3 py-2.5 text-sm outline-none focus:border-brand focus:ring-1 focus:ring-brand"
          />
          <label className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-gray-300 px-3 py-2.5 text-sm font-medium text-slate-600 transition-colors duration-200 hover:border-brand hover:text-brand-700">
            <Upload className="h-4 w-4" aria-hidden="true" />
            {uploading ? "در حال آپلود..." : "آپلود تصویر"}
            <input type="file" accept="image/*" className="hidden" onChange={handleFeaturedImageUpload} />
          </label>
        </div>

        {error && <p className="rounded-xl bg-red-50 px-3 py-2 text-sm text-red-600">{error}</p>}

        <div className="flex flex-col gap-2">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl bg-brand px-4 py-2.5 text-sm font-semibold text-white transition-colors duration-200 hover:bg-brand-600 disabled:opacity-60"
          >
            <Save className="h-4 w-4" aria-hidden="true" />
            {saving ? "در حال ذخیره..." : "ذخیره پست"}
          </button>

          {isEdit && (
            <button
              type="button"
              onClick={handleDelete}
              className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-red-200 px-4 py-2.5 text-sm font-semibold text-red-600 transition-colors duration-200 hover:bg-red-50"
            >
              <Trash2 className="h-4 w-4" aria-hidden="true" />
              حذف پست
            </button>
          )}
        </div>
      </div>
    </form>
  );
}
