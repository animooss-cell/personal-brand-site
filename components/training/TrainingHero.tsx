import type { ReactNode } from "react";
import TrainingArt, { type TrainingArtKey } from "@/components/training/TrainingArt";
import { BAND_X, BLEED_LEFT, H1, H1_LONG, INK_BG, LEAD } from "@/components/training/ui";

// هیروی مشترک صفحه‌های دوره‌ها و بسته: زمینه‌ی مرکب، تیتر تمام‌عرض و خیلی بزرگ، و زیر آن متن کنار
// تصویر شاخصی که تا لبه‌ی چپ صفحه می‌رود (بدون گوشه‌ی گرد). تصویر زیر ۷۶۸ پیکسل نمایش داده نمی‌شود.
export default function TrainingHero({
  title,
  lead,
  stats,
  actions,
  art,
  image,
  long = false,
}: {
  title: ReactNode;
  lead: string;
  stats?: ReactNode;
  actions: ReactNode;
  art: TrainingArtKey;
  image?: string;
  // تیتر بلند: یک پله کوچک‌تر
  long?: boolean;
}) {
  return (
    <section className={`${INK_BG} overflow-x-clip ${BAND_X} pb-24 pt-20 md:pb-32 md:pt-28 lg:pb-40`}>
      <div className="mx-auto max-w-6xl">
        <h1 className={`fade-in-up max-w-5xl text-white ${long ? H1_LONG : H1}`}>{title}</h1>
        <div className="mt-10 grid items-center gap-12 md:mt-14 lg:grid-cols-[1fr_1.15fr] lg:gap-16">
          <div className="fade-in-up">
            <p className={`max-w-2xl text-slate-200 ${LEAD}`}>{lead}</p>
            {stats && <div className="mt-12">{stats}</div>}
            <div className="mt-12 flex flex-wrap items-center gap-x-8 gap-y-4">{actions}</div>
          </div>
          <TrainingArt art={art} image={image} priority sizes="(min-width: 1024px) 50vw, 100vw" className={`fade-in-up hidden md:block ${BLEED_LEFT}`} />
        </div>
      </div>
    </section>
  );
}
