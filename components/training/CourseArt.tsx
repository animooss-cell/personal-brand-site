import Image from "next/image";
import type { TrainingCourse } from "@/lib/content/training/package-data";
import { HEX, TRACK_GROUND } from "@/components/training/palette";

// تصویر شاخص هر دوره‌ی بسته: زمینه به رنگ هویت مسیر، عنوان دوره و aiabed.ir به‌صورت متن واقعی SVG با فونت Vazirmatn،
// و یک نقش تخت که از سرفصل یا خروجی همان دوره آمده است. با prop `image` می‌شود عکس یا PNG واقعی را جایگزین کرد.

type Pal = {
  bg: string;
  title: string;
  site: string;
  fg: string;
  soft: string;
  accent: string;
  panel: string;
};

// inverse: برای وقتی تصویر روی زمینه‌ای به همان رنگ مسیر می‌نشیند (هیروی صفحه‌ی دوره)؛ زمینه‌ی تصویر یک پله عوض می‌شود.
function palette(trackSlug: string, inverse = false): Pal {
  const dark = (bg: string, panel: string): Pal => ({
    bg,
    title: HEX.white,
    site: HEX.green200,
    fg: HEX.white,
    soft: HEX.green200,
    accent: HEX.green,
    panel,
  });
  switch (TRACK_GROUND[trackSlug]) {
    case "blue":
      return inverse ? dark(HEX.ink, HEX.blue) : dark(HEX.blue, HEX.ink);
    case "forest":
      return inverse
        ? dark(HEX.green900, HEX.green800)
        : dark(HEX.green800, HEX.green900);
    case "mintTrack":
      return {
        bg: inverse ? HEX.white : HEX.green50,
        title: HEX.blue,
        site: HEX.green800,
        fg: HEX.blue,
        soft: HEX.green200,
        accent: HEX.green,
        panel: inverse ? HEX.green50 : HEX.white,
      };
    default:
      return inverse ? dark(HEX.blue, HEX.ink) : dark(HEX.ink, HEX.blue);
  }
}

// شکستن عنوان به چند خط بر اساس کلمه‌ها (SVG خودش متن را نمی‌شکند)
function wrap(text: string, max = 24): string[] {
  const lines: string[] = [];
  let line = "";
  // عبارت داخل پرانتز، مثل «(Use Case)»، یک واحد حساب می‌شود و نمی‌شکند
  const words: string[] = [];
  for (const w of text.split(" ")) {
    const last = words[words.length - 1];
    if (last && last.includes("(") && !last.includes(")"))
      words[words.length - 1] = `${last} ${w}`;
    else words.push(w);
  }
  for (const w of words) {
    if (line && (line + " " + w).length > max) {
      lines.push(line);
      line = w;
    } else line = line ? `${line} ${w}` : w;
  }
  if (line) lines.push(line);
  return lines.slice(0, 3);
}

const Line = ({
  x,
  y,
  w,
  f,
  h = 12,
}: {
  x: number;
  y: number;
  w: number;
  f: string;
  h?: number;
}) => <rect x={x} y={y} width={w} height={h} rx={h / 2} fill={f} />;

// نقش هر دوره؛ ناحیه‌ی نقش: x از ۴۰ تا ۶۰۰، y از ۲۰۰ تا ۴۲۰
const MOTIFS: Record<number, { desc: string; draw: (p: Pal) => JSX.Element }> =
  {
    1: {
      desc: "ماتریس دوبه‌دوی فرصت و تهدید با یک خانه‌ی برجسته و یک خانه‌ی ضربدر خورده، کنار نقشه‌ی راه سه‌مرحله‌ای",
      draw: (p) => (
        <>
          {[
            [360, 210],
            [480, 210],
            [360, 320],
            [480, 320],
          ].map(([x, y], i) => (
            <rect
              key={i}
              x={x}
              y={y}
              width="104"
              height="96"
              rx="16"
              fill={i === 0 ? p.accent : p.panel}
            />
          ))}
          <path
            d="M512 352 l40 40 M552 352 l-40 40"
            stroke={p.soft}
            strokeWidth="10"
            strokeLinecap="round"
          />
          <rect x="404" y="224" width="6" height="54" rx="3" fill={p.bg} />
          <path d="M410 226 h30 l-8 12 l8 12 h-30 z" fill={p.bg} />
          <path
            d="M70 330 H300"
            stroke={p.soft}
            strokeWidth="6"
            strokeLinecap="round"
          />
          {[90, 185, 280].map((x, i) => (
            <circle
              key={x}
              cx={x}
              cy="330"
              r={i === 2 ? 26 : 20}
              fill={i === 2 ? p.accent : p.fg}
            />
          ))}
        </>
      ),
    },
    2: {
      desc: "ستون‌های هزینه با یک خط بازگشت سرمایه‌ی رو به بالا و ستونی از سکه",
      draw: (p) => (
        <>
          {[
            [340, 80],
            [400, 120],
            [460, 150],
            [520, 190],
          ].map(([x, h], i) => (
            <rect
              key={x}
              x={x}
              y={420 - h}
              width="44"
              height={h}
              rx="10"
              fill={i === 3 ? p.accent : p.panel}
            />
          ))}
          <path
            d="M340 330 L410 300 L470 270 L560 210"
            stroke={p.fg}
            strokeWidth="8"
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
          />
          <path
            d="M540 206 L564 208 L558 232"
            stroke={p.fg}
            strokeWidth="8"
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
          />
          {[0, 1, 2, 3].map((i) => (
            <ellipse
              key={i}
              cx="150"
              cy={400 - i * 30}
              rx="80"
              ry="22"
              fill={i === 3 ? p.accent : p.soft}
            />
          ))}
        </>
      ),
    },
    3: {
      desc: "نقطه‌های پراکنده‌ی مسئله که از یک قیف می‌گذرند و به یک کارت مورد کاربردی می‌رسند",
      draw: (p) => (
        <>
          {[
            [470, 230],
            [540, 260],
            [500, 300],
            [570, 330],
            [450, 360],
            [520, 390],
          ].map(([x, y], i) => (
            <circle key={i} cx={x} cy={y} r="14" fill={i % 2 ? p.soft : p.fg} />
          ))}
          <path d="M420 230 L320 290 L320 350 L420 410 Z" fill={p.panel} />
          <rect
            x="60"
            y="240"
            width="220"
            height="150"
            rx="20"
            fill={p.accent}
          />
          <Line x={84} y={266} w={140} f={p.bg} />
          <Line x={84} y={296} w={172} f={p.bg} />
          <Line x={84} y={326} w={110} f={p.bg} />
          <Line x={84} y={356} w={150} f={p.bg} />
        </>
      ),
    },
    4: {
      desc: "یک سند با خط‌های متن و حباب گفت‌وگو با یک ستاره‌ی کوچک، نشانه‌ی کمک هوش مصنوعی در نوشتن",
      draw: (p) => (
        <>
          <rect
            x="330"
            y="200"
            width="230"
            height="220"
            rx="20"
            fill={p.panel}
          />
          {[230, 262, 294, 326, 358].map((y, i) => (
            <Line
              key={y}
              x={356}
              y={y}
              w={i === 4 ? 110 : 178}
              f={i === 0 ? p.accent : p.soft}
            />
          ))}
          <path
            d="M70 230 h200 a20 20 0 0 1 20 20 v90 a20 20 0 0 1 -20 20 h-120 l-40 34 v-34 h-40 a20 20 0 0 1 -20 -20 v-90 a20 20 0 0 1 20 -20 z"
            fill={p.accent}
          />
          <path
            d="M170 255 l10 28 l28 10 l-28 10 l-10 28 l-10 -28 l-28 -10 l28 -10 z"
            fill={p.bg}
          />
        </>
      ),
    },
    5: {
      desc: "داشبورد با یک نشانگر نیم‌دایره، ستون‌های کوچک و کارت‌های شاخص",
      draw: (p) => (
        <>
          <rect
            x="60"
            y="200"
            width="540"
            height="220"
            rx="22"
            fill={p.panel}
          />
          <path
            d="M410 370 a90 90 0 0 1 180 0"
            stroke={p.soft}
            strokeWidth="22"
            fill="none"
          />
          <path
            d="M410 370 a90 90 0 0 1 120 -85"
            stroke={p.accent}
            strokeWidth="22"
            fill="none"
          />
          <path
            d="M500 370 L540 306"
            stroke={p.fg}
            strokeWidth="8"
            strokeLinecap="round"
          />
          {[
            [90, 60],
            [130, 100],
            [170, 80],
            [210, 130],
            [250, 110],
          ].map(([x, h], i) => (
            <rect
              key={x}
              x={x}
              y={390 - h}
              width="28"
              height={h}
              rx="8"
              fill={i === 3 ? p.accent : p.soft}
            />
          ))}
          <rect
            x="300"
            y="226"
            width="80"
            height="44"
            rx="12"
            fill={p.accent}
          />
          <rect x="300" y="282" width="80" height="44" rx="12" fill={p.soft} />
        </>
      ),
    },
    6: {
      desc: "پاکت نامه‌ای که با کمک هوش مصنوعی نوشته شده، کنار تقویم کاری با روزهای علامت‌خورده",
      draw: (p) => (
        <>
          <rect
            x="330"
            y="220"
            width="260"
            height="180"
            rx="20"
            fill={p.panel}
          />
          <path
            d="M342 236 L460 318 L578 236"
            stroke={p.soft}
            strokeWidth="10"
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
          />
          <circle cx="460" cy="318" r="26" fill={p.accent} />
          <path
            d="M460 302 l5 11 l11 5 l-11 5 l-5 11 l-5 -11 l-11 -5 l11 -5 z"
            fill={p.bg}
          />
          <rect x="60" y="210" width="220" height="200" rx="20" fill={p.fg} />
          <rect
            x="60"
            y="210"
            width="220"
            height="50"
            rx="20"
            fill={p.accent}
          />
          <rect x="60" y="240" width="220" height="20" fill={p.accent} />
          {Array.from({ length: 12 }).map((_, i) => (
            <circle
              key={i}
              cx={92 + (i % 4) * 52}
              cy={292 + Math.floor(i / 4) * 40}
              r="11"
              fill={[1, 6, 8].includes(i) ? p.accent : p.soft}
            />
          ))}
        </>
      ),
    },
    7: {
      desc: "پنجره‌ی پرامپت با بلوک‌های رنگی نقش، زمینه، وظیفه و قالب، و یک پیکان چرخشی برای بهبود پرامپت",
      draw: (p) => (
        <>
          <rect
            x="260"
            y="200"
            width="340"
            height="220"
            rx="22"
            fill={p.panel}
          />
          <rect x="260" y="200" width="340" height="40" rx="20" fill={p.fg} />
          <rect x="260" y="220" width="340" height="20" fill={p.fg} />
          {[
            [260, 160, p.accent],
            [306, 220, p.soft],
            [352, 120, p.soft],
            [380, 190, p.accent],
          ].map(([y, w, f], i) => (
            <Line
              key={i}
              x={560 - (w as number)}
              y={y as number}
              w={w as number}
              f={f as string}
              h={16}
            />
          ))}
          <path
            d="M180 260 a70 70 0 1 0 20 50"
            stroke={p.accent}
            strokeWidth="14"
            strokeLinecap="round"
            fill="none"
          />
          <path
            d="M168 238 L184 262 L156 270"
            stroke={p.accent}
            strokeWidth="14"
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
          />
        </>
      ),
    },
    8: {
      desc: "جدول داده، نمودار پراکندگی نقطه‌ها و یک ذره‌بین روی داده",
      draw: (p) => (
        <>
          <rect
            x="360"
            y="200"
            width="230"
            height="220"
            rx="20"
            fill={p.panel}
          />
          {[0, 1, 2, 3, 4].map((r) =>
            [0, 1, 2].map((c) => (
              <rect
                key={`${r}${c}`}
                x={380 + c * 70}
                y={218 + r * 40}
                width="56"
                height="24"
                rx="8"
                fill={r === 0 ? p.accent : p.soft}
              />
            )),
          )}
          {[
            [90, 380],
            [130, 350],
            [160, 360],
            [200, 310],
            [240, 300],
            [270, 260],
            [300, 250],
          ].map(([x, y], i) => (
            <circle
              key={i}
              cx={x}
              cy={y}
              r="10"
              fill={i > 4 ? p.accent : p.fg}
            />
          ))}
          <circle
            cx="250"
            cy="330"
            r="46"
            fill="none"
            stroke={p.fg}
            strokeWidth="12"
          />
          <path
            d="M282 362 L322 402"
            stroke={p.fg}
            strokeWidth="16"
            strokeLinecap="round"
          />
        </>
      ),
    },
    9: {
      desc: "چرخ‌دنده و ساعت کنار ردیفی از کارت‌های کار که روی یک پیکان جلو می‌روند",
      draw: (p) => (
        <>
          <g transform="translate(480 300)">
            {Array.from({ length: 8 }).map((_, i) => (
              <rect
                key={i}
                x="-12"
                y="-82"
                width="24"
                height="30"
                rx="6"
                fill={p.accent}
                transform={`rotate(${i * 45})`}
              />
            ))}
            <circle r="62" fill={p.accent} />
            <circle r="26" fill={p.bg} />
          </g>
          <circle cx="330" cy="250" r="40" fill={p.panel} />
          <path
            d="M330 226 V250 L348 262"
            stroke={p.fg}
            strokeWidth="8"
            strokeLinecap="round"
            fill="none"
          />
          {[60, 140, 220].map((x, i) => (
            <rect
              key={x}
              x={x}
              y="340"
              width="64"
              height="50"
              rx="12"
              fill={i === 0 ? p.soft : p.panel}
            />
          ))}
          <path
            d="M60 410 H300"
            stroke={p.fg}
            strokeWidth="8"
            strokeLinecap="round"
          />
          <path
            d="M80 396 L58 410 L80 424"
            stroke={p.fg}
            strokeWidth="8"
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
          />
        </>
      ),
    },
    10: {
      desc: "خط زمانی پایلوت با نقطه‌های عطف، کارت هر مرحله و پرچم تصمیم در پایان",
      draw: (p) => (
        <>
          <path
            d="M580 330 H110"
            stroke={p.soft}
            strokeWidth="8"
            strokeLinecap="round"
          />
          {[560, 430, 300].map((x, i) => (
            <g key={x}>
              <rect
                x={x - 54}
                y={i % 2 ? 350 : 220}
                width="108"
                height="70"
                rx="16"
                fill={p.panel}
              />
              <Line x={x - 36} y={i % 2 ? 368 : 238} w={72} f={p.soft} />
              <Line x={x - 36} y={i % 2 ? 392 : 262} w={48} f={p.soft} />
              <circle cx={x} cy="330" r="18" fill={p.fg} />
            </g>
          ))}
          <circle cx="140" cy="330" r="26" fill={p.accent} />
          <rect x="136" y="216" width="8" height="114" rx="4" fill={p.fg} />
          <path d="M136 220 h-64 l14 22 l-14 22 h64 z" fill={p.accent} />
        </>
      ),
    },
    11: {
      desc: "ردیفی از توکن‌ها داخل کروشه‌ی پنجره‌ی زمینه که به بلوک مدل زبانی می‌رسند",
      draw: (p) => (
        <>
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <rect
              key={i}
              x={340 + (i % 3) * 84}
              y={i < 3 ? 220 : 270}
              width="70"
              height="36"
              rx="18"
              fill={i === 2 ? p.accent : p.soft}
            />
          ))}
          <path
            d="M600 200 h12 v110 h-12 M332 200 h-12 v110 h12"
            stroke={p.fg}
            strokeWidth="6"
            fill="none"
            strokeLinecap="round"
          />
          <rect
            x="80"
            y="230"
            width="190"
            height="170"
            rx="24"
            fill={p.panel}
          />
          {[
            [130, 280],
            [220, 280],
            [130, 350],
            [220, 350],
            [175, 315],
          ].map(([x, y], i) => (
            <circle
              key={i}
              cx={x}
              cy={y}
              r="14"
              fill={i === 4 ? p.accent : p.fg}
            />
          ))}
          <path
            d="M320 330 H286"
            stroke={p.fg}
            strokeWidth="8"
            strokeLinecap="round"
          />
          <path
            d="M302 316 L284 330 L302 344"
            stroke={p.fg}
            strokeWidth="8"
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
          />
        </>
      ),
    },
    12: {
      desc: "دسته‌ای از اسناد که به نقطه‌های برداری تبدیل می‌شوند و حباب پاسخی که به منبع سنجاق شده است",
      draw: (p) => (
        <>
          {[0, 1, 2].map((i) => (
            <rect
              key={i}
              x={470 - i * 16}
              y={210 + i * 18}
              width="120"
              height="150"
              rx="14"
              fill={i === 2 ? p.panel : p.soft}
            />
          ))}
          {Array.from({ length: 9 }).map((_, i) => (
            <circle
              key={i}
              cx={290 + (i % 3) * 36}
              cy={260 + Math.floor(i / 3) * 36}
              r="10"
              fill={i === 4 ? p.accent : p.fg}
            />
          ))}
          <path
            d="M70 230 h150 a18 18 0 0 1 18 18 v86 a18 18 0 0 1 -18 18 h-96 l-34 30 v-30 h-20 a18 18 0 0 1 -18 -18 v-86 a18 18 0 0 1 18 -18 z"
            fill={p.accent}
          />
          <Line x={96} y={262} w={110} f={p.bg} />
          <Line x={96} y={292} w={80} f={p.bg} />
          <circle cx="210" cy="320" r="14" fill={p.bg} />
          <path
            d="M210 334 v20"
            stroke={p.bg}
            strokeWidth="6"
            strokeLinecap="round"
          />
        </>
      ),
    },
    13: {
      desc: "یک ایجنت در مرکز که به سه ابزار وصل است و یک نقطه‌ی تأیید انسانی با تیک",
      draw: (p) => (
        <>
          <g stroke={p.soft} strokeWidth="6" strokeLinecap="round">
            <path d="M440 310 L540 230" />
            <path d="M440 310 L560 330" />
            <path d="M440 310 L520 410" />
            <path d="M440 310 L250 310" />
          </g>
          <circle cx="440" cy="310" r="52" fill={p.accent} />
          <circle cx="440" cy="310" r="20" fill={p.bg} />
          {[
            [540, 230],
            [560, 330],
            [520, 410],
          ].map(([x, y]) => (
            <rect
              key={`${x}${y}`}
              x={x - 24}
              y={y - 24}
              width="48"
              height="48"
              rx="12"
              fill={p.soft}
            />
          ))}
          <circle cx="160" cy="270" r="26" fill={p.fg} />
          <rect x="118" y="304" width="84" height="64" rx="32" fill={p.fg} />
          <circle cx="236" cy="250" r="22" fill={p.accent} />
          <path
            d="M226 250 l8 8 l14 -16"
            stroke={p.bg}
            strokeWidth="6"
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
          />
        </>
      ),
    },
    14: {
      desc: "سیبل با دایره‌های هم‌مرکز و پیکانی در مرکز آن، کنار چک‌لیست آزمون",
      draw: (p) => (
        <>
          <rect
            x="380"
            y="200"
            width="210"
            height="220"
            rx="20"
            fill={p.panel}
          />
          {[230, 280, 330, 380].map((y, i) => (
            <g key={y}>
              <rect
                x="548"
                y={y - 4}
                width="24"
                height="24"
                rx="6"
                fill={i < 3 ? p.accent : p.soft}
              />
              <Line x={404} y={y} w={124} f={p.soft} />
            </g>
          ))}
          {[104, 76, 48, 20].map((r, i) => (
            <circle
              key={r}
              cx="190"
              cy="314"
              r={r}
              fill={[p.soft, p.bg, p.fg, p.accent][i]}
            />
          ))}
          <path
            d="M190 314 L322 206"
            stroke={p.fg}
            strokeWidth="8"
            strokeLinecap="round"
          />
          <path
            d="M322 206 l-4 26 M322 206 l-26 4"
            stroke={p.fg}
            strokeWidth="8"
            strokeLinecap="round"
          />
        </>
      ),
    },
  };

export const courseArtAlt = (c: TrainingCourse) =>
  `${c.title}: ${MOTIFS[c.id]?.desc ?? "تصویر شاخص دوره"}`;

type Props = {
  course: TrainingCourse;
  trackSlug: string;
  image?: string;
  alt?: string;
  sizes?: string;
  priority?: boolean;
  className?: string;
  // زمینه‌ی تصویر یک پله عوض شود (برای نشستن روی زمینه‌ی هم‌رنگ مسیر)
  inverse?: boolean;
  // بدون عنوان روی تصویر؛ برای جایی که عنوان کنار تصویر به‌صورت H1 آمده است
  bare?: boolean;
  // قاب ۱۶:۹ برای تصویر شاخص دوره در سیستم عادی دوره‌ها (کارت و صفحه‌ی /services/courses/[slug])
  wide?: boolean;
};

export default function CourseArt({
  course,
  trackSlug,
  image,
  alt,
  sizes = "(min-width: 1024px) 50vw, 100vw",
  priority,
  className = "",
  inverse = false,
  bare = false,
  wide = false,
}: Props) {
  const label = alt ?? courseArtAlt(course);
  const p = palette(trackSlug, inverse);
  const motif = MOTIFS[course.id];
  const lines = wrap(course.title, wide ? 34 : 24);
  // قاب ۱۶:۹ همان نقش و عنوان را دارد؛ نقش کمی به راست می‌رود تا در میانه‌ی قاب پهن بنشیند
  const W = wide ? 854 : 640;
  const motifShift = wide ? "translate(107 0)" : bare ? "translate(0 -70)" : undefined;
  return (
    <div className={`relative ${wide ? "aspect-video" : "aspect-[4/3]"} overflow-hidden ${className}`}>
      {image ? (
        <Image
          src={image}
          alt={label}
          fill
          sizes={sizes}
          priority={priority}
          className="object-cover"
        />
      ) : (
        <svg
          viewBox={`0 0 ${W} 480`}
          role="img"
          aria-label={label}
          className="absolute inset-0 h-full w-full"
          preserveAspectRatio="xMidYMid slice"
        >
          <rect width={W} height="480" fill={p.bg} />
          {!bare && (
            <g
              fontFamily="var(--font-vazirmatn), Tahoma, sans-serif"
              direction="rtl"
              textAnchor="start"
            >
              {lines.map((l, i) => (
                <text
                  key={i}
                  x={W - 40}
                  y={70 + i * 44}
                  fontSize="32"
                  fontWeight="900"
                  fill={p.title}
                >
                  {l}
                </text>
              ))}
            </g>
          )}
          {/* بدون عنوان، نقش در میانه‌ی قاب می‌نشیند */}
          <g transform={motifShift}>
            {motif?.draw(p)}
          </g>
          <text
            x="40"
            y="458"
            fontFamily="var(--font-vazirmatn), Tahoma, sans-serif"
            fontSize="18"
            fontWeight="700"
            fill={p.site}
            direction="ltr"
            textAnchor="start"
          >
            aiabed.ir
          </text>
        </svg>
      )}
    </div>
  );
}
