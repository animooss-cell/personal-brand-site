"use server";

import { revalidatePath } from "next/cache";

// وقتی یک دوره به‌عنوان «برگزار شده» ذخیره یا حذف می‌شود، «درباره من» و «نمونه‌کارها»
// هم خودکار از آن تاثیر می‌گیرند؛ این اکشن کش آن دو صفحه و صفحه‌ی خود دوره را تازه می‌کند.
export async function revalidateHeldCourseCaches(courseSlug: string) {
  revalidatePath("/about");
  revalidatePath("/case-studies");
  revalidatePath("/services/courses");
  revalidatePath(`/services/courses/${courseSlug}`);
  return { ok: true } as const;
}
