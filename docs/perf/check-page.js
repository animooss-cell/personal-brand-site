// در DevTools → Console همان صفحه paste کنید (یا در گوشی با Eruda/Remote Debugging).
// خروجی: TTFB، هدرهای کش سند، و میزبان همه‌ی تصویرهای صفحه (هر نشانی supabase.co جداگانه فهرست می‌شود).
(async () => {
  const nav = performance.getEntriesByType("navigation")[0];
  const r = await fetch(location.href, { method: "HEAD", cache: "no-store", credentials: "omit" });
  console.table({
    "TTFB از شروع ناوبری (ms)": nav ? Math.round(nav.responseStart) : "—",
    "TTFB از ارسال درخواست (ms)": nav ? Math.round(nav.responseStart - nav.requestStart) : "—",
    "cache-control": r.headers.get("cache-control"),
    "cf-cache-status": r.headers.get("cf-cache-status"),
    "x-opennext-cache / x-nextjs-cache": r.headers.get("x-opennext-cache") || r.headers.get("x-nextjs-cache"),
  });
  const urls = new Set();
  document.querySelectorAll("img").forEach((img) => {
    [img.currentSrc, img.src, ...(img.srcset || "").split(",").map((s) => s.trim().split(/\s+/)[0])]
      .filter(Boolean).forEach((u) => urls.add(new URL(u, location.href).href));
  });
  document.querySelectorAll('link[rel="preload"][as="image"]').forEach((l) => {
    [l.href, ...(l.imageSrcset || "").split(",").map((s) => s.trim().split(/\s+/)[0])]
      .filter(Boolean).forEach((u) => urls.add(new URL(u, location.href).href));
  });
  const og = document.querySelector('meta[property="og:image"]');
  if (og) urls.add(og.content);
  performance.getEntriesByType("resource").forEach((e) => {
    if (e.initiatorType === "img" || e.initiatorType === "css") urls.add(e.name);
  });
  const hosts = {};
  urls.forEach((u) => { const h = new URL(u).host; hosts[h] = (hosts[h] || 0) + 1; });
  console.table(hosts);
  const sb = [...urls].filter((u) => u.includes("supabase.co"));
  const sbReq = performance.getEntriesByType("resource").filter((e) => e.name.includes("supabase.co")).map((e) => e.name);
  console.log("نشانی تصویر supabase.co در صفحه:", sb.length, sb);
  console.log("درخواست واقعی مرورگر به supabase.co:", sbReq.length, sbReq);
})();
