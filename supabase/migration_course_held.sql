-- دوره‌ی «برگزار شده»: وقتی یک دوره در پنل ادمین به‌عنوان برگزار شده علامت بخورد،
-- خودش (بدون ویرایش دستی هیچ صفحه‌ی دیگری) در «درباره من» (تجربیات) و «نمونه‌کارها» نشان داده می‌شود.
-- این فایل را در Supabase SQL Editor اجرا کنید. اجرای دوباره بی‌خطر است (idempotent).

alter table courses add column if not exists held boolean not null default false;
alter table courses add column if not exists client_name text;

create index if not exists courses_held_idx on courses(held) where held = true;
