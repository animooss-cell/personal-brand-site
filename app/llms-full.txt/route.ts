import { buildLlmsFullTxt } from "@/lib/llms";

// متن کامل صفحه‌ی درباره، خدمات و نمونه‌کارها؛ از همان داده‌ای ساخته می‌شود که صفحه‌ها را می‌سازد.
// صفحه‌ی کم‌تغییر: ISR هر ۱۲ ساعت (بودجه‌ی نوشتن KV؛ docs/perf/cache-images.md)
export const revalidate = 43200;

export async function GET() {
  return new Response(await buildLlmsFullTxt(), { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
