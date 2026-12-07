// کلاس‌های رنگ نوشتار محتوای صفحه‌ی دوره (app/services/courses/[slug]/course-prose.css).
// CSS نمی‌تواند متن را بخواند و :first-child هم strong وسط جمله را (اگر اولین عنصر پاراگراف باشد) می‌گیرد؛
// پس این تابع فقط کلاس اضافه می‌کند و هیچ متنی را عوض نمی‌کند:
//   course-label    → strong که درست در ابتدای پاراگراف آمده است (مثل «پیش‌نیاز:»)
//   course-exercise → هر strong که متنش با «تمرین» شروع می‌شود
export function markCourseLabels(html: string): string {
  return html
    .replace(/(<p\b[^>]*>\s*)<strong>/g, '$1<strong class="course-label">')
    .replace(/<strong( class="course-label")?>(\s*تمرین)/g, (_m, label: string | undefined, text: string) =>
      `<strong class="${label ? "course-label " : ""}course-exercise">${text}`,
    );
}
