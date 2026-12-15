import { defineCloudflareConfig } from "@opennextjs/cloudflare";
import r2IncrementalCache from "@opennextjs/cloudflare/overrides/incremental-cache/r2-incremental-cache";
import { withRegionalCache } from "@opennextjs/cloudflare/overrides/incremental-cache/regional-cache";
import memoryQueue from "@opennextjs/cloudflare/overrides/queue/memory-queue";

// کش ISR روی Cloudflare. بدون این تنظیم، OpenNext کش «dummy» دارد و هر صفحه‌ی ISR در هر درخواست دوباره ساخته می‌شود.
// - incrementalCache: صفحه‌های ساخته‌شده در R2 (باکت NEXT_INC_CACHE_R2_BUCKET در wrangler.jsonc) ذخیره می‌شوند و
//   withRegionalCache یک نسخه را در Cache API همان دیتاسنتر نگه می‌دارد تا بیشتر درخواست‌ها حتی به R2 هم نرسند.
// - queue: بازسازی پس‌زمینه‌ی صفحه‌ی کهنه (stale-while-revalidate) با سرویس WORKER_SELF_REFERENCE.
// - enableCacheInterception: پاسخ صفحه‌ی کش‌شده پیش از اجرای کامل Next برگردانده می‌شود (TTFB کمتر).
// tagCache لازم نیست: صفحه‌های عمومی فقط revalidate زمانی دارند؛ تنها revalidatePath سایت
// (app/admin/contacts/actions.ts) صفحه‌های داینامیک ادمین را هدف می‌گیرد که اصلاً کش نمی‌شوند.
export default defineCloudflareConfig({
  incrementalCache: withRegionalCache(r2IncrementalCache, { mode: "long-lived" }),
  queue: memoryQueue,
  enableCacheInterception: true,
});
