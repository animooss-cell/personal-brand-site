import { defineCloudflareConfig } from "@opennextjs/cloudflare";
import { withRegionalCache } from "@opennextjs/cloudflare/overrides/incremental-cache/regional-cache";
import memoryQueue from "@opennextjs/cloudflare/overrides/queue/memory-queue";
import { kvPageCache } from "./lib/cache/kv-page-cache";

// کش ISR روی Cloudflare. بدون این تنظیم، OpenNext کش «dummy» دارد و هر صفحه‌ی ISR در هر درخواست دوباره ساخته می‌شود.
// - incrementalCache: صفحه‌ها در Workers KV (فضای NEXT_INC_CACHE_KV در wrangler.jsonc) ذخیره می‌شوند.
//   lib/cache/kv-page-cache.ts: فقط خود صفحه (نه نتیجه‌ی fetchها) و با expirationTtl؛ دلیلش همان‌جا آمده است.
// - withRegionalCache: یک نسخه در Cache API همان دیتاسنتر.
//   shouldLazilyUpdateOnCacheHit: false؛ پیش‌فرض (true) در هر برخورد با کش منطقه‌ای یک خواندن پس‌زمینه از KV
//   انجام می‌دهد. اندازه‌گیری محلی: ۱۸ خواندن KV برای هر بازدید صفحه‌ی اصلی (prefetch لینک‌ها) در برابر ۰.
//   این همگام‌سازی فقط برای revalidate دستی (revalidatePath/Tag) لازم است که صفحه‌های عمومی ندارند.
//   نسخه‌ی هر دیتاسنتر حداکثر به اندازه‌ی revalidate همان صفحه نگه داشته می‌شود.
// - queue: بازسازی پس‌زمینه‌ی صفحه‌ی کهنه (stale-while-revalidate) با سرویس WORKER_SELF_REFERENCE.
// - enableCacheInterception: پاسخ صفحه‌ی کش‌شده پیش از اجرای کامل Next برگردانده می‌شود (اثرش روی TTFB واقعی اندازه‌گیری نشده).
// tagCache لازم نیست: صفحه‌های عمومی فقط revalidate زمانی دارند؛ تنها revalidatePath سایت
// (app/admin/contacts/actions.ts) صفحه‌های داینامیک ادمین را هدف می‌گیرد که اصلاً کش نمی‌شوند.
export default defineCloudflareConfig({
  incrementalCache: withRegionalCache(kvPageCache, {
    mode: "long-lived",
    shouldLazilyUpdateOnCacheHit: false,
  }),
  queue: memoryQueue,
  enableCacheInterception: true,
});
