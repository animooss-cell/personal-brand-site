# ساخت PDFهای سرفصل دوره‌ها

این اسکریپت PDFهای `public/downloads/training/` را (جلد، سرفصل، صفحه‌ی ارتباط) از داده‌ی `lib/content/training/package-data.ts` می‌سازد.

## اجرا
1. `pip install weasyprint segno`
2. فونت Vazirmatn (نسخه‌ی ارقام فارسی) را از پکیج npm `vazirmatn` در پوشه‌ی `assets/` کنار `build.py` بگذار:
   `Vazirmatn-FD-{Regular,Medium,SemiBold,Bold,ExtraBold,Black}.ttf` (مسیر داخل پکیج: `misc/Farsi-Digits/fonts/ttf/`)
3. داده را به `data.json` در همان پوشه صادر کن (کلیدهای `TRAINING_TRACKS`، `TRAINING_COURSES`، `TRAINING_PATHS`، `TRAINING_FULL_PDF`).
4. `python3 build.py all` → خروجی در `out/`؛ فایل‌ها را روی `public/downloads/training/` کپی کن.

برای تغییر در اطلاعات تماس یا رنگ‌ها، ثابت‌های ابتدای `build.py` را عوض کن (رنگ‌های برند: `#00C389`، `#0F4C81`، `#0A2540`).
