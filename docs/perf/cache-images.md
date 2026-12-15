# کش صفحه‌های عمومی و سرو تصویرها از aiabed.ir

شاخه: `perf/cache-images`

## چه چیزی عوض شد

- **صفحه‌های عمومی ISR شدند (۵ دقیقه):** داده‌ی عمومی با کلاینت بدون کوکی (`lib/supabase/static.ts`) خوانده می‌شود و صفحه‌های `[slug]` هم `generateStaticParams` خالی دارند.
- **کش ISR روی Cloudflare با R2:** تنظیمش در `open-next.config.ts` و `wrangler.jsonc` است. بدون آن، OpenNext کش «dummy» دارد و ISR عملاً کار نمی‌کند.
- **تصویرهای Supabase از `/img/<bucket>/<path>?w=&q=` سرو می‌شوند:** route آن `app/img/[...path]/route.ts` است. مرورگر دیگر مستقیم به supabase.co وصل نمی‌شود.
  - شامل hero، کارت‌ها، تصویرهای داخل محتوا و og:image است.
  - نشانی‌های قدیمی داخل محتوای دیتابیس فقط هنگام نمایش تبدیل می‌شوند و خود دیتابیس دست نخورده است.
- **فرم‌ها supabase-js را فقط هنگام ارسال بارگذاری می‌کنند** (`lib/supabase/lazy-client.ts`).

## پیش از deploy (لازم)

باکت R2 کش را یک بار بسازید. بدون آن deploy به خاطر binding ناموجود خطا می‌دهد:

```bash
npx wrangler r2 bucket create personal-brand-site-cache
```

پیشنهاد (اختیاری): برای deploy به‌جای `wrangler deploy` از `npx opennextjs-cloudflare deploy` استفاده کنید. این فرمان صفحه‌های ساخته‌شده در build را هم در R2 می‌ریزد (populateCache). بدون آن هم کار می‌کند، فقط هر صفحه بار اول یک بار روی Worker ساخته می‌شود.

## Cache Rule پیشنهادی Cloudflare (اختیاری، تأییدنشده)

> کل سایت روی Worker اجرا می‌شود و Worker **پیش از** کش CDN اجرا می‌شود. پس Cache Rule معمولاً پاسخ HTML تولیدشده‌ی Worker را کش نمی‌کند. کش اصلی داخل خود Worker است: R2 به‌اضافه‌ی Cache API برای صفحه‌ها، و Cache API برای `/img`. این قانون فقط برای حالتی است که بخواهید آزمایش کنید.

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
- **بعد از merge:** commit را revert کنید و دوباره deploy کنید:

  ```bash
  git revert <commit>
  ```

  با revert، `open-next.config.ts` و `wrangler.jsonc` هم به حالت قبل برمی‌گردند.
- باکت R2 بی‌ضرر می‌ماند. اگر خواستید حذفش کنید، اول خالی‌اش کنید و بعد:

  ```bash
  npx wrangler r2 bucket delete personal-brand-site-cache
  ```
