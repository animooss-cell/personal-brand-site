import { defineCloudflareConfig } from "@opennextjs/cloudflare";
import { withRegionalCache } from "@opennextjs/cloudflare/overrides/incremental-cache/regional-cache";
import memoryQueue from "@opennextjs/cloudflare/overrides/queue/memory-queue";
import d1NextTagCache from "@opennextjs/cloudflare/overrides/tag-cache/d1-next-tag-cache";
import { purgeCache } from "@opennextjs/cloudflare/overrides/cache-purge/index";
import { kvPageCache } from "./lib/cache/kv-page-cache";
import type { IncrementalCache } from "@opennextjs/aws/types/overrides.js";

// کش ISR روی Cloudflare. بدون این تنظیم، OpenNext کش «dummy» دارد و هر صفحه‌ی ISR در هر درخواست دوباره ساخته می‌شود.
// - incrementalCache: صفحه‌ها در Workers KV (فضای NEXT_INC_CACHE_KV در wrangler.jsonc) ذخیره می‌شوند.
//   lib/cache/kv-page-cache.ts: فقط خود صفحه (نه نتیجه‌ی fetchها) و با expirationTtl؛ دلیلش همان‌جا آمده است.
// - withRegionalCache: یک نسخه در Cache API همان دیتاسنتر.
//   shouldLazilyUpdateOnCacheHit: false؛ پیش‌فرض (true) در هر برخورد با کش منطقه‌ای یک خواندن پس‌زمینه از KV
//   انجام می‌دهد. اندازه‌گیری محلی: ۱۸ خواندن KV برای هر بازدید صفحه‌ی اصلی (prefetch لینک‌ها) در برابر ۰.
//   با تنظیم purge پایین، همگام‌سازی کش منطقه‌ای به‌جای این خواندن‌های پس‌زمینه با purge مستقیم انجام می‌شود،
//   پس این مقدار false می‌ماند (رجوع کنید به بخش «On-Demand Revalidation» در docs/perf/cache-images.md).
// - queue: بازسازی پس‌زمینه‌ی صفحه‌ی کهنه (stale-while-revalidate) با سرویس WORKER_SELF_REFERENCE.
// - enableCacheInterception: پاسخ صفحه‌ی کش‌شده پیش از اجرای کامل Next برگردانده می‌شود (اثرش روی TTFB واقعی اندازه‌گیری نشده).
// - tagCache (d1NextTagCache): برای revalidate فوری (revalidatePath/Tag که app/admin/blog/actions.ts و
//   app/admin/contacts/actions.ts صدا می‌زنند) لازم است؛ بدون آن این فراخوانی‌ها روی کش واقعی اثری ندارند
//   (پیش‌فرض بدون تنظیم، تگ‌کش «dummy» است). نیاز به دیتابیس D1 با binding به اسم NEXT_TAG_CACHE_D1 و
//   جدول revalidations در wrangler.jsonc دارد (رجوع کنید به بخش «On-Demand Revalidation» در docs/perf/cache-images.md).
// - cachePurge: چون کش منطقه‌ای (بالا) روی هر برخورد موفق به‌جای خواندن از KV/D1 مستقیم از Cache API جواب
//   می‌دهد، بدون purge نسخه‌ی هر دیتاسنتر تا پایان TTL خودش (برابر revalidate همان صفحه) کهنه می‌ماند. purgeCache
//   با یک درخواست به Cloudflare API نسخه‌ی کش‌شده‌ی همه‌ی دیتاسنترها را برای تگ‌های revalidate‌شده پاک می‌کند.
//   نیاز به دو secret دارد: CACHE_PURGE_API_TOKEN و CACHE_PURGE_ZONE_ID (رجوع کنید به docs/perf/cache-images.md).
//   بدون این دو secret، purge فقط خطا لاگ می‌کند و هیچ درخواستی قطع نمی‌شود.
const regionalPageCache = withRegionalCache(kvPageCache, {
  mode: "long-lived",
  shouldLazilyUpdateOnCacheHit: false,
  // با purge فعال، پیش‌فرض بررسی تگ‌ها را روی کش منطقه‌ای رد می‌کند؛ روی سایت زنده صفحه‌ی قدیمی پاک
  // نمی‌شد، پس هر برخورد با D1 مقایسه می‌شود (یک خواندن D1).
  bypassTagCacheOnCacheHit: false,
});

// نتیجه‌ی fetchها نباید به کش منطقه‌ای برسد: withRegionalCache آن را در Cache API نگه می‌دارد
// (حتی وقتی kvPageCache ذخیره‌اش نمی‌کند) و بازسازی بعد از ویرایش ادمین داده‌ی قدیمی را دوباره می‌خواند.
const pageOnlyCache: IncrementalCache = {
  name: regionalPageCache.name,
  get: async (key, cacheType) => (cacheType === "fetch" ? null : regionalPageCache.get(key, cacheType)),
  set: async (key, value, cacheType) => {
    if (cacheType !== "fetch") await regionalPageCache.set(key, value, cacheType);
  },
  delete: (key) => regionalPageCache.delete(key),
};

export default defineCloudflareConfig({
  incrementalCache: pageOnlyCache,
  queue: memoryQueue,
  enableCacheInterception: true,
  tagCache: d1NextTagCache,
  cachePurge: purgeCache({ type: "direct" }),
});
