# کش صفحه‌های عمومی و سرو تصویرها از aiabed.ir

شاخه: `perf/cache-images`

## چه چیزی عوض شد

- **صفحه‌های عمومی ISR شدند (۵ دقیقه):** داده‌ی عمومی با کلاینت بدون کوکی (`lib/supabase/static.ts`) خوانده می‌شود و صفحه‌های `[slug]` هم `generateStaticParams` خالی دارند.
- **کش ISR روی Cloudflare با Workers KV** (نسخه‌ی جایگزین R2؛ بخش «انتخاب بین R2 و KV» را ببینید): تنظیمش در `open-next.config.ts` و `wrangler.jsonc` است. بدون آن، OpenNext کش «dummy» دارد و ISR عملاً کار نمی‌کند.
- **تصویرهای Supabase از `/img/<bucket>/<path>?w=&q=` سرو می‌شوند:** route آن `app/img/[...path]/route.ts` است. مرورگر دیگر مستقیم به supabase.co وصل نمی‌شود.
  - شامل hero، کارت‌ها، تصویرهای داخل محتوا و og:image است.
  - نشانی‌های قدیمی داخل محتوای دیتابیس فقط هنگام نمایش تبدیل می‌شوند و خود دیتابیس دست نخورده است.
- **فرم‌ها supabase-js را فقط هنگام ارسال بارگذاری می‌کنند** (`lib/supabase/lazy-client.ts`).

## پیش از deploy (لازم)

فضای KV کش را یک بار بسازید:

```bash
npx wrangler kv namespace create personal-brand-site-cache
```

wrangler یک `id` چاپ می‌کند. آن را در `wrangler.jsonc` کنار هر دو `"binding": "NEXT_INC_CACHE_KV"` بگذارید (بخش اصلی و `env.preview`):

```jsonc
{ "binding": "NEXT_INC_CACHE_KV", "id": "<همان id>" }
```

این id رمز نیست و commit کردنش اشکالی ندارد.

پیشنهاد (اختیاری): برای deploy به‌جای `wrangler deploy` از `npx opennextjs-cloudflare deploy` استفاده کنید. این فرمان صفحه‌های ساخته‌شده در build را هم در کش می‌ریزد (populateCache). بدون آن هم کار می‌کند، فقط هر صفحه بار اول یک بار روی Worker ساخته می‌شود.

## انتخاب بین R2 و KV

در شاخه دو commit جدا هست:

- commit «ISR + R2» (اول)؛
- commit «switch ISR cache to Workers KV» (آخر).

اگر R2 را می‌خواهید، فقط commit آخر را revert کنید:

```bash
git revert <commit مربوط به KV>
```

با این revert، تنظیمات و همین راهنما به نسخه‌ی R2 برمی‌گردند.

| | R2 | KV |
|---|---|---|
| فعال‌سازی | فعال‌سازی R2 در داشبورد. احتمالاً روش پرداخت لازم دارد، حتی در سهمیه‌ی رایگان (تأییدنشده، طبق دانسته‌ی من؛ در داشبورد ببینید) | در پلن رایگان Workers هست. روش پرداخت لازم نیست (تأییدنشده) |
| مناسب ISR طبق OpenNext | گزینه‌ی پیشنهادی OpenNext | پشتیبانی می‌شود |
| محدودیت مهم | — | سهمیه‌ی **نوشتن** در پلن رایگان کم است، حدود ۱۰۰۰ در روز (تأییدنشده، طبق دانسته‌ی من) |
| تست محلی (wrangler dev) | انجام شد، همه PASS | انجام شد، همه PASS |

**بودجه‌ی نوشتن KV.** هر بار که یک صفحه بعد از ۵ دقیقه بازدید شود و از نو ساخته شود، یک نوشتن مصرف می‌شود.

- اگر صفحه‌ای بیش از ۵ دقیقه بازدید نشود، بازسازی نمی‌شود و نوشتنی هم مصرف نمی‌کند.
- **بدترین حالت:** ۲۸۸ نوشتن در روز برای هر صفحه‌ای که دست‌کم هر ۵ دقیقه یک بازدید (از جمله ربات) داشته باشد. با ۴ صفحه‌ی همیشه‌پربازدید، حدود ۱۱۵۰ نوشتن در روز می‌شود.
- **اگر سهمیه تمام شود:** رفتار دقیق OpenNext تأییدنشده است. انتظار این است که صفحه همچنان نمایش داده شود ولی تا روز بعد تازه در کش ذخیره نشود.
- **پیشنهاد:** بعد از یکی دو روز، تعداد Writes را در داشبورد Cloudflare (Workers & Pages → KV → همین فضا → Metrics) ببینید.
  - اگر نزدیک سقف بود، یکی از این دو کار را بکنید:
    - به R2 برگردید؛
    - `revalidate` صفحه‌ها را بیشتر کنید، مثلاً ۳۶۰۰. در این حالت ویرایش ادمین تا یک ساعت دیرتر دیده می‌شود.

## تست روی نسخه‌ی پیش‌نمایش (بدون اثر روی سایت زنده)

در `wrangler.jsonc` یک محیط `preview` تعریف شده است:

- یک worker جدا به نام `personal-brand-site-preview`؛
- فقط نشانی `*.workers.dev`، بدون دامنه‌ی aiabed.ir (دامنه فقط روی worker اصلی در داشبورد تنظیم است)؛
- `WORKER_SELF_REFERENCE` روی خود همین worker پیش‌نمایش؛
- همان فضای کش. کلیدهای کش با BUILD_ID پیشوند می‌خورند، پس با کش سایت زنده قاطی نمی‌شوند.

روی کامپیوتر خودتان، در پوشه‌ی پروژه و روی همین شاخه:

```bash
git fetch origin && git checkout perf/cache-images
npm ci
npx wrangler login                     # فقط بار اول؛ در مرورگر وارد حساب Cloudflare شوید
npx wrangler kv namespace create personal-brand-site-cache   # فقط بار اول؛ id را در wrangler.jsonc بگذارید (بالا)
npx opennextjs-cloudflare build --dangerouslyUseUnsupportedNextVersion
npx opennextjs-cloudflare deploy --env preview
```

- **متغیرها:** متغیرهای `NEXT_PUBLIC_SUPABASE_*` هنگام build از `.env.local` خوانده و داخل کد گذاشته می‌شوند. برای پیش‌نمایش چیز دیگری لازم نیست.
- **نشانی:** خروجی deploy نشانی پیش‌نمایش را چاپ می‌کند (`https://personal-brand-site-preview.<subdomain>.workers.dev`). بعد:
  ```bash
  node scripts/check-perf-deploy.mjs https://personal-brand-site-preview.<subdomain>.workers.dev
  ```
  و فهرست `post-deploy-checklist.md` را روی همین نشانی اجرا کنید.
- **پاک کردن بعد از تست:**
  ```bash
  npx wrangler delete --env preview      # فقط personal-brand-site-preview؛ قبل از تأیید، نامی را که wrangler نشان می‌دهد بخوانید
  ```
- **هشدار:**
  - پیش‌نمایش به **همان دیتابیس واقعی** وصل است. فرم‌هایی که در تست ارسال می‌کنید در جدول واقعی ثبت می‌شوند و ویرایش ادمین روی سایت زنده هم اثر دارد.
  - نشانی workers.dev را جایی منتشر نکنید.
- **ساخت خودکار شاخه‌ها:** «Workers Builds» برای شاخه‌های غیر main نسخه‌ی پیش‌نمایش (version) همان worker اصلی را می‌سازد. آن نسخه bindingهای worker اصلی را دارد و `WORKER_SELF_REFERENCE` در آن به نسخه‌ی زنده اشاره می‌کند. برای تست این PR، روش بالا (worker جدا) دقیق‌تر است.

## Cache Rule پیشنهادی Cloudflare (اختیاری، تأییدنشده)

> کل سایت روی Worker اجرا می‌شود و Worker **پیش از** کش CDN اجرا می‌شود. پس Cache Rule معمولاً پاسخ HTML تولیدشده‌ی Worker را کش نمی‌کند. کش اصلی داخل خود Worker است: KV (یا R2) به‌اضافه‌ی Cache API برای صفحه‌ها، و Cache API برای `/img`. این قانون فقط برای حالتی است که بخواهید آزمایش کنید.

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
- اگر گزارش‌های Web Analytics را نگاه نمی‌کنید، می‌توانید خاموشش کنید: Analytics & Logs → Web Analytics → سایت aiabed.ir → Manage site → خاموش کردن automatic setup.

## بررسی بعد از deploy

فایل `docs/perf/check-page.js` را در Console مرورگر روی هر صفحه اجرا کنید. خروجی آن:

- TTFB؛
- هدر `cache-control` و `x-opennext-cache`؛
- میزبان همه‌ی تصویرها و تعداد درخواست‌های واقعی به supabase.co (باید صفر باشد).

با curl:

```bash
curl -sI https://aiabed.ir/ | grep -iE "cache-control|x-opennext-cache|cf-cache-status"
curl -s https://aiabed.ir/ | grep -o "supabase\.co" | wc -l   # فقط JSON-LD مقاله‌ها/دانلودها ممکن است بماند
```

## بازگشت (rollback)

- **پیش از merge:** شاخه را merge نکنید یا PR را ببندید.
- **بعد از merge:** merge commit را revert کنید (همه‌ی commitهای این PR یک‌جا برمی‌گردند) و دوباره deploy کنید:

  ```bash
  git checkout main && git pull
  git revert -m 1 <merge-commit>   # شناسه‌ی merge commit این PR در main
  git push
  ```

  اگر PR با Squash merge شده باشد: `git revert <squash-commit>`.

  با revert، `open-next.config.ts` و `wrangler.jsonc` هم به حالت قبل برمی‌گردند.
- فضای KV بی‌ضرر می‌ماند. اگر خواستید حذفش کنید:

  ```bash
  npx wrangler kv namespace delete --namespace-id <id>
  ```
