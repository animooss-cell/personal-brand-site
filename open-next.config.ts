import { defineCloudflareConfig } from "@opennextjs/cloudflare";
import kvIncrementalCache from "@opennextjs/cloudflare/overrides/incremental-cache/kv-incremental-cache";
import { withRegionalCache } from "@opennextjs/cloudflare/overrides/incremental-cache/regional-cache";
import memoryQueue from "@opennextjs/cloudflare/overrides/queue/memory-queue";

// کش ISR روی Cloudflare. بدون این تنظیم، OpenNext کش «dummy» دارد و هر صفحه‌ی ISR در هر درخواست دوباره ساخته می‌شود.
// - incrementalCache: صفحه‌های ساخته‌شده در Workers KV (فضای NEXT_INC_CACHE_KV در wrangler.jsonc) ذخیره می‌شوند و
//   withRegionalCache یک نسخه را در Cache API همان دیتاسنتر نگه می‌دارد تا بیشتر درخواست‌ها حتی به KV هم نرسند.
//   (نسخه‌ی جایگزین R2 برای حسابی که R2 را فعال نکرده است؛ برای برگشت به R2 همین commit را revert کنید.)
//   سهمیه‌ی نوشتن KV در پلن رایگان محدود است: هر بازسازی یک صفحه یک نوشتن است (docs/perf/cache-images.md).
// - queue: بازسازی پس‌زمینه‌ی صفحه‌ی کهنه (stale-while-revalidate) با سرویس WORKER_SELF_REFERENCE.
// - enableCacheInterception: پاسخ صفحه‌ی کش‌شده پیش از اجرای کامل Next برگردانده می‌شود (TTFB کمتر).
// tagCache لازم نیست: صفحه‌های عمومی فقط revalidate زمانی دارند؛ تنها revalidatePath سایت
// (app/admin/contacts/actions.ts) صفحه‌های داینامیک ادمین را هدف می‌گیرد که اصلاً کش نمی‌شوند.
export default defineCloudflareConfig({
  incrementalCache: withRegionalCache(kvIncrementalCache, { mode: "long-lived" }),
  queue: memoryQueue,
  enableCacheInterception: true,
});
