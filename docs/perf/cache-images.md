# کش صفحه‌های عمومی و سرو تصویرها از aiabed.ir

شاخه: `perf/cache-images` (PR #79)

## چه چیزی عوض شد

- **صفحه‌های عمومی ISR شدند.**
  - داده‌ی عمومی با کلاینت بدون کوکی (`lib/supabase/static.ts`) خوانده می‌شود.
  - صفحه‌های `[slug]` هم `generateStaticParams` خالی دارند.
  - مقدار `revalidate` برای هر نوع مسیر جداست (پایین).
- **کش ISR روی Cloudflare Workers KV** (`open-next.config.ts`، `lib/cache/kv-page-cache.ts`، `wrangler.jsonc`).
  - بدون آن، OpenNext کش «dummy» دارد و ISR عملاً کار نمی‌کند.
  - R2 استفاده نمی‌شود، چون در این حساب کارت بانکی می‌خواهد.
- **تصویرهای Supabase از `/img/<bucket>/<path>?w=&q=` سرو می‌شوند** (`app/img/[...path]/route.ts`).
  - مرورگر دیگر مستقیم به supabase.co وصل نمی‌شود: نه برای hero، نه کارت‌ها، نه تصویرهای داخل محتوا، نه og:image.
- **فرم‌ها supabase-js را فقط هنگام ارسال بارگذاری می‌کنند** (`lib/supabase/lazy-client.ts`).

## فضای KV

- **فضا:** `personal-brand-site-cache`
- **شناسه:** `c0b9d6ead5684165b80abd641eb3667e`. این شناسه‌ی منبع است، نه رمز.
- **binding:** `NEXT_INC_CACHE_KV`. هم محیط اصلی و هم `env.preview` در `wrangler.jsonc` به همین فضا وصل‌اند.

**چرا پیش‌نمایش فضای جدا ندارد:**

- کلیدها این شکل را دارند: `incremental-cache/<BUILD_ID>/<hash>.cache`. هر build شناسه‌ی خودش را دارد، پس پیش‌نمایش و سایت زنده هیچ‌وقت کلید هم را نمی‌خوانند یا رونویسی نمی‌کنند.
- همه‌ی نوشتن‌ها `expirationTtl` سی‌روزه دارند و کلیدهای پیش‌نمایش خودبه‌خود پاک می‌شوند.
- فضای جدا سهمیه‌ی روزانه را زیاد نمی‌کرد. طبق دانسته‌ی من، سهمیه مال کل حساب است، نه هر فضا (تأییدنشده).

## deploy اصلی در Workers Builds (`npm run deploy`)

`npm run deploy` این دستور را اجرا می‌کند:

```bash
opennextjs-cloudflare build --dangerouslyUseUnsupportedNextVersion && wrangler deploy
```

**بررسی‌شده (محلی):**

- `wrangler deploy --dry-run` این bindingها را نشان می‌دهد:
  - `NEXT_INC_CACHE_KV (c0b9d6ead5684165b80abd641eb3667e)`
  - `WORKER_SELF_REFERENCE (personal-brand-site)`
  - `ASSETS`
- **فلگ لازم است:** بدون `--dangerouslyUseUnsupportedNextVersion`، build با خطای «Next.js version 14.2.35 is not supported» متوقف می‌شود. `npm run deploy` این فلگ را دارد.
- **populateCache:** deploy هیچ نوشتنی در KV انجام نمی‌دهد. کش ما نام خودش را دارد (`kv-page-cache`)، پس OpenNext آن را «does not need populating» می‌داند و پر نمی‌کند. صفحه‌ها در اولین بازدید بعد از deploy ساخته و نوشته می‌شوند (در بودجه‌ی پایین حساب شده).

**کار دستی دیگر:** در پیکربندی چیزی لازم نیست؛ فضا ساخته شده و شناسه در `wrangler.jsonc` است.

**تأییدنشده:**

- اینکه توکن خودکار Workers Builds اجازه‌ی وصل کردن KV را دارد. اگر deploy با خطای دسترسی به KV شکست خورد، در Workers Builds → Settings → API token، دسترسی «Workers KV Storage: Edit» را اضافه کنید (مسیر دقیق منو تأییدنشده).
- اجرای واقعی deploy؛ این را اجرا نکرده‌ام.

## revalidate هر نوع مسیر و بودجه‌ی KV

سقف پلن رایگان: ۱٬۰۰۰ نوشتن و ۱۰۰٬۰۰۰ خواندن در روز. بعد از رسیدن به سقف، عملیات خطا می‌دهد.

### اندازه‌گیری محلی (wrangler dev، Supabase شبیه‌سازی‌شده)

| | پیش‌فرض OpenNext (kvIncrementalCache + regional cache) | تنظیم فعلی |
|---|---|---|
| نوشتن به‌ازای ساخت یا بازسازی صفحه‌ی اصلی | ۷ (۱ صفحه + ۶ نتیجه‌ی fetch) | **۱** |
| نوشتن برای `/sitemap.xml` | ۱۱ (۱ + ۱۰) | **۱** |
| نوشتن برای یک مقاله | ۴ (۱ + ۳) | **۱** |
| خواندن KV در ۱۰ درخواست به صفحه‌ی کش‌شده | ۱۰ | **۰** |
| خواندن KV در هر بازدید صفحه‌ی اصلی در مرورگر (۱۸ درخواست prefetch) | ۱۸ | **۰** |
| بازسازی بعد از انقضا (تست با revalidate=60) | — | درخواست اول STALE، فقط **۱** نوشتن، درخواست بعدی HIT |
| انقضای کلیدها | ندارد (کلیدهای buildهای قبلی برای همیشه می‌مانند) | ۳۰ روز |

**دو تغییر این نتیجه را داده‌اند:**

1. **`lib/cache/kv-page-cache.ts`:** نتیجه‌ی fetchها (Data Cache نکست) در KV نوشته نمی‌شود و هر نوشتن `expirationTtl` دارد.
2. **`shouldLazilyUpdateOnCacheHit: false` در regional cache.** با تنظیم پیش‌فرض، هر برخورد با Cache API یک خواندن پس‌زمینه از KV داشت، پس regional cache خواندن‌ها را کم نمی‌کرد. حالا کم می‌کند.
   - نسخه‌ی هر دیتاسنتر دقیقاً به اندازه‌ی `revalidate` همان صفحه نگه داشته می‌شود (مقدار `revalidate` داخل خود ورودی کش است).

### revalidate انتخاب‌شده

| گروه | مسیرها | revalidate |
|---|---|---|
| A: کم‌تغییر | `/about`، `/services`، سه صفحه‌ی خدمات، `/services/corporate-ai-training`، `/services/ai-training-ahvaz`، hub بسته، `/services/courses`، `/services/courses/[slug]`، `/contact`، `/case-studies/[slug]`، `/downloads/[slug]`، `/llms-full.txt`، `/sitemap.xml` | ۱۲ ساعت (43200) |
| B: فهرست‌ها | `/`، `/blog`، `/blog/page/[page]`، `/blog/category/[category]` (+ صفحه‌بندی)، `/news`، `/news/page/[page]` | ۴ ساعت (14400) |
| C: مقاله و خبر | `/blog/[slug]`، `/news/[slug]` | ۸ ساعت (28800) |

کش نمی‌شوند یا ISR ندارند:

- `/downloads`: پویا، چون فیلتر را از searchParams می‌خواند.
- `/md-source`
- `/img`: Cache API، نه KV.
- `/case-studies`، `/llms.txt`، `/robots.txt`: کاملاً ایستا.
- ادمین.

### برآورد بدترین حالت نوشتن (برآورد، نه اندازه‌گیری)

**فرمول:**

```
نوشتن روزانه ≈ Σ تعداد صفحه × (86400 ÷ revalidate) × تعداد دیتاسنترهای سازنده
               + (تعداد صفحه‌های بازدیدشده × تعداد deploy در روز)
```

**مفروضات:**

- **تعداد محتوای سایت زنده:** نامعلوم است، چون دیتابیس از محیط من در دسترس نبود. این‌ها فرض‌اند:
  - ۲۰ دوره؛
  - ۴۰ مقاله؛
  - ۲۰ خبر؛
  - ۱۰ دانلود؛
  - ۷ دسته‌ی وبلاگ؛
  - ۱۲ مطلب در هر صفحه‌ی فهرست (`BLOG_PAGE_SIZE`).
- **بدترین حالت:** هر صفحه دست‌کم یک بار در هر بازه‌ی revalidate بازدید می‌شود (مثلاً ربات‌ها).
- **هر بازسازی ۱ نوشتن است** (اندازه‌گیری‌شده).
- **دیتاسنترها:** حالت پایه ۱ دیتاسنتر. اگر کاربران ایران و ربات‌ها از دو دیتاسنتر بیایند، هر دیتاسنتر ممکن است جدا بازسازی کند و عدد دو برابر می‌شود.

| گروه | تعداد صفحه (فرض) | بازسازی در روز برای هر صفحه | نوشتن در روز (۱ دیتاسنتر) | (۲ دیتاسنتر) |
|---|---|---|---|---|
| A: ۱۲ مسیر ثابت + ۲۰ دوره + ۱۰ دانلود + ۳ نمونه‌کار | ۴۵ | ۲ | ۹۰ | ۱۸۰ |
| B: ۳ فهرست + ۳ صفحه‌ی وبلاگ + ۷ دسته + ۳ صفحه‌ی دسته + ۱ صفحه‌ی خبر | ۱۷ | ۶ | ۱۰۲ | ۲۰۴ |
| C: ۴۰ مقاله + ۲۰ خبر | ۶۰ | ۳ | ۱۸۰ | ۳۶۰ |
| **جمع روز عادی** | **۱۲۲** | | **۳۷۲** | **۷۴۴** |
| روزی که یک deploy دارد (هر صفحه ≤ ۱ نوشتن بیشتر) | | | ≤ ۴۹۴ | ≤ ۸۶۶ |

**خواندن (برآورد):**

- هر ساخت یا بازسازی در یک دیتاسنتر حدود ۲ خواندن KV دارد (اندازه‌گیری‌شده). درخواست‌های بعدی از Cache API جواب می‌گیرند.
- بدترین حالت حدود ۷۴۴ خواندن در روز با ۱ دیتاسنتر و حدود ۱٬۵۰۰ با ۲ دیتاسنتر است، به‌علاوه‌ی هر بار که Cloudflare نسخه‌ای را زودتر از Cache API بیرون کند (تأییدنشده).
- این خیلی کمتر از ۱۰۰٬۰۰۰ است.
- برای مقایسه: با تنظیم پیش‌فرض، فقط ۱٬۰۰۰ بازدید صفحه‌ی اصلی حدود ۱۸٬۰۰۰ خواندن می‌شد.

**اگر تعداد واقعی محتوا خیلی بیشتر است:** عددهای جدول را با همان فرمول دوباره حساب کنید. بعد از deploy، Writes و Reads را در داشبورد ببینید: Storage & Databases → KV → personal-brand-site-cache → Metrics (مسیر دقیق منو تأییدنشده).

**فضای ذخیره (برآورد):** میانگین هر ورودی در تست محلی حدود ۱۶۰KB بود (HTML + RSC). برای ۱۲۲ صفحه، حدود ۲۰MB برای هر build می‌شود. با انقضای ۳۰ روزه، فقط buildهای ۳۰ روز اخیر می‌مانند.

### تأخیر دیده شدن ویرایش ادمین (برآورد بر پایه‌ی revalidate)

رفتار ISR این است: اولین بازدید بعد از انقضا هنوز نسخه‌ی قبلی را می‌بیند و بازسازی را شروع می‌کند. از بازدید بعدی، نسخه‌ی تازه دیده می‌شود. هر دیتاسنتر جدا این مسیر را طی می‌کند.

| تغییر در پنل ادمین | کجا | حداکثر تأخیر |
|---|---|---|
| مقاله یا خبر جدید | صفحه‌ی خود مطلب | فوری (اولین بازدید آن را می‌سازد) |
| | فهرست‌ها: `/`، `/blog`، `/news`، دسته‌ها | تا ۴ ساعت |
| | `/sitemap.xml` | تا ۱۲ ساعت |
| ویرایش متن مقاله یا خبر | صفحه‌ی مطلب | تا ۸ ساعت |
| دوره‌ی جدید | صفحه‌ی خود دوره | فوری |
| | `/services/courses`، hub، صفحه‌ی اهواز | تا ۱۲ ساعت |
| | بخش دوره‌های صفحه‌ی اصلی | تا ۴ ساعت |
| ویرایش دوره | صفحه‌ی دوره | تا ۱۲ ساعت |
| تنظیمات hero یا صفحه‌ی اصلی | `/` | تا ۴ ساعت |
| درباره من، خدمات | صفحه‌ی مربوط | تا ۱۲ ساعت |
| دانلود جدید | `/downloads` | فوری (صفحه پویا است) |
| ویرایش دانلود | `/downloads/[slug]` | تا ۱۲ ساعت |

**ریسک:** خطای محتوایی (مثلاً قیمت یا متن اشتباه) تا همین مدت روی سایت می‌ماند، مگر با یکی از راه‌های زیر زودتر تازه شود.

**راه‌های زودتر دیده شدن** (فقط توضیح؛ پیاده‌سازی نشده):

1. **deploy دوباره (بدون کد):** دکمه‌ی retry یا deploy دوباره‌ی آخرین build در Workers Builds، یا یک push به main.
   - BUILD_ID عوض می‌شود و همه‌ی صفحه‌ها در اولین بازدید از نو ساخته می‌شوند.
   - هزینه: حداکثر به تعداد صفحه‌های بازدیدشده نوشتن (≤ حدود ۱۲۲).
   - نام دقیق دکمه در داشبورد تأییدنشده است.
2. **revalidate کوتاه‌تر برای یک گروه:** هزینه با فرمول بالا حساب می‌شود. مثلاً گروه C با ۲ ساعت، ۶۰ × ۱۲ = ۷۲۰ نوشتن در روز می‌شود و از بودجه بیرون می‌زند.
3. **تازه‌سازی همان صفحه از پنل ادمین (revalidatePath بعد از ذخیره).**
   - قسمت اول (مسیر سرور احرازهویت‌شده که بعد از ذخیره/حذف پست revalidatePath صدا می‌زند) در PR #82 اضافه شد: `app/admin/blog/actions.ts`.
   - قسمت دوم (tag cache واقعی + پاک کردن کش منطقه‌ای) در «On-Demand Revalidation» پایین همین فایل آمده.

## On-Demand Revalidation: D1 Tag Cache و Cache Purge

شاخه: `feat/d1-tag-cache-on-demand-revalidation`

### چرا این لازم بود

تا پیش از این PR، `open-next.config.ts` هیچ `tagCache`ای تنظیم نکرده بود، چون تنها فراخوان `revalidatePath` (در `app/admin/contacts/actions.ts`) فقط صفحه‌های داینامیک ادمین را هدف می‌گرفت که اصلاً کش نمی‌شوند. وقتی PR #82، `revalidatePath` را برای صفحه‌های عمومی ISR شده (`/blog`، `/blog/[slug]`، دسته‌ها، `/sitemap.xml`) هم اضافه کرد، این فراخوانی‌ها عملاً بی‌اثر بودند: پیش‌فرض پکیج `@opennextjs/cloudflare` بدون `tagCache` مقدار `"dummy"` است که هیچ وضعیت revalidate‌شده‌ای را ثبت نمی‌کند.

### چه چیزی عوض شد

- **Tag Cache:** `d1NextTagCache` (`@opennextjs/cloudflare/overrides/tag-cache/d1-next-tag-cache`) در `open-next.config.ts`. وضعیت revalidate هر تگ (مسیر) را در یک دیتابیس D1 ثبت می‌کند.
  - این دقیقاً همان گزینه‌ای است که مستندات رسمی OpenNext برای «سایت کم‌ترافیک» توصیه می‌کند (جایگزین با ترافیک بالا: `doShardedTagCache` روی Durable Objects).
- **Cache Purge:** `purgeCache({ type: "direct" })` در `open-next.config.ts`. وقتی `revalidatePath`/`revalidateTag` صدا زده شود، علاوه بر ثبت در D1، یک درخواست به Cloudflare API نسخه‌ی کش‌شده‌ی **همه‌ی دیتاسنترها** را برای همان تگ‌ها پاک می‌کند.
  - **چرا لازم است:** کش منطقه‌ای (`withRegionalCache`) با `shouldLazilyUpdateOnCacheHit: false` روی هر برخورد موفق مستقیم از Cache API همان دیتاسنتر جواب می‌دهد، بدون اینکه D1/KV را چک کند (همین باعث صفر شدن خواندن‌های KV در تست محلی PR #79 شده بود). بدون purge، آن نسخه‌ی محلی تا پایان TTL خودش (برابر `revalidate` همان صفحه، یعنی تا ۱۲ ساعت) کهنه می‌ماند — یعنی ذخیره‌ی ادمین هنوز فوری دیده نمی‌شد، فقط خود KV درست می‌شد.
  - از زمان نگارش این سند، Cloudflare پاک‌کردن کش با تگ (Purge by Tag) را برای همه‌ی پلن‌ها (نه فقط Enterprise) باز کرده؛ تأییدنشده برای حساب شما مشخصاً — اگر درخواست purge با خطای دسترسی برگشت، یعنی پلن فعلی این قابلیت را ندارد (رجوع کنید به «محدودیت‌ها» پایین).
  - اگر credential پایین تنظیم نشود، purge فقط خطا لاگ می‌کند (`missing-credentials`)؛ ذخیره‌ی پست یا کش ISR معمولی خراب نمی‌شود.
- **`shouldLazilyUpdateOnCacheHit` و `enableCacheInterception` بدون تغییر ماندند** (مقدار فعلی، `false` و `true`، با مستندات فعلی OpenNext برای این ترکیب هم‌خوان است؛ جزئیات در کامنت بالای `open-next.config.ts`).

### مراحل راه‌اندازی (باید شما اجرا کنید؛ به حساب Cloudflare و `wrangler login` نیاز دارد)

**مهم — ترتیب لازم:** `wrangler.jsonc` فعلاً `database_id` را با مقدار جای‌نگه‌دار `<DATABASE_ID>` دارد که یک شناسه‌ی واقعی نیست. اگر با همین مقدار merge/deploy شود، خود deploy (نه سایت زنده) شکست می‌خورد، چون Cloudflare API دیتابیسی با این شناسه پیدا نمی‌کند؛ نسخه‌ی جدید جایگزین نسخه‌ی زنده نمی‌شود (deploy ناموفق چیزی را روی سایت زنده عوض نمی‌کند)، ولی pipeline تا رفع این مشکل برای هر push بعدی هم قرمز می‌ماند. پس **مرحله‌ی ۱ و ۲ را حتماً قبل از merge این PR انجام دهید** (یا بعد از merge ولی قبل از اینکه push بعدی باعث deploy شود) — یا خودتان `<DATABASE_ID>` را در `wrangler.jsonc` با شناسه‌ی واقعی جایگزین کنید، یا شناسه را همین‌جا بفرستید تا در همین PR جایگزین کنم. مرحله‌ی ۳ تا ۵ (secretهای Cache Purge) را می‌توانید قبل یا بعد از merge، هر وقت خواستید انجام دهید — نبودشان باعث شکست deploy نمی‌شود، فقط purge تا آن موقع فقط لاگ می‌کند.

۱. **ساخت دیتابیس D1:**
   ```bash
   npx wrangler d1 create personal-brand-site-tag-cache
   ```
   خروجی یک `database_id` می‌دهد؛ آن را جای `<DATABASE_ID>` در هر دو جای `wrangler.jsonc` (محیط اصلی و `env.preview`) بگذارید.

۲. **ساخت جدول `revalidations`** (دقیقاً همان اسکیمایی که خود ابزار `opennextjs-cloudflare` موقع populate می‌سازد):
   ```bash
   npx wrangler d1 execute personal-brand-site-tag-cache --remote --command "CREATE TABLE IF NOT EXISTS revalidations (tag TEXT NOT NULL, revalidatedAt INTEGER NOT NULL, stale INTEGER, expire INTEGER default NULL, UNIQUE(tag) ON CONFLICT REPLACE);"
   ```
   یک‌بار کافی است (idempotent). چون `npm run deploy` از `wrangler deploy` مستقیم استفاده می‌کند (نه از دستور `opennextjs-cloudflare deploy`)، این جدول خودکار در هر deploy ساخته نمی‌شود — پس این دستور را همین حالا دستی اجرا کنید.

۳. **ساخت API Token برای Cache Purge:** در داشبورد Cloudflare → My Profile → API Tokens → Create Token → از قالب «Create Custom Token»، دسترسی `Zone → Cache Purge → Purge` را روی zone مربوط به `aiabed.ir` بدهید.

۴. **پیدا کردن Zone ID:** داشبورد Cloudflare → `aiabed.ir` → Overview → ستون سمت راست، «Zone ID».

۵. **ثبت دو secret** (محیط اصلی؛ برای `env.preview` هم در صورت نیاز با `--env preview` تکرار کنید — اگر نزنید، purge روی پیش‌نمایش فقط خطا لاگ می‌کند و بی‌خطر نادیده گرفته می‌شود):
   ```bash
   npx wrangler secret put CACHE_PURGE_API_TOKEN
   npx wrangler secret put CACHE_PURGE_ZONE_ID
   ```

۶. **deploy عادی** (`npm run deploy` یا push به main؛ چیزی در اسکریپت deploy عوض نشده).

### مصرف D1 و تأثیر روی بودجه‌ی KV

- **بدون تغییر در مصرف KV/ISR معمولی:** D1 tag cache و cache purge فقط وقتی صدا زده می‌شوند که کد صریحاً `revalidatePath`/`revalidateTag` بزند (یعنی ذخیره/انتشار/ویرایش/حذف پست در پنل ادمین، یا حذف پیام تماس). بازسازی زمانی معمولی ISR (stale-while-revalidate) هرگز این مسیر را صدا نمی‌زند — این را از کد خود `@opennextjs/aws` تأیید کردم: نوشتن تگ‌ها (`updateTagsOnSet`) برای تگ‌کش‌های «nextMode» مثل D1 از ابتدا رد می‌شود و فقط فراخوانی صریح `revalidateTag`/`revalidatePath` مسیر نوشتن را فعال می‌کند.
- **یعنی حجم مصرف به فعالیت ادمین بسته است، نه به بازدید سایت:** هر ذخیره/حذف پست یک دسته (batch) نوشتن در D1 (حدود ۱۵ تا ۲۰ ردیف برای تگ‌های آن پست) + یک درخواست purge (با همان تگ‌ها، زیر سقف ۱۰۰ تگ در هر درخواست) ایجاد می‌کند.
- **سقف پلن رایگان D1:** ۵ میلیون خواندن و ۱۰۰ هزار نوشتن در روز.
- **سقف نرخ Cache Purge (پلن رایگان):** حدود ۵ درخواست در دقیقه. اگر چند پست را خیلی سریع پشت‌سرهم ذخیره کنید (در عرض چند ثانیه)، ممکن است یکی از درخواست‌های purge با خطای rate-limit رد شود (فقط لاگ می‌شود، ذخیره‌ی پست خراب نمی‌شود)؛ آن صفحه‌ی خاص تا پایان TTL کش منطقه‌ای کهنه می‌ماند.
- **تصحیح — خواندن D1 فقط به فعالیت ادمین بسته نیست:** کد `@opennextjs/aws` (`adapters/cache.js`) نشان می‌دهد که هر بار کش منطقه‌ای miss بخورد و یک ورودی از KV خوانده شود، همان مسیر داخلی (`getIncrementalCache`) تگ‌کش (D1) را هم چک می‌کند (`hasBeenRevalidated`/`isStale`) — این مستقل از ذخیره‌ی ادمین است و با همان نرخی اتفاق می‌افتد که جدول «برآورد بدترین حالت نوشتن» بالا برای بازسازی/نوشتن KV حساب کرده (یعنی با بازدید سایت، نه فقط فعالیت ادمین). پس خواندن D1 تقریباً هم‌مرتبه‌ی همان عدد (حداکثر چندصد در روز، نه میلیون‌ها) است — باز هم خیلی دور از سقف ۵ میلیونی. آنچه واقعاً فقط به فعالیت ادمین بسته است، **نوشتن** D1 و **درخواست‌های purge** هستند (چون `writeTags` فقط از `revalidateTag`/`revalidatePath` صدا زده می‌شود، نه از بازسازی زمانی معمولی ISR — این بخش بدون تغییر درست است).
- **خواندن KV/regional cache روی برخورد (hit):** چون `shouldLazilyUpdateOnCacheHit` همچنان `false` است، یک برخورد موفق با کش منطقه‌ای (اکثر بازدیدها، چون TTL همان `revalidate` صفحه است) هیچ خواندن اضافه‌ای از D1/KV ایجاد نمی‌کند — فقط miss (بعد از انقضای TTL همان دیتاسنتر) این خواندن را دارد.

### محدودیت‌ها و چیزهای تأییدنشده

- **اگر پلن Cloudflare شما Purge by Tag را پشتیبانی نکند:** درخواست purge با خطا برمی‌گردد (فقط لاگ می‌شود). آن وقت فقط D1 درست کار می‌کند؛ یعنی بازدیدکننده‌ای که به دیتاسنتری با نسخه‌ی قدیمیِ هنوز-در-TTL می‌رسد همچنان تا پایان TTL (حداکثر ۱۲ ساعت) نسخه‌ی قدیمی را می‌بیند، ولی بازدیدکننده‌ای که به دیتاسنتر بدون کش محلی (یا بعد از انقضای TTL) می‌رسد بلافاصله نسخه‌ی تازه را می‌بیند. این را روی حساب واقعی تأیید نکرده‌ام.
- **اگر binding `NEXT_TAG_CACHE_D1` یا جدول `revalidations` وجود نداشته باشد:** `d1NextTagCache` این حالت را داخلی مدیریت می‌کند (`isDisabled`) و فقط لاگ می‌کند؛ کرش یا ۵۰۰ نمی‌دهد. کش ISR معمولی (زمانی) هم تحت تأثیر قرار نمی‌گیرد، چون این دو مستقل‌اند.
- **اجرای واقعی دستورهای بالا و تست end-to-end روی پیش‌نمایش/سایت زنده:** انجام نشده (نیاز به `wrangler login` با حساب شما دارد).

**چه چیزی لوکال (بدون داده‌ی زنده و بدون `wrangler login`) تست شد:** خودِ مکانیزم D1NextModeTagCache (همان کلاسی که `d1NextTagCache` را می‌سازد) با یک worker کوچک و مجزا و یک دیتابیس D1 لوکال (`wrangler dev --local` + `wrangler d1 execute --local`، بدون نیاز به حساب Cloudflare). نتیجه:
1. قبل از هر `writeTags`: `isStale`/`hasBeenRevalidated` درست `false` برمی‌گردانند (جدول خالی).
2. بعد از `writeTags([{ tag, expire: Date.now() }])`: `hasBeenRevalidated` برای همان تگ `true` می‌شود و `getLastRevalidated` همان timestamp را برمی‌گرداند.

این یعنی اسکیمای جدول و کد نوشتن/خواندن تگ دقیقاً همان‌طور کار می‌کند که کد `@opennextjs/aws` (بالا) برای تصمیم «این صفحه را دوباره بساز» انتظار دارد. **چیزی که این تست نشان نمی‌دهد:** کل مسیر پنل ادمین → Supabase → `revalidatePath` → این مکانیزم (چون پنل ادمین و رندر صفحه‌ها به Supabase واقعی نیاز دارند که اینجا در دسترس نیست)، و cache purge واقعی (چون به zone واقعی Cloudflare نیاز دارد). آن دو بخش فقط با `wrangler login` و حساب واقعی شما قابل تست‌اند.

## تست روی نسخه‌ی پیش‌نمایش (بدون اثر روی سایت زنده)

محیط `preview` در `wrangler.jsonc`:

- worker جدا به نام `personal-brand-site-preview`؛
- فقط نشانی `*.workers.dev`، بدون دامنه‌ی aiabed.ir؛
- همان فضای KV (بالا را ببینید)؛
- `WORKER_SELF_REFERENCE` روی خود همین worker.

### راه ۱ (پیشنهادی): از رایانه‌ی خودتان

این راه به `wrangler login` روی رایانه‌ی شما نیاز دارد. من آن را اجرا نکرده‌ام.

در پوشه‌ی پروژه، با `.env.local` موجود. متغیرهای `NEXT_PUBLIC_SUPABASE_*` هنگام build از همین فایل خوانده و داخل کد گذاشته می‌شوند:

```bash
git fetch origin && git checkout perf/cache-images && git pull
npm ci
npx wrangler login        # فقط بار اول؛ مرورگر باز می‌شود و وارد حساب Cloudflare می‌شوید
npx wrangler whoami       # بررسی اینکه حساب درست است
npx opennextjs-cloudflare build --dangerouslyUseUnsupportedNextVersion
npx wrangler deploy --env preview
```

- **نشانی:** خروجی آخر نشانی پیش‌نمایش را چاپ می‌کند: `https://personal-brand-site-preview.<subdomain>.workers.dev`.
- **بعد:**
  ```bash
  node scripts/check-perf-deploy.mjs https://personal-brand-site-preview.<subdomain>.workers.dev
  ```
  و فهرست `docs/perf/post-deploy-checklist.md` را روی همین نشانی انجام دهید.
- **پاک کردن بعد از تست:**
  ```bash
  npx wrangler delete --env preview   # نامی که wrangler برای تأیید نشان می‌دهد باید personal-brand-site-preview باشد
  ```
- **هشدارها:**
  - پیش‌نمایش به **همان دیتابیس واقعی** وصل است. فرم‌های تست در جدول واقعی ثبت می‌شوند.
  - صفحه‌هایی که در پیش‌نمایش باز می‌کنید از همان سهمیه‌ی روزانه‌ی نوشتن KV مصرف می‌کنند. اجرای کامل چک‌لیست حدود ۴۰ صفحه است، یعنی حدود ۴۰ نوشتن.
  - نشانی workers.dev را جایی منتشر نکنید.
- **تأییدنشده:**
  - اینکه اولین deploy یک worker تازه با service binding به خودش بدون خطا انجام شود. اگر wrangler خطای «service not found» برای `personal-brand-site-preview` داد، بلوک `services` را در `env.preview` موقتاً حذف کنید، یک بار deploy کنید، برگردانید و دوباره deploy کنید.
  - اینکه حساب شما زیردامنه‌ی workers.dev فعال دارد.

### راه ۲ (جایگزین): پیش‌نمایش خودکار در Workers Builds

در داشبورد Cloudflare → Workers & Pages → personal-brand-site → Settings → Builds (مسیر دقیق منو تأییدنشده)، دستور deploy شاخه‌های غیر production را این بگذارید. فلگ لازم است: بدون آن build همان‌جا شکست می‌خورد (تست شد):

```bash
npx opennextjs-cloudflare build --dangerouslyUseUnsupportedNextVersion && npx wrangler versions upload
```

این دستور یک **نسخه‌ی آپلودشده ولی deploy‌نشده** از همان worker اصلی می‌سازد و برای هر push یک نشانی پیش‌نمایش می‌دهد. نیازی به `wrangler login` روی رایانه‌ی شما ندارد. من آن را اجرا نکرده‌ام.

**ریسک‌ها:**

- **bindingهای مشترک با سایت زنده:** نسخه همان bindingهای worker زنده را دارد.
  - KV: مشکلی نیست، چون کلیدها BUILD_ID جدا دارند.
  - `WORKER_SELF_REFERENCE`: به نسخه‌ی **زنده** اشاره می‌کند. بازسازی صفحه‌ی کهنه در پیش‌نمایش به worker زنده فرستاده می‌شود. نتیجه: صفحه‌ی پیش‌نمایش بعد از انقضا تازه نمی‌شود و سایت زنده یک بازسازی (یک نوشتن) اضافه می‌کند. برای تست‌های کوتاه‌تر از ۴ ساعت بی‌اثر است.
- **دسترسی عمومی:** نشانی‌های پیش‌نمایش نسخه ممکن است برای هر کسی که لینک را دارد باز باشد. اینکه پیش‌فرض فعال یا عمومی است تأییدنشده است.
- **مصرف خودکار:** هر push به هر شاخه یک build می‌سازد. بازدید از پیش‌نمایش‌ها هم از همان سهمیه‌ی نوشتن KV مصرف می‌کند.
- **خطای تنظیم:** اگر به‌اشتباه `wrangler deploy` (به‌جای `versions upload`) در این قسمت گذاشته شود، هر شاخه مستقیم روی سایت زنده می‌رود.
- **شکست فعلی:** دلیل شکست فعلی Workers Builds روی PRها (#76 تا #79) را نمی‌دانم. شاید نبودن همین فلگ باشد، ولی این تأییدنشده است. لاگ را در داشبورد ببینید.

## Cache Rule پیشنهادی Cloudflare (اختیاری، تأییدنشده)

> کل سایت روی Worker اجرا می‌شود و Worker **پیش از** کش CDN اجرا می‌شود. پس Cache Rule معمولاً پاسخ HTML تولیدشده‌ی Worker را کش نمی‌کند. کش اصلی داخل خود Worker است: KV به‌اضافه‌ی Cache API برای صفحه‌ها، و Cache API برای `/img`. این قانون فقط برای آزمایش است.

Dashboard → aiabed.ir → Caching → Cache Rules → Create rule:

- **Rule name:** `public-pages-cache`
- **When incoming requests match (Edit expression):**

  ```
  (http.host in {"aiabed.ir" "www.aiabed.ir"} and http.request.method eq "GET" and not starts_with(http.request.uri.path, "/admin") and not starts_with(http.request.uri.path, "/api") and not starts_with(http.request.uri.path, "/md-source") and not http.request.uri.path eq "/downloads")
  ```

- **Cache eligibility:** Eligible for cache
- **Edge TTL:** Use cache-control header if present, bypass cache if not
- **Browser TTL:** Respect origin TTL
- **Cache key:** پیش‌فرض (query string کامل؛ `/img` به `w` و `q` وابسته است)

## بیکن Cloudflare Web Analytics

- در کد سایت هیچ اسکریپت آنالیتیکسی نیست. اگر `static.cloudflareinsights.com/beacon.min.js` در صفحه دیده شود، داشبورد Cloudflare آن را تزریق کرده است.
- این اسکریپت async است و جلوی نمایش صفحه را نمی‌گیرد.
- اگر گزارش‌های Web Analytics را نگاه نمی‌کنید: Analytics & Logs → Web Analytics → سایت aiabed.ir → Manage site → خاموش کردن automatic setup.

## بررسی بعد از deploy

**خودکار:**

```bash
node scripts/check-perf-deploy.mjs https://aiabed.ir     # یا نشانی پیش‌نمایش
```

**در مرورگر:** فایل `docs/perf/check-page.js` را در Console روی هر صفحه اجرا کنید. این‌ها را نشان می‌دهد:

- TTFB؛
- `cache-control` و `x-opennext-cache`؛
- میزبان تصویرها؛
- تعداد درخواست‌های واقعی به supabase.co (باید صفر باشد).

**دستی:** `docs/perf/post-deploy-checklist.md`.

## بازگشت (rollback)

- **پیش از merge:** PR را merge نکنید یا ببندید.
- **بعد از merge:** merge commit را revert کنید (همه‌ی commitهای این PR یک‌جا برمی‌گردند) و دوباره deploy کنید:

  ```bash
  git checkout main && git pull
  git revert -m 1 <merge-commit>   # شناسه‌ی merge commit این PR در main
  git push
  ```

  اگر PR با Squash merge شده باشد: `git revert <squash-commit>`.

  با revert، `open-next.config.ts`، `lib/cache/kv-page-cache.ts`، مقدارهای `revalidate` و `wrangler.jsonc` هم به حالت قبل برمی‌گردند.
- **فضای KV:** بی‌ضرر می‌ماند و کلیدهایش حداکثر ۳۰ روز بعد خودبه‌خود منقضی می‌شوند. اگر خواستید حذفش کنید:

  ```bash
  npx wrangler kv namespace delete --namespace-id c0b9d6ead5684165b80abd641eb3667e
  ```
