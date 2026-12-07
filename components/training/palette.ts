// رنگ‌های تصویرهای شاخص دوره‌های بسته (components/training/CourseArt.tsx). فقط رنگ‌های برند؛ چیزی به tailwind.config یا globals.css اضافه نشده است.

// زمینه‌ی تصویر هر مسیر (کلید: slug مسیر)
export const TRACK_GROUND: Record<string, "ink" | "blue" | "forest" | "mintTrack"> = {
  "ai-for-senior-managers": "ink",
  "ai-for-managers-and-heads": "blue",
  "ai-for-experts": "forest",
  "ai-project-teams": "mintTrack",
};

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
