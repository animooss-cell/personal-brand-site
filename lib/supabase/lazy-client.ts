// کلاینت مرورگری Supabase را فقط هنگام نیاز (ارسال فرم) بارگذاری می‌کند تا supabase-js
// در بار اول صفحه دانلود نشود. اگر بارگذاری chunk شکست بخورد null برمی‌گردد و فرم
// همان پیام خطای همیشگی‌اش را نشان می‌دهد (نه اینکه در حالت «در حال ارسال» گیر کند).
import type { createClient } from "./client";

export type BrowserSupabaseClient = ReturnType<typeof createClient>;

// برای مسیر خطا: همان شکل { message } که فرم‌ها از خطای Supabase می‌خوانند.
export const CLIENT_LOAD_ERROR = { message: "client-load-failed" } as const;

export async function getBrowserClient(): Promise<BrowserSupabaseClient | null> {
  try {
    const mod = await import("./client");
    return mod.createClient();
  } catch {
    return null;
  }
}
