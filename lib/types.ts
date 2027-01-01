export type PostStatus = "draft" | "published";

export type Post = {
  id: string;
  title: string;
  slug: string;
  excerpt: string | null;
  featured_image: string | null;
  content: string;
  status: PostStatus;
  published_at: string | null;
  category: string | null;
  tags: string[];
  seo_title: string | null;
  meta_description: string | null;
  canonical_url: string | null;
  og_image: string | null;
  noindex: boolean;
  created_at: string;
  updated_at: string;
};

export type ServiceCard = {
  id: string;
  position: number;
  icon: string;
  title: string;
  subtitle: string | null;
  description: string | null;
  audience: string[];
  steps: string[];
  featured: boolean;
  link: string | null;
};

export type CourseStatus = "draft" | "published";
export type CourseLevel = "مقدماتی" | "متوسط" | "پیشرفته" | "مقدماتی تا متوسط";

export type Course = {
  id: string;
  position: number;
  title: string;
  slug: string;
  audience: string | null;
  description: string | null;
  image: string | null;
  content: string;
  outline: string[];
  duration: string | null;
  level: string | null;
  status: CourseStatus;
  // ستون‌های اختیاری دوره‌های «بسته آموزش سازمانی تحول دیجیتال و هوشمندسازی»
  // (supabase/migration_package_courses.sql). پیش از اجرای آن مایگریشن، یا برای دوره‌های دیگر، خالی‌اند.
  program?: string | null;
  track?: string | null;
  syllabus_pdf?: string | null;
  // این دوره برگزار شده است؛ اگر true باشد (و منتشر شده باشد) خودکار در «درباره من»
  // و «نمونه‌کارها» نشان داده می‌شود (supabase/migration_course_held.sql).
  held?: boolean;
  client_name?: string | null;
};

// فرمی که پیام از آن آمده (ستون contacts.source)
export type ContactSource = "contact" | "course_registration" | "waitlist" | "other";

export type ContactMessage = {
  id: string;
  name: string;
  business: string | null;
  email: string;
  phone: string | null;
  message: string;
  read: boolean;
  source: ContactSource;
  // پاسخ «از کجا با ما آشنا شدید؟»؛ تا اجرای supabase/migration_contacts_referral.sql ممکن است در ردیف نباشد
  referral?: string | null;
  created_at: string;
};

export type SiteSettings = {
  id: number;
  site_title: string | null;
  site_description: string | null;
  brand_color: string | null;
  contact_email: string | null;
  social_links: Record<string, string>;

  hero_badge: string | null;
  hero_title_prefix: string | null;
  hero_title_highlight: string | null;
  hero_title_suffix: string | null;
  hero_description: string | null;
  hero_image: string | null;
  hero_primary_cta: string | null;
  hero_secondary_cta: string | null;
  hero_trust_text: string | null;

  avatar_image: string | null;
  full_name: string | null;
  role_title: string | null;

  about_badge: string | null;
  about_title_prefix: string | null;
  about_title_highlight: string | null;
  about_description: string | null;
  about_card_title: string | null;
  about_card_description: string | null;
  about_image: string | null;
  about_principles: string[];
  about_secondary_image: string | null;
  about_quote_title: string | null;
  about_quote_text: string | null;
};

export type AboutContent = {
  id: number;
  avatar_image: string | null;
  full_name: string | null;
  role_title: string | null;
  short_bio: string | null;
  full_bio: string | null;
  specialties: string[];
  activities: string[];
  collaborations: string[];
  social_links: Record<string, string>;
  phone_numbers: string[];
};

export type AboutTimelineItem = {
  id: string;
  position: number;
  title: string;
  place: string | null;
};

export type DownloadResourceType = "prompt" | "book" | "skill" | "other";

export type Download = {
  id: string;
  title: string;
  slug: string;
  category: string | null;
  resource_type: DownloadResourceType;
  tags: string[];
  excerpt: string | null;
  content: string;
  featured_image: string | null;
  file_url: string | null;
  file_name: string | null;
  file_size: number | null;
  // فیلدهای اختیاری کارت دانلود (supabase/migration_downloads_card_fields.sql)
  after_download_steps?: string[] | null;
  prerequisites?: string | null;
  install_guide_url?: string | null;
  seo_title: string | null;
  meta_description: string | null;
  published: boolean;
  created_at: string;
  updated_at: string;
};
