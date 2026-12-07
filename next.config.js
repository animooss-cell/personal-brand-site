// «بسته آموزش سازمانی تحول دیجیتال و هوشمندسازی»: صفحه‌های مسیر و صفحه‌های تکی دوره برداشته شده‌اند.
// هر صفحه‌ی تکی با ۳۰۱ به صفحه‌ی همان دوره در سیستم عادی دوره‌ها می‌رود و هر مسیر به بخش خودش در صفحه‌ی بسته.
// فهرست باید با lib/content/training/package-data.ts یکی بماند (بررسی: scripts/check-package-redirects.mjs).
const PACKAGE_HUB = "/services/digital-transformation-ai-package";
const PACKAGE_TRACKS = [
  ["ai-for-senior-managers", ["ai-for-senior-managers", "ai-project-economics"]],
  ["ai-for-managers-and-heads", ["problem-to-use-case", "generative-ai-for-managers", "data-driven-dashboard"]],
  ["ai-for-experts", ["ai-literacy-productivity", "prompt-engineering", "data-analysis-with-ai", "ai-opportunities-automation"]],
  ["ai-project-teams", ["use-case-design-evaluation", "llm-for-technical-teams", "enterprise-rag-assistant", "ai-agents-automation", "ai-evaluation-validation"]],
];
const packageRedirects = PACKAGE_TRACKS.flatMap(([track, courses]) => [
  { source: `${PACKAGE_HUB}/${track}`, destination: `${PACKAGE_HUB}#${track}`, statusCode: 301 },
  ...courses.map((course) => ({ source: `${PACKAGE_HUB}/${track}/${course}`, destination: `/services/courses/${course}`, statusCode: 301 })),
]);

/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    // بهینه‌ساز داخلی Next.js (/_next/image) روی Cloudflare تصویر اصلی را بدون
    // تبدیل برمی‌گرداند؛ به‌جایش از یک لودر سفارشی استفاده می‌شود که برای
    // تصویرهای Supabase Storage آدرس تبدیل‌شده می‌سازد (پیش‌فرض: Supabase
    // Image Transformation؛ با NEXT_PUBLIC_IMAGE_TRANSFORM قابل تغییر یا خاموش
    // کردن است — رجوع کنید به lib/image-loader.ts).
    loader: "custom",
    loaderFile: "./lib/image-loader.ts",
    formats: ["image/avif", "image/webp"],
    remotePatterns: [
      { protocol: "https", hostname: "images.unsplash.com" },
      { protocol: "https", hostname: "*.supabase.co" },
    ],
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          {
            key: "Strict-Transport-Security",
            value: "max-age=31536000; includeSubDomains",
          },
        ],
      },
    ];
  },
  async redirects() {
    return [
      ...packageRedirects,
      // اسلاگ‌های ساخته‌شده از یک آدرس کامل (https://aiabed.ir/…) در middleware.ts با یک قاعده‌ی کلی ریدایرکت می‌شوند.
      // ادغام چند مقاله‌ی تکراری در مقاله‌های اصلی؛ نشانی‌های قدیمی با ۳۰۱ به
      // مقاله‌ی اصلی هدایت می‌شوند. این پست‌های قدیمی بعد از deploy از پنل
      // ادمین به حالت پیش‌نویس برده می‌شوند.
      {
        source: "/blog/no-code-ai-tools-business-ahvaz",
        destination: "/blog/ai-no-code-tools-selection-managers",
        permanent: true,
      },
      {
        source: "/blog/no-code-ai-tools-ahvaz-managers",
        destination: "/blog/ai-no-code-tools-selection-managers",
        permanent: true,
      },
      {
        source: "/blog/top-5-ai-tools-for-business-owners",
        destination: "/blog/best-ai-tools-ahvaz-khuzestan",
        permanent: true,
      },
      {
        source: "/blog/ai-accountants-ahvaz-tax-reports",
        destination: "/blog/ai-for-accountants-ahvaz",
        permanent: true,
      },
    ];
  },
};

module.exports = nextConfig;