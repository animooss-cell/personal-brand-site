// فایل SQL ورود ۱۴ دوره‌ی «بسته آموزش سازمانی تحول دیجیتال و هوشمندسازی» به جدول courses را می‌سازد.
// محتوا فقط از lib/content/training/package-data.ts و lib/content/training/copy.ts خوانده می‌شود؛ چیزی اینجا نوشته نمی‌شود.
// اجرا: npx tsx scripts/build-package-courses.ts
//   خروجی: supabase/migration_package_courses.sql
//   با --json <path> همان ردیف‌ها به‌صورت JSON هم نوشته می‌شوند (برای داده‌ی نمونه‌ی محلی).
import { writeFileSync } from "node:fs";
import { TRAINING_COURSES } from "../lib/content/training/package-data";
import { COURSE_COPY, COURSE_PAGE_SECTIONS as S, TRAINING_FACTS } from "../lib/content/training/copy";
import { fa, hasStandalonePage, trackOfCourse } from "../lib/content/training/package";
import { PACKAGE_PROGRAM } from "../lib/content/training/program";

export const PACKAGE_IMAGE_DIR = "/images/courses/package";
// ترتیب: بعد از دوره‌های فعلی (position آن‌ها عدد کوچکی است)
const POSITION_BASE = 100;

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const ul = (items: string[]) => `<ul>${items.map((i) => `<li><p>${esc(i)}</p></li>`).join("")}</ul>`;
const p = (s: string) => `<p>${esc(s)}</p>`;

export function packageCourseRows() {
  return TRAINING_COURSES.filter(hasStandalonePage).map((c) => {
    const k = COURSE_COPY[c.id];
    const t = trackOfCourse(c);
    if (!k || !t) throw new Error(`copy or track missing for course ${c.id}`);
    const sessionTitle = (i: number, title: string) => `${S.session(fa(i + 1))}: ${title}`;
    const content = [
      c.delivered ? `<p><strong>وضعیت:</strong> ${esc(TRAINING_FACTS.delivered)}</p>` : "",
      `<h2>${esc(S.audience)}</h2>`,
      p(k.forWho),
      `<p><strong>${esc(S.prereqLabel)}:</strong> ${esc(c.prereq)}</p>`,
      `<h2>هدف دوره</h2>`,
      p(c.goal),
      `<h2>${esc(S.benefits)}</h2>`,
      ul(k.benefits),
      `<h2>${esc(S.outputs)}</h2>`,
      ul(c.outputs),
      `<h2>${esc(S.sessions)}</h2>`,
      ...c.sessions.map(
        (s, i) => `<h3>${esc(sessionTitle(i, s.title))}</h3>${ul(s.topics)}<p><strong>${esc(S.exercise)}:</strong> ${esc(s.activity)}</p>`,
      ),
      c.note ? p(c.note) : "",
    ].join("");
    return {
      position: POSITION_BASE + c.id,
      title: c.title,
      slug: c.slug,
      audience: c.audience,
      description: k.summary,
      image: `${PACKAGE_IMAGE_DIR}/${c.slug}.png`,
      content,
      outline: c.sessions.map((s, i) => sessionTitle(i, s.title)),
      duration: `${fa(c.hours)} ساعت (${fa(c.sessions.length)} جلسه)`,
      level: null as string | null,
      status: "published" as const,
      program: PACKAGE_PROGRAM,
      track: t.slug,
      syllabus_pdf: c.pdf,
    };
  });
}

const q = (v: string | null) => (v === null ? "null" : `'${v.replace(/'/g, "''")}'`);
const arr = (a: string[]) => `array[${a.map(q).join(", ")}]::text[]`;

function sql() {
  const rows = packageCourseRows();
  const cols = ["position", "title", "slug", "audience", "description", "image", "content", "outline", "duration", "level", "status", "program", "track", "syllabus_pdf"];
  const values = rows
    .map(
      (r) =>
        `  (${[String(r.position), q(r.title), q(r.slug), q(r.audience), q(r.description), q(r.image), q(r.content), arr(r.outline), q(r.duration), q(r.level), q(r.status), q(r.program), q(r.track), q(r.syllabus_pdf)].join(",\n   ")})`,
    )
    .join(",\n");
  const slugs = rows.map((r) => q(r.slug)).join(", ");
  return `-- ورود ۱۴ دوره‌ی «بسته آموزش سازمانی تحول دیجیتال و هوشمندسازی» به جدول courses (سیستم عادی دوره‌ها).
-- این فایل را scripts/build-package-courses.ts از package-data.ts و copy.ts ساخته است؛ دستی ویرایش نکنید.
-- راهنمای اجرا: docs/content/package-courses-seed.md
-- اجرای دوباره بی‌خطر است (idempotent): ستون‌ها و ایندکس‌ها فقط اگر نباشند ساخته می‌شوند و ردیف‌ها با slug به‌روز می‌شوند.
-- ردیفی که همین slug را دارد ولی دوره‌ی این بسته نیست هرگز بازنویسی نمی‌شود (شرط where در on conflict).

begin;

-- ۱) سه ستون اختیاری؛ برای همه‌ی دوره‌های دیگر خالی می‌مانند
alter table courses add column if not exists program text;
alter table courses add column if not exists track text;
alter table courses add column if not exists syllabus_pdf text;
create index if not exists courses_program_idx on courses(program);
-- همان ایندکس یکتای schema_courses.sql؛ اگر هست، کاری نمی‌کند
create unique index if not exists courses_slug_idx on courses(slug) where slug is not null;

-- ۲) ۱۴ دوره
insert into courses (${cols.join(", ")})
values
${values}
on conflict (slug) where slug is not null do update set
${cols
  .filter((c) => c !== "slug")
  .map((c) => `  ${c} = excluded.${c}`)
  .join(",\n")}
where courses.program = '${PACKAGE_PROGRAM}' or courses.program is null and courses.title = excluded.title;

commit;

-- ۳) بررسی: باید ۱۴ ردیف با status = published برگردد
select position, slug, title, track, status from courses where program = '${PACKAGE_PROGRAM}' order by position;

-- ۴) هشدار: اگر ردیفی برگشت، آن slug مال دوره‌ی دیگری است و دوره‌ی بسته وارد نشده (به من خبر دهید)
select slug, title from courses where slug in (${slugs}) and program is distinct from '${PACKAGE_PROGRAM}';
`;
}

if (process.argv[1]?.endsWith("build-package-courses.ts")) {
  writeFileSync("supabase/migration_package_courses.sql", sql());
  const j = process.argv.indexOf("--json");
  if (j > 0) writeFileSync(process.argv[j + 1], JSON.stringify(packageCourseRows(), null, 1));
  console.log("wrote supabase/migration_package_courses.sql");
}
