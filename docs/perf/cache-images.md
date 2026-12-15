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
3. **تازه‌سازی همان صفحه از پنل ادمین (revalidatePath بعد از ذخیره).** تغییر ساختاری است:
   - ذخیره‌ی ادمین امروز مستقیم از مرورگر به Supabase می‌رود. یک مسیر سرور احرازهویت‌شده لازم است.
   - به‌علاوه‌ی tag cache در OpenNext (D1 یا Durable Object).
   - و چون نسخه‌های Cache API دیگر خودکار همگام نمی‌شوند، پاک کردن کش منطقه‌ای هم لازم است، که توکن Cache Purge به‌عنوان secret می‌خواهد.
   - بنابراین در این PR انجام نشد.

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
