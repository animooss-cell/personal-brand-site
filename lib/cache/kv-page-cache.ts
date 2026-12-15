// کش ISR روی Workers KV با دو تفاوت نسبت به kvIncrementalCache پیش‌فرض OpenNext
// (خواندن و حذف همان کد OpenNext است تا قالب کلیدها یکی بماند):
//
// ۱) نتیجه‌ی fetchها (Data Cache نکست) در KV نوشته نمی‌شود؛ فقط خود صفحه.
//    اندازه‌گیری محلی: با Data Cache هر بازسازی صفحه‌ی اصلی ۱ + ۶ نوشتن داشت (sitemap: ۱ + ۱۰)؛ بدون آن فقط ۱.
//    سهمیه‌ی نوشتن پلن رایگان KV کم است. Data Cache این‌جا سودی هم ندارد: مدت اعتبار fetchها همان revalidate
//    صفحه است و با هم کهنه می‌شوند؛ تازه نسخه‌ی کهنه‌ی fetch می‌توانست ویرایش ادمین را یک دور دیگر عقب بیندازد.
// ۲) هر نوشتن expirationTtl دارد (۳۰ روز)، تا کلیدهای buildهای قبلی (هر deploy یک BUILD_ID تازه) خودبه‌خود پاک
//    شوند و فضای KV بی‌نهایت بزرگ نشود. صفحه‌ای که بازدید شود زودتر از آن بازسازی و دوباره نوشته می‌شود.
//
// خطای KV (مثلاً تمام شدن سهمیه‌ی روزانه) صفحه را خراب نمی‌کند: نوشتن نادیده گرفته می‌شود و صفحه رندر و نمایش داده می‌شود.
import { getCloudflareContext } from "@opennextjs/cloudflare";
import kvIncrementalCache from "@opennextjs/cloudflare/overrides/incremental-cache/kv-incremental-cache";
import { computeCacheKey } from "@opennextjs/cloudflare/overrides/internal";
import type { IncrementalCache } from "@opennextjs/aws/types/overrides.js";

const BINDING_NAME = "NEXT_INC_CACHE_KV";
const PREFIX_ENV_NAME = "NEXT_INC_CACHE_KV_PREFIX";
const ENTRY_TTL_SECONDS = 60 * 60 * 24 * 30;

type KVLike = {
  put(key: string, value: string, options?: { expirationTtl?: number }): Promise<void>;
};

export const kvPageCache: IncrementalCache = {
  name: "kv-page-cache",

  async get(key, cacheType) {
    if (cacheType === "fetch") return null;
    return kvIncrementalCache.get(key, cacheType);
  },

  async set(key, value, cacheType) {
    if (cacheType === "fetch") return;
    const env = getCloudflareContext().env as unknown as Record<string, unknown>;
    const kv = env[BINDING_NAME] as KVLike | undefined;
    if (!kv) return;
    try {
      await kv.put(
        computeCacheKey(key, {
          prefix: env[PREFIX_ENV_NAME] as string | undefined,
          buildId: process.env.OPEN_NEXT_BUILD_ID,
          cacheType,
        }),
        JSON.stringify({ value, lastModified: Date.now() }),
        { expirationTtl: ENTRY_TTL_SECONDS }
      );
    } catch (e) {
      console.error("kv-page-cache: write failed (page is still served)", e);
    }
  },

  async delete(key) {
    return kvIncrementalCache.delete(key);
  },
};
