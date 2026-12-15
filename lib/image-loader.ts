import { SITE_URL } from "@/lib/site";

// همه‌ی تصویرهای Supabase Storage از همان دامنه‌ی سایت سرو می‌شوند (مسیر /img/...، app/img/[...path]/route.ts)
// تا مرورگر کاربر هرگز مستقیم به supabase.co وصل نشود؛ این دامنه در بعضی اپراتورهای ایران کند یا مسدود است.
// route همان تبدیل Supabase (render/image) را سمت سرور می‌گیرد و پاسخ را با Cache-Control طولانی برمی‌گرداند.
//
// شکل نشانی:
//   /img/<bucket>/<path>?w=<عرض>&q=<کیفیت>   → نسخه‌ی تبدیل‌شده (WebP، عرض مشخص)
//   /img/<bucket>/<path>                       → فایل اصلی (برای SVG و og:image)
//
// NEXT_PUBLIC_IMAGE_TRANSFORM همچنان کار می‌کند:
//   «supabase» (پیش‌فرض) → /img با تبدیل؛ «off»/«none» → /img بدون تبدیل؛
//   «cloudflare» → Cloudflare Image Resizing روی دامنه‌ی سایت (مثل قبل؛ مبدأ را سرور Cloudflare می‌خواند، نه مرورگر).
export type ImageTransformMethod = "supabase" | "cloudflare";

const DEFAULT_METHOD: ImageTransformMethod = "supabase";

const SUPABASE_OBJECT_PATH = "/storage/v1/object/public/";
const SUPABASE_RENDER_PATH = "/storage/v1/render/image/public/";
export const SITE_IMAGE_PREFIX = "/img/";

function getConfiguredMethod(): ImageTransformMethod | null {
  const raw = process.env.NEXT_PUBLIC_IMAGE_TRANSFORM?.trim().toLowerCase();
  if (!raw) return DEFAULT_METHOD;
  if (raw === "off" || raw === "none") return null;
  if (raw === "supabase" || raw === "cloudflare") return raw;
  return DEFAULT_METHOD;
}

// فقط فایل‌های باکت عمومی Supabase Storage را تشخیص می‌دهد (نه هر عکس
// خارجی‌ای مثل unsplash)، صرف‌نظر از نام باکت (media، avatars، hero-images و...).
// نشانی‌های render/image قدیمی (اگر در محتوای ذخیره‌شده مانده باشند) هم پذیرفته می‌شوند.
export function isSupabaseStorageUrl(src: string): boolean {
  try {
    const url = new URL(src, SITE_URL);
    return (
      url.hostname.endsWith(".supabase.co") &&
      (url.pathname.includes(SUPABASE_OBJECT_PATH) || url.pathname.includes(SUPABASE_RENDER_PATH))
    );
  } catch {
    return false;
  }
}

// تصویر برداری است؛ چیزی برای تبدیل ندارد و فایل اصلی سرو می‌شود.
function isSvgUrl(src: string): boolean {
  return /\.svg(?:[?#]|$)/i.test(src);
}

// «<bucket>/<path>» را از نشانی Supabase بیرون می‌کشد (بدون query و hash)
function storageKey(src: string): string | null {
  try {
    const { pathname } = new URL(src, SITE_URL);
    for (const prefix of [SUPABASE_OBJECT_PATH, SUPABASE_RENDER_PATH]) {
      const i = pathname.indexOf(prefix);
      if (i >= 0) return pathname.slice(i + prefix.length);
    }
  } catch {
    // نشانی نامعتبر
  }
  return null;
}

// کلید «<bucket>/<path>» برای هر دو شکل ورودی: نشانی Supabase یا مسیرِ از پیش تبدیل‌شده‌ی /img/...
// (کامپوننت‌ها src را با siteImagePath می‌دهند تا نشانی supabase.co در payload صفحه هم نیاید).
function imageKey(src: string): string | null {
  if (src.startsWith(SITE_IMAGE_PREFIX)) return src.slice(SITE_IMAGE_PREFIX.length).split(/[?#]/)[0] || null;
  return isSupabaseStorageUrl(src) ? storageKey(src) : null;
}

// نشانی فایل اصلی روی دامنه‌ی سایت (نسبی)؛ برای نشانی‌های غیر Supabase همان ورودی برمی‌گردد.
export function siteImagePath(src: string): string {
  if (!src || !isSupabaseStorageUrl(src)) return src;
  const key = storageKey(src);
  return key ? `${SITE_IMAGE_PREFIX}${key}` : src;
}

// همان، ولی کامل (با دامنه)؛ برای og:image که خزنده‌ها نشانی مطلق می‌خواهند.
export function absoluteSiteImageUrl(src: string): string {
  const path = siteImagePath(src);
  return path.startsWith("/") ? `${SITE_URL}${path}` : path;
}

export function transformImageUrl(src: string, width: number, quality = 75): string {
  if (!src) return src;
  const key = imageKey(src);
  if (!key) return src;

  const method = getConfiguredMethod();
  if (isSvgUrl(src) || !method) return `${SITE_IMAGE_PREFIX}${key}`;

  if (method === "cloudflare") {
    // /cdn-cgi/image/... روی دامنه‌ی خودِ سایت؛ مبدأ را خود Cloudflare از /img می‌خواند.
    return `${SITE_URL}/cdn-cgi/image/width=${width},quality=${quality},format=auto${SITE_IMAGE_PREFIX}${key}`;
  }
  return `${SITE_IMAGE_PREFIX}${key}?w=${width}&q=${quality}`;
}

type LoaderParams = { src: string; width: number; quality?: number };

export default function imageLoader({ src, width, quality }: LoaderParams): string {
  return transformImageUrl(src, width, quality ?? 75);
}
