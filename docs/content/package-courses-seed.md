# ورود ۱۴ دوره‌ی بسته به سیستم عادی دوره‌ها (راهنمای اجرا)

فایل: `supabase/migration_package_courses.sql`

این فایل ۱۴ دوره‌ی «بسته آموزش سازمانی تحول دیجیتال و هوشمندسازی» را به جدول `courses` اضافه می‌کند تا مثل بقیه‌ی دوره‌ها در `/services/courses` و `/services/courses/<slug>` دیده شوند. محتوا از `lib/content/training/package-data.ts` و `copy.ts` ساخته شده و چیزی دستی نوشته نشده است. اجرای دوباره‌اش بی‌خطر است.

## چه کاری می‌کند
1. سه ستون اختیاری به جدول اضافه می‌کند. برای همه‌ی دوره‌های فعلی خالی می‌مانند و روی آن‌ها اثری ندارند.
   - `program`: برای این ۱۴ دوره مقدار `digital-transformation-ai` می‌گیرد. برچسب «آموزش سازمانی تحول دیجیتال و هوشمندسازی» و کادر «شرایط برگزاری» از همین ستون می‌آیند.
   - `track`: نامک مسیر دوره، مثل `ai-for-experts`. برچسب فرعی «مسیر کارشناسان» از این ستون ساخته می‌شود.
   - `syllabus_pdf`: نشانی PDF سرفصل همان دوره، که پوشه‌اش (`/downloads/training/...`) عوض نشده است.
2. ۱۴ ردیف با `status = published` و `position` از ۱۰۱ تا ۱۱۴ می‌سازد. این ردیف‌ها بعد از دوره‌های فعلی می‌آیند.
   - تصویر شاخص هر دوره فایل `/images/courses/package/<slug>.png` در خود سایت است. همراه همین PR منتشر می‌شود و عنوان دوره و aiabed.ir رویش هست.
   - اگر ردیفی با همان slug قبلاً باشد که دوره‌ی این بسته نیست، بازنویسی **نمی‌شود** و کوئری آخر فایل آن را نشان می‌دهد.

## مراحل اجرا
1. **اول PR مرج و منتشر شود.** تصویرها و کد برچسب باید روی سایت باشند. اگر seed قبل از انتشار اجرا شود، تصویر کارت‌ها تا انتشار شکسته دیده می‌شود.
2. **قبل از اجرا** این کوئری را در Supabase SQL Editor بزنید. اگر ردیفی برگشت، اجرا نکنید و به من خبر دهید:
   ```sql
   select slug, title from courses where slug in (
     'ai-for-senior-managers','ai-project-economics','problem-to-use-case','generative-ai-for-managers',
     'data-driven-dashboard','ai-literacy-productivity','prompt-engineering','data-analysis-with-ai',
     'ai-opportunities-automation','use-case-design-evaluation','llm-for-technical-teams',
     'enterprise-rag-assistant','ai-agents-automation','ai-evaluation-validation');
   ```
3. محتوای کامل `supabase/migration_package_courses.sql` را در SQL Editor بچسبانید و Run بزنید.
4. **نتیجه:**
   - کوئری «بررسی» باید ۱۴ ردیف نشان دهد.
   - کوئری «هشدار» نباید ردیفی نشان دهد.
5. **بررسی روی سایت:** صفحه‌ها هر ۵ دقیقه تازه می‌شوند.
   - در `/services/courses` باید ۱۴ کارت تازه با برچسب آبی دیده شود.
   - `/services/courses/prompt-engineering` باید برچسب، کادر «شرایط برگزاری» و دکمه‌ی PDF داشته باشد.
6. بعد از آن برای من بنویسید «seed اجرا شد» تا PR دوم را شروع کنم. PR دوم صفحه‌های قدیمی مسیر و دوره را با ریدایرکت ۳۰۱ برمی‌دارد و هاب را سبک می‌کند.

## پنل مدیریت
- این دوره‌ها در پنل → دوره‌ها مثل بقیه دیده و ویرایش می‌شوند.
- پنل سه ستون تازه را نشان نمی‌دهد. ویرایش و ذخیره‌ی هر دوره از پنل این سه ستون را دست نمی‌زند و برچسب و PDF سر جایش می‌ماند.
- اگر از پنل تصویر تازه‌ای بارگذاری کنید، جای تصویر فعلی را می‌گیرد.
- **ویرایش محتوا:** اگر محتوا را در پنل ویرایش کنید و بعد این فایل را دوباره اجرا کنید، متن به نسخه‌ی فایل برمی‌گردد. فایل را فقط وقتی دوباره اجرا کنید که محتوا را در `package-data.ts` یا `copy.ts` عوض کرده‌اید. بعد از تغییر محتوا، فایل را با `npx tsx scripts/build-package-courses.ts` دوباره بسازید.
- **تصویرها:** برای ساخت دوباره‌ی تصویرها، اول سایت را محلی بالا بیاورید، بعد این را اجرا کنید:
  ```
  npx tsx --tsconfig scripts/tsconfig.json scripts/export-course-images.tsx http://localhost:3000
  ```

## برگرداندن
```sql
delete from courses where program = 'digital-transformation-ai';
-- اختیاری؛ فقط اگر ستون‌ها را هم نمی‌خواهید:
-- alter table courses drop column if exists program, drop column if exists track, drop column if exists syllabus_pdf;
```

## چه چیزی از محتوای قبلی کجا رفته است
| محتوا | جای جدید |
|---|---|
| عنوان، مخاطب | `title`، `audience` |
| خلاصه (copy.ts) | `description` (روی کارت و متای صفحه) |
| مدت و تعداد جلسه | `duration`، مثلاً «۸ ساعت (۲ جلسه)» |
| عنوان جلسه‌ها | `outline` (کادر «سرفصل‌های آموزشی») |
| برای چه کسی، پیش‌نیاز، هدف، نتیجه برای کار شما، خروجی‌ها، سرفصل جلسه‌به‌جلسه با تمرین، یادداشت دوره، وضعیت «برگزار شده» (فقط دوره‌ی ۷) | `content` (HTML) |
| مسیر، PDF | `track`، `syllabus_pdf` |
| ظرفیت ۸ نفر، ابزار رایگان، محرمانگی اسناد، گواهی‌نامه، نحوه‌ی برگزاری | ثابت در کد (`lib/content/training/program.ts`)، برای همه‌ی دوره‌های بسته |
| شعار کوتاه (tagline) | منتقل نشده؛ سیستم عادی جایی برای آن ندارد |
