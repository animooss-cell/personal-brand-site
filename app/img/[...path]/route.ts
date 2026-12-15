// سرو تصویرهای Supabase Storage از دامنه‌ی خود سایت: /img/<bucket>/<path>[?w=<عرض>&q=<کیفیت>]
// مرورگر کاربر فقط به aiabed.ir وصل می‌شود؛ این route سمت سرور از Supabase می‌خواند.
//
// کش:
// - پاسخ: Cache-Control طولانی و immutable. پنل ادمین هر فایل را با نام یکتا (زمان + عدد تصادفی) و بدون upsert
//   بارگذاری می‌کند، پس محتوای یک نشانی هرگز عوض نمی‌شود.
// - روی Cloudflare Workers: پاسخ نهایی در Cache API همان دیتاسنتر (caches.default) نگه داشته می‌شود و درخواست به
//   Supabase هم با cf.cacheEverything کش می‌شود؛ پس هر نسخه‌ی تصویر در هر دیتاسنتر یک بار از Supabase خوانده می‌شود.
//
// امنیت (این route یک پراکسی باز نیست):
// - فقط مسیرهای عمومی Storage همین پروژه‌ی Supabase (نشانی از NEXT_PUBLIC_SUPABASE_URL)؛
// - فقط پسوندهای تصویری و فقط پاسخ‌هایی با Content-Type از نوع image/*؛
// - عرض و کیفیت به فهرست مجاز گرد می‌شوند تا نشود با پارامترهای بی‌شمار کش را پر کرد؛
// - Content-Security-Policy با sandbox تا SVG بارگذاری‌شده نتواند روی دامنه‌ی سایت اسکریپت اجرا کند.

// عرض‌های پیش‌فرض next/image (deviceSizes و imageSizes)
const WIDTHS = [16, 32, 48, 64, 96, 128, 256, 384, 640, 750, 828, 1080, 1200, 1920, 2048, 3840];
const MIN_QUALITY = 40;
const MAX_QUALITY = 90;
const IMAGE_EXT = /\.(?:jpe?g|png|webp|gif|avif|svg)$/i;
const SEGMENT = /^[A-Za-z0-9._\-()؀-ۿ ]+$/;
const LONG_CACHE = "public, max-age=31536000, s-maxage=31536000, immutable";

function snapWidth(raw: string | null): number | null {
  if (!raw) return null;
  const w = Number(raw);
  if (!Number.isFinite(w) || w <= 0) return null;
  return WIDTHS.find((x) => x >= w) ?? WIDTHS[WIDTHS.length - 1];
}

function clampQuality(raw: string | null): number {
  const q = Number(raw);
  if (!Number.isFinite(q)) return 75;
  return Math.min(MAX_QUALITY, Math.max(MIN_QUALITY, Math.round(q)));
}

function notFound(status = 404) {
  return new Response(null, { status, headers: { "Cache-Control": "public, max-age=60" } });
}

// Cache API فقط روی Cloudflare Workers وجود دارد؛ در next start (Node) نادیده گرفته می‌شود.
function edgeCache(): Cache | null {
  try {
    const c = (globalThis as unknown as { caches?: CacheStorage & { default?: Cache } }).caches;
    return c?.default ?? null;
  } catch {
    return null;
  }
}

export async function GET(request: Request, { params }: { params: { path: string[] } }) {
  const base = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const segments = params.path ?? [];
  if (!base || segments.length < 2) return notFound();
  const decoded = segments.map((s) => {
    try {
      return decodeURIComponent(s);
    } catch {
      return "";
    }
  });
  if (decoded.some((s) => !s || s === "." || s === ".." || !SEGMENT.test(s))) return notFound();
  if (!IMAGE_EXT.test(decoded[decoded.length - 1])) return notFound();

  const url = new URL(request.url);
  const isSvg = /\.svg$/i.test(decoded[decoded.length - 1]);
  const width = isSvg ? null : snapWidth(url.searchParams.get("w"));
  const quality = clampQuality(url.searchParams.get("q"));
  const key = decoded.map(encodeURIComponent).join("/");

  // کلید کش: فقط پارامترهای مجاز و گردشده
  const cacheUrl = new URL(`${url.origin}/img/${key}`);
  if (width) {
    cacheUrl.searchParams.set("w", String(width));
    cacheUrl.searchParams.set("q", String(quality));
  }
  const cache = edgeCache();
  const cacheKey = new Request(cacheUrl.toString());
  if (cache) {
    const hit = await cache.match(cacheKey);
    if (hit) return hit;
  }

  const upstream = width
    ? `${base}/storage/v1/render/image/public/${key}?width=${width}&quality=${quality}&resize=contain`
    : `${base}/storage/v1/object/public/${key}`;

  let res: Response;
  try {
    res = await fetch(upstream, {
      // WebP ثابت برای همه؛ تا کلید کش به هدر Accept مرورگر وابسته نباشد (همه‌ی مرورگرهای امروزی WebP دارند)
      headers: width ? { Accept: "image/webp" } : {},
      // کش داده‌ی Next لازم نیست (فایل‌ها بزرگ‌اند و نباید سهمیه‌ی نوشتن KV را مصرف کنند)؛ Cache API همین route کافی است
      cache: "no-store",
      cf: { cacheEverything: true, cacheTtl: 31536000 },
    } as RequestInit);
  } catch {
    return notFound(502);
  }
  const type = res.headers.get("content-type") ?? "";
  if (!res.ok || !type.startsWith("image/")) return notFound(res.status === 404 || !res.ok ? 404 : 415);

  const out = new Response(res.body, {
    status: 200,
    headers: {
      "Content-Type": type,
      "Cache-Control": LONG_CACHE,
      "X-Content-Type-Options": "nosniff",
      "Content-Security-Policy": "default-src 'none'; style-src 'unsafe-inline'; sandbox",
    },
  });
  if (cache) {
    try {
      await cache.put(cacheKey, out.clone());
    } catch {
      // کش اختیاری است؛ خطای آن پاسخ را خراب نمی‌کند
    }
  }
  return out;
}
