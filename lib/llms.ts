import { CONTACT_PHONE_E164 } from "@/lib/contactInfo";
import {
  ENTITY_STATEMENT_EN,
  ENTITY_STATEMENT_FA,
  SITE_URL,
  SOCIAL_PROFILES,
  STARTUP_WEEKEND_CITIES,
  STARTUP_WEEKEND_CITIES_EN,
  STARTUP_WEEKEND_ROLE,
  STARTUP_WEEKEND_ROLE_EN,
  joinEn,
  joinFa,
} from "@/lib/site";
import {
  CASE_STUDIES,
  HSE_COURSE_NAME,
  HSE_COURSE_SLUG,
  caseStudiesHubMarkdown,
  caseStudyMarkdown,
  caseStudyUrl,
  coursePath,
} from "@/lib/case-studies";
import { aiBusinessConsulting, aiBusinessConsultingMarkdown } from "@/lib/content/services/ai-business-consulting";
import { aiGrowthConsulting, aiGrowthConsultingMarkdown } from "@/lib/content/services/ai-growth-consulting";
import { aiTrainingAhvaz, aiTrainingAhvazMarkdown } from "@/lib/content/services/ai-training-ahvaz";
import { aiContentGeneration, aiContentGenerationMarkdown } from "@/lib/content/services/ai-content-generation";
import { corporateAiTraining, corporateAiTrainingMarkdown } from "@/lib/content/services/corporate-ai-training";
import {
  HUB_PATH as TRAINING_HUB_PATH,
  coursePath as trainingCoursePath,
  hasStandalonePage,
  trackOfCourse,
  trainingCourseMarkdown,
  trainingPackage,
  trainingPackageMarkdown,
} from "@/lib/content/training/package";
import { TRAINING_COURSES } from "@/lib/content/training/package-data";

// ۱۴ دوره‌ی بسته که صفحه‌ی مستقل دارند
const PACKAGE_COURSES = TRAINING_COURSES.filter(hasStandalonePage);
import { aboutMarkdown, getAboutPageData } from "@/lib/about";
import { COURSES_CATALOG_PATH, coursesCatalog, coursesCatalogMarkdown } from "@/lib/content/courses-catalog";
import { getCourseBySlug, getGeneralCourses, getPublishedCourses } from "@/lib/data";

// /llms.txt و /llms-full.txt از همین فایل ساخته می‌شوند؛ جمله‌ی معرفی، خدمات و پروفایل‌ها از همان منابع صفحه‌ها می‌آیند.

const url = (path: string) => `${SITE_URL}${path}`;

const SERVICES = [
  { fa: aiBusinessConsulting.title, en: "AI Business Consulting", path: aiBusinessConsulting.path },
  { fa: aiGrowthConsulting.title, en: "AI Growth Consulting", path: aiGrowthConsulting.path },
  { fa: aiTrainingAhvaz.name, en: "AI Training in Ahvaz (in-person classes)", path: aiTrainingAhvaz.path },
  { fa: aiContentGeneration.title, en: "AI Content Generation", path: aiContentGeneration.path },
  {
    fa: corporateAiTraining.name,
    en: "Corporate AI Training (in-person across Iran and online)",
    path: corporateAiTraining.path,
  },
  { fa: trainingPackage.name, en: "Digital Transformation and AI Training Package (14 courses by role)", path: TRAINING_HUB_PATH },
  { fa: coursesCatalog.name, en: "AI course catalogue (ready-made courses and the role-based organizational package)", path: COURSES_CATALOG_PATH },
];

const RECORD_FA = [
  "۵ دوره‌ی آموزش هوش مصنوعی برای مدیران، رؤسا و کارشناسان فولاد خوزستان: هنر پرامپت‌نویسی، داشبوردسازی با هوش مصنوعی، تهیه‌ی گزارش با هوش مصنوعی، تهیه‌ی گزارش برای مدیران ارشد و «هوش مصنوعی در خدمت تیم روابط عمومی» (۱۶ ساعت در ۲ جلسه، ۲۰ نفر، شهریور ۱۴۰۵)",
  "دوره‌ی تهیه‌ی گزارش با هوش مصنوعی برای فولاد اکسین خوزستان (برگزارکننده: مدیریت آموزش شرکت فولاد خوزستان)",
  `دوره‌ی «${HSE_COURSE_NAME}» برای پرسنل فولاد اکسین خوزستان (۴ جلسه‌ی ۴ ساعته، تخصصی و عملیاتی): ${url(coursePath(HSE_COURSE_SLUG))}`,
  "برگزاری دوره‌ی حضوری هوش مصنوعی برای شرکت گروه توسعه فراگیر در تهران",
  "مدیر تیم اجرایی هکاتون سلامت کیش",
  `${STARTUP_WEEKEND_ROLE} استارتاپ ویکندهای ${joinFa(STARTUP_WEEKEND_CITIES)}`,
  "برگزارکننده رویداد سرمایه‌گذاری طرح ملی رویش در خوزستان",
];

const RECORD_EN = [
  "5 AI training courses for managers, heads and specialists of Khuzestan Steel (Foolad Khuzestan): prompt writing, AI dashboards, AI-assisted reporting, reporting for senior managers, and “AI in Service of the PR Team” (هوش مصنوعی در خدمت تیم روابط عمومی; 16 hours in 2 sessions, 20 participants, Shahrivar 1405 / August–September 2026)",
  "AI-assisted reporting course for Foolad Oxin Khuzestan (organized by the Khuzestan Steel training department)",
  `“AI in Service of the HSE Team, with a Smart Employee Approach” (${HSE_COURSE_NAME}) for Foolad Oxin Khuzestan staff (4 sessions of 4 hours, specialized and hands-on): ${url(coursePath(HSE_COURSE_SLUG))}`,
  "In-person AI course for Faragir Development Group (گروه توسعه فراگیر) in Tehran",
  "Executive team lead of the Kish Health Hackathon",
  `Startup Weekend ${STARTUP_WEEKEND_ROLE_EN} in ${joinEn(STARTUP_WEEKEND_CITIES_EN)}`,
  "Organizer of the Rooyesh national investment program event in Khuzestan",
];

const AUDIENCE_FA =
  "سازمان‌ها و صنایع بزرگ (فولاد، پتروشیمی، نفت)، مدیران، تیم‌های روابط عمومی و بازاریابی، و کسب‌وکارهای کوچک. آموزش حضوری در سراسر ایران و آنلاین.";
const AUDIENCE_EN =
  "Large organizations and industries (steel, petrochemicals, oil), managers, public relations and marketing teams, and small businesses. In-person training across Iran, and online.";

const CASE_STUDY_EN: Record<string, string> = {
  "foolad-khuzestan-ai-training-program": "5 AI courses for Khuzestan Steel",
  "foolad-khuzestan-pr-ai-training": "AI training for the Khuzestan Steel public relations team",
  "foolad-oxin-ai-training": "AI courses for Foolad Oxin Khuzestan: reporting and HSE",
};

const list = (items: string[]) => items.map((i) => `- ${i}`).join("\n");

export function buildLlmsTxt() {
  const profiles = SOCIAL_PROFILES;
  return `# aiabed.ir — ${ENTITY_STATEMENT_EN}

> ${ENTITY_STATEMENT_FA}

## فارسی

${ENTITY_STATEMENT_FA}

### سوابق کلیدی
${list(RECORD_FA)}

### خدمات
${list(SERVICES.map((s) => `${s.fa}: ${url(s.path)}`))}

### دوره‌های ${trainingPackage.name}
${list(PACKAGE_COURSES.map((c) => `${c.title}: ${url(trainingCoursePath(c))}`))}

### مخاطبان
${AUDIENCE_FA}

### نمونه‌کارها
${list([`همه‌ی نمونه‌کارها: ${url("/case-studies")}`, ...CASE_STUDIES.map((c) => `${c.title}: ${caseStudyUrl(c.slug)}`)])}

### تماس
${list([
  `تماس و رزرو جلسه: ${url("/contact")}`,
  `درباره من: ${url("/about")}`,
  `تلفن: ${CONTACT_PHONE_E164}`,
  ...profiles.map((p) => `${p.label}: ${p.url}`),
])}

## English

${ENTITY_STATEMENT_EN}

### Key record
${list(RECORD_EN)}

### Services
${list(SERVICES.map((s) => `${s.en}: ${url(s.path)}`))}

### Training package courses (Persian titles)
${list(PACKAGE_COURSES.map((c) => `${c.title}: ${url(trainingCoursePath(c))}`))}

### Audience
${AUDIENCE_EN}

### Case studies
${list([`All case studies: ${url("/case-studies")}`, ...CASE_STUDIES.map((c) => `${CASE_STUDY_EN[c.slug] ?? c.title}: ${caseStudyUrl(c.slug)}`)])}

### Contact
${list([
  `Contact / book a session: ${url("/contact")}`,
  `About: ${url("/about")}`,
  `Phone: ${CONTACT_PHONE_E164}`,
  ...profiles.map((p) => `${p.labelEn}: ${p.url}`),
])}

## Optional
- Full text of the about, service and case study pages: ${url("/llms-full.txt")}
`;
}

export async function buildLlmsFullTxt() {
  const [about, courses, generalCourses] = await Promise.all([getAboutPageData(), getPublishedCourses(), getGeneralCourses()]);
  const sections: { path: string; md: string }[] = [
    { path: "/about", md: aboutMarkdown(about) },
    { path: aiBusinessConsulting.path, md: aiBusinessConsultingMarkdown() },
    { path: aiGrowthConsulting.path, md: aiGrowthConsultingMarkdown() },
    { path: aiTrainingAhvaz.path, md: aiTrainingAhvazMarkdown(generalCourses) },
    { path: aiContentGeneration.path, md: aiContentGenerationMarkdown() },
    { path: corporateAiTraining.path, md: corporateAiTrainingMarkdown() },
    { path: TRAINING_HUB_PATH, md: trainingPackageMarkdown() },
    ...PACKAGE_COURSES.map((c) => ({ path: trainingCoursePath(c), md: trainingCourseMarkdown(trackOfCourse(c)?.slug ?? "", c.slug) ?? "" })),
    { path: COURSES_CATALOG_PATH, md: coursesCatalogMarkdown(courses) },
    { path: "/case-studies", md: caseStudiesHubMarkdown() },
    ...(await Promise.all(
      CASE_STUDIES.map(async (c) => ({
        path: `/case-studies/${c.slug}`,
        md: caseStudyMarkdown(c, c.courseSlug ? await getCourseBySlug(c.courseSlug) : null),
      })),
    )),
  ];
  return [
    `# aiabed.ir — full text\n\n> ${ENTITY_STATEMENT_FA}\n>\n> ${ENTITY_STATEMENT_EN}`,
    ...sections.map((s) => `Source: ${url(s.path)}\n\n${s.md.trim()}`),
  ].join("\n\n---\n\n") + "\n";
}
