// کلاس‌های رنگ بخش دوره‌ها. مقادیر دقیقاً همان lib/content/training/palette.json است
// (کنتراست همه‌ی جفت‌ها: node scripts/training-contrast.mjs). کلاس‌ها باید به‌صورت متن کامل نوشته شوند تا Tailwind آن‌ها را بسازد.
// چیزی به tailwind.config یا globals.css اضافه نشده است.

export type GroundKey = "canvas" | "mint" | "ink" | "blue" | "forest" | "mintTrack";

export type Theme = {
  bg: string;
  heading: string;
  body: string;
  muted: string;
  accent: string;
  primary: string;
  secondary: string;
  // زمینه‌ی پنل‌های داخلی (یک پله‌ی رنگ)
  panel: string;
  focus: string;
};

// زمینه‌های روشن در حالت تاریک تیره می‌شوند و همان قاعده‌ی دکمه‌ی زمینه‌ی تیره را می‌گیرند.
const LIGHT_TEXT = {
  heading: "text-[#0A2540] dark:text-white",
  body: "text-[#0A2540]/[0.86] dark:text-white/90",
  muted: "text-[#0A2540]/[0.72] dark:text-white/70",
  accent: "text-[#0F4C81] dark:text-brand-200",
};
const DARK_TEXT = {
  heading: "text-white",
  body: "text-white/90",
  muted: "text-white/70",
  accent: "text-brand-200",
};

const BTN = "border-2";
// روی زمینه‌ی روشن: اصلی آبی با متن سفید؛ ثانویه نعنایی-۱۰۰ با متن آبی و حاشیه‌ی آبی
const LIGHT_PRIMARY = `${BTN} border-transparent bg-[#0F4C81] text-white dark:bg-[#00C389] dark:text-[#0A2540]`;
const LIGHT_SECONDARY = `${BTN} border-[#0F4C81] bg-brand-100 text-[#0F4C81] dark:border-transparent dark:bg-white dark:text-[#0A2540]`;
// روی زمینه‌ی نعنایی، ثانویه سفید است تا از زمینه جدا شود
const MINT_SECONDARY = `${BTN} border-[#0F4C81] bg-white text-[#0F4C81] dark:border-transparent dark:bg-white dark:text-[#0A2540]`;
// روی زمینه‌ی تیره: اصلی سبز برند با متن مرکب؛ ثانویه سفید با متن مرکب
const DARK_PRIMARY = `${BTN} border-transparent bg-[#00C389] text-[#0A2540]`;
const DARK_SECONDARY = `${BTN} border-transparent bg-white text-[#0A2540]`;

const LIGHT_FOCUS = "focus-visible:outline-[#0F4C81] dark:focus-visible:outline-white";
const DARK_FOCUS = "focus-visible:outline-white";

export const THEMES: Record<GroundKey, Theme> = {
  canvas: {
    bg: "bg-white dark:bg-brand-900",
    ...LIGHT_TEXT,
    primary: LIGHT_PRIMARY,
    secondary: LIGHT_SECONDARY,
    panel: "bg-brand-50 dark:bg-[#0A2540]",
    focus: LIGHT_FOCUS,
  },
  mint: {
    bg: "bg-brand-50 dark:bg-[#0A2540]",
    ...LIGHT_TEXT,
    primary: LIGHT_PRIMARY,
    secondary: MINT_SECONDARY,
    panel: "bg-white dark:bg-brand-900",
    focus: LIGHT_FOCUS,
  },
  ink: {
    bg: "bg-[#0A2540]",
    ...DARK_TEXT,
    primary: DARK_PRIMARY,
    secondary: DARK_SECONDARY,
    panel: "bg-[#0F4C81]",
    focus: DARK_FOCUS,
  },
  blue: {
    bg: "bg-[#0F4C81]",
    ...DARK_TEXT,
    primary: DARK_PRIMARY,
    secondary: DARK_SECONDARY,
    panel: "bg-[#0A2540]",
    focus: DARK_FOCUS,
  },
  forest: {
    bg: "bg-brand-800",
    ...DARK_TEXT,
    primary: DARK_PRIMARY,
    secondary: DARK_SECONDARY,
    panel: "bg-brand-900",
    focus: DARK_FOCUS,
  },
  // مسیر تیم‌های پروژه در حالت تاریک هم روشن می‌ماند تا هویتش با بقیه‌ی مسیرها یکی نشود
  mintTrack: {
    bg: "bg-brand-50",
    heading: "text-[#0F4C81]",
    body: "text-[#0A2540]/[0.86]",
    muted: "text-[#0A2540]/[0.72]",
    accent: "text-[#0F4C81]",
    primary: `${BTN} border-transparent bg-[#0F4C81] text-white`,
    secondary: `${BTN} border-[#0F4C81] bg-white text-[#0F4C81]`,
    panel: "bg-white",
    focus: "focus-visible:outline-[#0F4C81]",
  },
};

// رنگ هویت هر مسیر (کلید: slug مسیر)
export const TRACK_GROUND: Record<string, GroundKey> = {
  "ai-for-senior-managers": "ink",
  "ai-for-managers-and-heads": "blue",
  "ai-for-experts": "forest",
  "ai-project-teams": "mintTrack",
};
export const trackTheme = (slug: string) => THEMES[TRACK_GROUND[slug] ?? "ink"];

// رنگ‌های خام برای تصویرسازی SVG (همان palette.json)
export const HEX = {
  ink: "#0A2540",
  blue: "#0F4C81",
  green: "#00C389",
  green50: "#E6FAF2",
  green100: "#CCF5E6",
  green200: "#99EBCC",
  green300: "#66E0B3",
  green700: "#007553",
  green800: "#004E37",
  green900: "#00271C",
  white: "#FFFFFF",
};

// پایه‌ی همه‌ی دکمه‌ها: قرص گرد، حداقل ۴۸px، بازخورد با transform
export const BUTTON_BASE =
  "inline-flex min-h-12 w-fit cursor-pointer items-center justify-center gap-2 rounded-full px-7 py-3 text-base font-bold transition-transform duration-200 hover:-translate-y-0.5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 motion-reduce:transform-none";

export const button = (theme: Theme, kind: "primary" | "secondary") => `${BUTTON_BASE} ${theme[kind]} ${theme.focus}`;
