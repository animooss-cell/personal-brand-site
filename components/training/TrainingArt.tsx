import Image from "next/image";

// تصویرسازی‌های تخت بسته‌ی آموزش سازمانی (هیرو و چهار مسیر). همه با یک زبان گرافیکی:
// زمینه‌ی نعنایی، شکل‌های گرد تخت، بدون خط دور، بدون گرادیان و بدون سایه، فقط در رنگ‌های برند.
// هر وقت عکس یا PNG واقعی آماده شد، کافی است prop `image` را بدهید تا به‌جای SVG با next/image نمایش داده شود.

const INK = "#0A2540";
const BLUE = "#0F4C81";
const GREEN = "#00C389";
const DEEP = "#007553";
const MINT = "#E6FAF2";
const MINT2 = "#B8EFD9";
const WHITE = "#FFFFFF";

export type TrainingArtKey = "package" | "senior" | "managers" | "experts" | "teams";

export const TRAINING_ART_ALT: Record<TrainingArtKey, string> = {
  package:
    "نمودار سازمانی تخت با چهار لایه: یک نقطه‌ی سبز در بالا برای مدیران ارشد، دو نقطه برای مدیران و سرپرستان، سه نقطه برای کارشناسان و یک لایه‌ی پهن برای تیم‌های پروژه، همه با خط به هم وصل",
  senior:
    "نقشه‌ی تصمیم: سه مسیر از یک نقطه‌ی شروع جدا می‌شوند؛ دو مسیر آبی به بن‌بست می‌رسند و یک مسیر سبز به پرچم مقصد می‌رسد، با یک قطب‌نما در گوشه",
  managers:
    "جریان کار تیم: سه عضو تیم بالای سه ستون کار ایستاده‌اند و یک پیکان کارها را از ستون راست تا ستون چپ جلو می‌برد، جایی که کارهای انجام‌شده سبز شده‌اند",
  experts:
    "ابزار و داده: یک پنجره‌ی نرم‌افزار با خطوط یک پرامپت، یک نمودار میله‌ای سبز و آبی و یک ذره‌بین روی جدول داده",
  teams:
    "معماری و اتصال‌ها: سه لایه‌ی سیستم شامل پایگاه داده در پایین، بلوک مدل در وسط و سه اپلیکیشن در بالا که با خطوط و گره‌ها به هم وصل شده‌اند و یک مسیر سبز از داده تا اپلیکیشن را نشان می‌دهد",
};

// تصویر شاخص هر مسیر بسته بر اساس slug مسیر در lib/content/training/package-data.ts
export const TRACK_ART: Record<string, TrainingArtKey> = {
  "ai-for-senior-managers": "senior",
  "ai-for-managers-and-heads": "managers",
  "ai-for-experts": "experts",
  "ai-project-teams": "teams",
};

function Person({ x, y, fill }: { x: number; y: number; fill: string }) {
  return (
    <g>
      <circle cx={x} cy={y} r={22} fill={fill} />
      <rect x={x - 34} y={y + 30} width={68} height={52} rx={26} fill={fill} />
    </g>
  );
}

function PackageArt() {
  // لایه‌های نقش در سازمان، از بالا به پایین
  const row2 = [220, 420];
  const row3 = [160, 320, 480];
  return (
    <>
      <rect width="640" height="480" fill={MINT} />
      <g stroke={DEEP} strokeWidth="6" strokeLinecap="round" fill="none">
        {row2.map((x) => (
          <path key={x} d={`M320 120 V150 H${x} V190`} />
        ))}
        {row3.map((x, i) => (
          <path key={x} d={`M${row2[i < 2 ? 0 : 1]} 240 V262 H${x} V292`} />
        ))}
        {row3.map((x) => (
          <path key={`b${x}`} d={`M${x} 336 V372`} />
        ))}
      </g>
      <circle cx="320" cy="92" r="36" fill={GREEN} />
      <path d="M308 72 V112 M308 74 H336 L328 84 L336 94 H308" stroke={INK} strokeWidth="6" strokeLinejoin="round" fill="none" />
      {row2.map((x) => (
        <circle key={x} cx={x} cy="214" r="28" fill={BLUE} />
      ))}
      {row3.map((x) => (
        <circle key={x} cx={x} cy="314" r="24" fill={INK} />
      ))}
      <rect x="96" y="372" width="448" height="52" rx="26" fill={DEEP} />
      {[160, 240, 320, 400, 480].map((x) => (
        <circle key={x} cx={x} cy="398" r="9" fill={MINT} />
      ))}
    </>
  );
}

function SeniorArt() {
  return (
    <>
      <rect width="640" height="480" fill={MINT} />
      {/* زمین نقشه */}
      {[
        [40, 40, 170, 120],
        [230, 40, 200, 90],
        [460, 40, 140, 150],
        [40, 190, 120, 130],
        [190, 160, 240, 110],
        [460, 220, 140, 100],
        [40, 350, 250, 90],
        [320, 300, 280, 140],
      ].map(([x, y, w, h], i) => (
        <rect key={i} x={x} y={y} width={w} height={h} rx="18" fill={MINT2} />
      ))}
      {/* دو مسیر بن‌بست */}
      <path d="M520 400 C 470 330, 400 330, 360 250 S 300 140, 250 120" stroke={BLUE} strokeWidth="12" strokeLinecap="round" fill="none" strokeDasharray="2 26" />
      <circle cx="250" cy="120" r="16" fill={BLUE} />
      <path d="M520 400 C 560 320, 600 280, 560 190" stroke={BLUE} strokeWidth="12" strokeLinecap="round" fill="none" strokeDasharray="2 26" />
      <circle cx="560" cy="190" r="16" fill={BLUE} />
      {/* مسیر انتخاب‌شده */}
      <path d="M520 400 C 420 410, 320 380, 250 300 S 150 200, 130 150" stroke={GREEN} strokeWidth="16" strokeLinecap="round" fill="none" />
      <circle cx="520" cy="400" r="22" fill={INK} />
      <circle cx="520" cy="400" r="8" fill={MINT} />
      {/* پرچم مقصد */}
      <rect x="122" y="70" width="10" height="86" rx="5" fill={INK} />
      <path d="M132 72 H192 L176 94 L192 116 H132 Z" fill={GREEN} />
      {/* قطب‌نما */}
      <circle cx="560" cy="80" r="44" fill={WHITE} />
      <path d="M560 46 L572 80 L560 114 L548 80 Z" fill={INK} />
      <path d="M560 46 L572 80 H548 Z" fill={GREEN} />
      <circle cx="560" cy="80" r="6" fill={WHITE} />
    </>
  );
}

function ManagersArt() {
  const cols = [70, 250, 430];
  return (
    <>
      <rect width="640" height="480" fill={MINT} />
      {/* سه عضو تیم */}
      {cols.map((x, i) => (
        <Person key={x} x={x + 70} y={60} fill={i === 1 ? DEEP : BLUE} />
      ))}
      {/* سه ستون کار */}
      {cols.map((x) => (
        <rect key={x} x={x} y="160" width="140" height="280" rx="22" fill={WHITE} />
      ))}
      {/* جریان کار از راست به چپ: ستون راست کارهای تازه، ستون چپ کارهای انجام‌شده */}
      {[
        [2, 3],
        [1, 2],
        [0, 1],
      ].map(([c, n]) =>
        Array.from({ length: n }).map((_, k) => (
          <rect key={`${c}-${k}`} x={cols[c] + 16} y={180 + k * 62} width="108" height="46" rx="12" fill={c === 0 ? GREEN : MINT2} />
        )),
      )}
      {/* کاری که در حال رفتن به ستون بعدی است */}
      <rect x="376" y="300" width="108" height="46" rx="12" fill={GREEN} />
      <path d="M500 400 H90" stroke={INK} strokeWidth="10" strokeLinecap="round" />
      <path d="M110 382 L84 400 L110 418" stroke={INK} strokeWidth="10" strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <circle cx="510" cy="400" r="14" fill={GREEN} />
    </>
  );
}

function ExpertsArt() {
  return (
    <>
      <rect width="640" height="480" fill={MINT} />
      {/* پنجره‌ی نرم‌افزار */}
      <rect x="60" y="50" width="420" height="330" rx="24" fill={WHITE} />
      <rect x="60" y="50" width="420" height="56" rx="24" fill={INK} />
      <rect x="60" y="80" width="420" height="26" fill={INK} />
      {[96, 126, 156].map((x) => (
        <circle key={x} cx={x} cy="78" r="9" fill={x === 96 ? GREEN : MINT2} />
      ))}
      {/* خطوط پرامپت */}
      <rect x="96" y="134" width="240" height="18" rx="9" fill={BLUE} />
      <rect x="96" y="166" width="300" height="18" rx="9" fill={MINT2} />
      <rect x="96" y="198" width="200" height="18" rx="9" fill={MINT2} />
      {/* نمودار میله‌ای */}
      {[
        [110, 90, BLUE],
        [170, 130, GREEN],
        [230, 70, BLUE],
        [290, 150, GREEN],
        [350, 110, BLUE],
      ].map(([x, h, f]) => (
        <rect key={x as number} x={x as number} y={350 - (h as number)} width="40" height={h as number} rx="10" fill={f as string} />
      ))}
      {/* جدول داده و ذره‌بین */}
      <rect x="400" y="230" width="190" height="200" rx="22" fill={DEEP} />
      {[262, 304, 346, 388].map((y) => (
        <g key={y}>
          <rect x="420" y={y} width="70" height="20" rx="8" fill={MINT} />
          <rect x="500" y={y} width="70" height="20" rx="8" fill={MINT2} />
        </g>
      ))}
      <circle cx="530" cy="150" r="58" fill={WHITE} />
      <circle cx="530" cy="150" r="38" fill={MINT} />
      <circle cx="530" cy="150" r="38" fill="none" stroke={INK} strokeWidth="12" />
      <path d="M558 178 L596 216" stroke={INK} strokeWidth="18" strokeLinecap="round" />
    </>
  );
}

function TeamsArt() {
  const apps = [140, 320, 500];
  return (
    <>
      <rect width="640" height="480" fill={MINT} />
      {/* اتصال‌ها */}
      <g stroke={BLUE} strokeWidth="8" strokeLinecap="round" fill="none">
        {apps.map((x) => (
          <path key={x} d={`M${x} 128 V176 H320 V208`} />
        ))}
        <path d="M320 292 V340" />
      </g>
      <path d="M320 340 V292 M320 208 V176 H500 V128" stroke={GREEN} strokeWidth="12" strokeLinecap="round" strokeLinejoin="round" fill="none" />
      {/* اپلیکیشن‌ها */}
      {apps.map((x) => (
        <g key={x}>
          <rect x={x - 70} y="40" width="140" height="88" rx="20" fill={x === 500 ? GREEN : WHITE} />
          <rect x={x - 46} y="62" width="60" height="14" rx="7" fill={x === 500 ? INK : MINT2} />
          <rect x={x - 46} y="88" width="92" height="14" rx="7" fill={x === 500 ? INK : MINT2} />
        </g>
      ))}
      {[140, 320, 500].map((x) => (
        <circle key={`n${x}`} cx={x} cy="176" r="10" fill={x === 140 ? BLUE : GREEN} />
      ))}
      {/* لایه‌ی مدل */}
      <rect x="170" y="208" width="300" height="84" rx="24" fill={INK} />
      {[230, 290, 350, 410].map((x, i) => (
        <circle key={x} cx={x} cy="250" r="14" fill={i % 2 ? GREEN : MINT} />
      ))}
      {/* پایگاه داده */}
      <ellipse cx="320" cy="350" rx="110" ry="26" fill={DEEP} />
      <rect x="210" y="350" width="220" height="70" fill={DEEP} />
      <ellipse cx="320" cy="420" rx="110" ry="26" fill={DEEP} />
      <ellipse cx="320" cy="350" rx="110" ry="26" fill={GREEN} />
      <path d="M210 386 C 250 410, 390 410, 430 386" stroke={MINT} strokeWidth="6" fill="none" />
    </>
  );
}

const ART: Record<TrainingArtKey, () => JSX.Element> = {
  package: PackageArt,
  senior: SeniorArt,
  managers: ManagersArt,
  experts: ExpertsArt,
  teams: TeamsArt,
};

type Props = {
  art: TrainingArtKey;
  // عکس یا PNG واقعی؛ اگر داده شود به‌جای تصویرسازی SVG نمایش داده می‌شود
  image?: string;
  alt?: string;
  // برای next/image وقتی image داده شده
  sizes?: string;
  priority?: boolean;
  className?: string;
};

// نسبت ثابت ۴:۳ تا جای تصویر قبل از بارگذاری مشخص باشد.
export default function TrainingArt({ art, image, alt = TRAINING_ART_ALT[art], sizes = "(min-width: 1024px) 560px, 100vw", priority, className = "" }: Props) {
  const Art = ART[art];
  return (
    <div className={`relative aspect-[4/3] overflow-hidden ${className}`}>
      {image ? (
        <Image src={image} alt={alt} fill sizes={sizes} priority={priority} className="object-cover" />
      ) : (
        <svg viewBox="0 0 640 480" role="img" aria-label={alt} className="absolute inset-0 h-full w-full" preserveAspectRatio="xMidYMid slice">
          <Art />
        </svg>
      )}
    </div>
  );
}
