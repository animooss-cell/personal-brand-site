import { mdFaq, mdHeading, mdJoin, mdLink, mdList } from "@/lib/markdown";
import { COURSE_COPY, COURSE_PAGE_SECTIONS, TRAINING_FACTS } from "@/lib/content/training/copy";
import {
  TRAINING_COURSES,
  TRAINING_FULL_PDF,
  TRAINING_PATHS,
  TRAINING_TRACKS,
  type TrainingCourse,
  type TrainingTrack,
} from "@/lib/content/training/package-data";

// «بسته‌ی آموزشی تحول دیجیتال و هوشمندسازی»: صفحه‌ی hub و چهار صفحه‌ی مسیر.
// عمداً برای عبارت «دوره هوش مصنوعی سازمانی» بهینه نشده؛ آن عبارت مال /services/corporate-ai-training است.
export const HUB_PATH = "/services/digital-transformation-ai-package";

export const trainingPackage = {
  path: HUB_PATH,
  title: "بسته آموزشی تحول دیجیتال و هوشمندسازی | سرفصل کامل به تفکیک نقش",
  description:
    "بسته آموزشی تحول دیجیتال و هوشمندسازی با ۱۴ دوره و یک ماژول صنعتی، برای مدیران ارشد، مدیران و سرپرستان، کارشناسان و تیم‌های پروژه؛ هر دوره حداقل ۸ ساعت با سرفصل کامل و PDF.",
  name: "بسته آموزشی تحول دیجیتال و هوشمندسازی",
  hero: {
    title: "بسته آموزشی تحول دیجیتال و هوشمندسازی",
    lead: "۱۴ دوره‌ی عملی، هرکدام حداقل ۸ ساعت، به تفکیک نقش شغلی؛ از تصمیم مدیران ارشد تا اجرای پروژه‌ی هوش مصنوعی در تیم‌های فنی. سرفصل هر دوره کامل و قابل دانلود است.",
  },
  tracksHeading: "چهار مسیر، به تفکیک نقش شما در سازمان",
  pathsHeading: "مسیرهای پیشنهادی برای شروع",
  pathsLead: "اگر نمی‌خواهید همه‌ی دوره‌ها را بگیرید، این ترکیب‌ها را می‌شود برای یک گروه مشخص برگزار کرد.",
  pdfHeading: "سرفصل کامل بسته را دانلود کنید",
  pdfText: "همه‌ی دوره‌ها در یک فایل PDF، با سرفصل جلسه‌به‌جلسه، خروجی هر دوره و پیش‌نیازها.",
  faqHeading: "پرسش‌های رایج درباره‌ی بسته",
  faqs: [
    {
      q: "این بسته با دوره‌ی هوش مصنوعی سازمانی چه فرقی دارد؟",
      a: "صفحه‌ی دوره‌ی هوش مصنوعی سازمانی قالب‌های کلی برگزاری (۸ ساعته، ۱۶ ساعته و کارگاه مدیران) را معرفی می‌کند. این بسته سرفصل کامل ۱۴ دوره را به تفکیک نقش نشان می‌دهد تا بدانید هر گروه سازمان دقیقاً چه چیزی یاد می‌گیرد.",
    },
    {
      q: "آیا باید همه‌ی دوره‌ها را بگیریم؟",
      a: "نه. هر دوره مستقل قابل برگزاری است و مسیرهای پیشنهادی فقط ترکیب‌های رایج را نشان می‌دهند. ترکیب مناسب بعد از شناخت نیاز سازمان و نقش شرکت‌کنندگان مشخص می‌شود.",
    },
    {
      q: "مدت هر دوره چقدر است؟",
      a: "هر دوره حداقل ۸ ساعت است و مدت دقیق هر کدام در صفحه‌ی همان دوره آمده است. دوره‌های ۱۶ ساعته معمولاً در دو جلسه برگزار می‌شوند.",
    },
    {
      q: "کدام دوره‌ها پیش‌نیاز دارند؟",
      a: "پیش‌نیاز هر دوره زیر عنوان همان دوره نوشته شده است. بیشتر دوره‌های مسیر مدیران و کارشناسان پیش‌نیاز ندارند؛ دوره‌های فنی‌تر تیم‌های پروژه آشنایی اولیه با مفاهیم داده یا دوره‌های قبلی را می‌خواهند.",
    },
    {
      q: "دوره حضوری است یا آنلاین؟",
      a: "هر دو. دوره‌ها حضوری در سراسر ایران و آنلاین برگزار می‌شوند و تمرین‌ها روی کارهای واقعی سازمان انجام می‌شود.",
    },
    {
      q: "هزینه چقدر است؟",
      a: "هزینه به تعداد شرکت‌کنندگان، تعداد دوره‌ها و میزان سفارشی‌سازی بستگی دارد و عدد ثابتی اعلام نمی‌شود. بعد از یک گفت‌وگوی کوتاه درباره‌ی نیاز سازمان، پیشنهاد شفاف ارائه می‌شود.",
    },
  ],
  cta: {
    heading: "کدام مسیر به سازمان شما می‌خورد؟",
    text: "نقش شرکت‌کنندگان و هدف‌تان را بگویید تا ترکیب دوره‌ها را با هم مشخص کنیم",
    button: "رزرو جلسه مشاوره",
  },
};

export const getTrack = (slug: string): TrainingTrack | undefined => TRAINING_TRACKS.find((t) => t.slug === slug);
export const trackPath = (t: TrainingTrack) => `${HUB_PATH}/${t.slug}`;
export const coursesOf = (t: TrainingTrack): TrainingCourse[] =>
  t.courseIds.map((id) => TRAINING_COURSES.find((c) => c.id === id)).filter((c): c is TrainingCourse => !!c);
export const industryModule = () => TRAINING_COURSES.find((c) => c.trackId === 0);
// هر ۱۴ دوره‌ی بسته صفحه‌ی مستقل دارند؛ ماژول صنعتی اختیاری (trackId صفر) صفحه‌ی جدا ندارد.
export const hasStandalonePage = (c: TrainingCourse) => c.trackId !== 0;
export const trackOfCourse = (c: TrainingCourse) => TRAINING_TRACKS.find((t) => t.id === c.trackId);
export const coursePath = (c: TrainingCourse) => {
  const t = trackOfCourse(c);
  return t ? `${HUB_PATH}/${t.slug}/${c.slug}` : HUB_PATH;
};
export const getStandaloneCourse = (trackSlug: string, courseSlug: string): TrainingCourse | undefined =>
  TRAINING_COURSES.find((c) => hasStandalonePage(c) && c.slug === courseSlug && trackOfCourse(c)?.slug === trackSlug);
export const courseAnchor = (c: TrainingCourse) => `course-${c.id}`;
// دوره‌ی قبل و بعد در همان مسیر (برای دکمه‌های پیمایش صفحه‌ی دوره)
export function courseNeighbours(c: TrainingCourse): { prev?: TrainingCourse; next?: TrainingCourse } {
  const t = trackOfCourse(c);
  if (!t) return {};
  const list = coursesOf(t);
  const i = list.findIndex((x) => x.id === c.id);
  return { prev: i > 0 ? list[i - 1] : undefined, next: i >= 0 && i < list.length - 1 ? list[i + 1] : undefined };
}

export const fa = (n: number) => n.toLocaleString("fa-IR");

export function trainingCourseMarkdown(trackSlug: string, courseSlug: string): string | null {
  const c = getStandaloneCourse(trackSlug, courseSlug);
  if (!c) return null;
  const t = getTrack(trackSlug);
  return mdJoin([courseMarkdown(c, 1), t && mdLink(`همه‌ی دوره‌های ${t.name}`, trackPath(t))]);
}

function courseMarkdown(c: TrainingCourse, level: number) {
  const k = COURSE_COPY[c.id];
  return mdJoin([
    mdHeading(level, `${c.title} (${fa(c.hours)} ساعت)`),
    k && `**${k.tagline}**`,
    k?.summary,
    k && `**${TRAINING_FACTS.capacity.label}:** ${TRAINING_FACTS.capacity.value} · **${TRAINING_FACTS.tools.label}:** ${TRAINING_FACTS.tools.value} · **${TRAINING_FACTS.certificate.label}:** ${TRAINING_FACTS.certificate.value}`,
    k && `**${COURSE_PAGE_SECTIONS.benefits}:**`,
    k && mdList(k.benefits),
    `**مخاطب:** ${c.audience}`,
    `**پیش‌نیاز:** ${c.prereq}`,
    c.goal,
    "**خروجی دوره:**",
    mdList(c.outputs),
    ...c.sessions.flatMap((s, i) => [
      mdHeading(level + 1, `جلسه ${fa(i + 1)}: ${s.title}`),
      mdList(s.topics),
      `**تمرین:** ${s.activity}`,
    ]),
    c.note,
    mdLink("دانلود PDF همین دوره", c.pdf),
  ]);
}

export function trainingPackageMarkdown() {
  const p = trainingPackage;
  return mdJoin([
    mdHeading(1, p.hero.title),
    p.hero.lead,
    mdHeading(2, p.tracksHeading),
    mdList(
      TRAINING_TRACKS.map(
        (t) => `${mdLink(t.name, trackPath(t))}: ${t.goal} (${fa(t.totalHours)} ساعت، ${fa(t.courseIds.length)} دوره)`,
      ),
    ),
    mdHeading(2, p.pathsHeading),
    mdList(TRAINING_PATHS.map((x) => `${x.name}: ${x.courses}، ${fa(x.hours)} ساعت`)),
    mdLink("دانلود سرفصل کامل بسته (PDF)", TRAINING_FULL_PDF),
    mdHeading(2, p.faqHeading),
    mdFaq(p.faqs),
  ]);
}

export function trainingTrackMarkdown(slug: string): string | null {
  const t = getTrack(slug);
  if (!t) return null;
  const mod = industryModule();
  return mdJoin([
    mdHeading(1, `${t.name}: ${t.headline}`),
    `${t.goal}`,
    `**مخاطب:** ${t.audience}`,
    `**مجموع:** ${fa(t.totalHours)} ساعت در ${fa(t.courseIds.length)} دوره`,
    ...coursesOf(t).map((c) => courseMarkdown(c, 2)),
    mod && `ماژول اختیاری قابل افزودن: ${mod.title}`,
    mdLink("همه‌ی مسیرهای بسته", HUB_PATH),
  ]);
}
