import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { ENTITY_BIO_FA, ENTITY_BIO_HEADING } from "@/lib/site";

// همان متن و لینک EntityBio مشترک، با ظاهر مخصوص /services/corporate-ai-training. EntityBio مشترک دست نخورده است.
export default function CorpEntityBio({ headingClass, linkClass }: { headingClass: string; linkClass: string }) {
  return (
    <div>
      <h2 className={headingClass}>{ENTITY_BIO_HEADING}</h2>
      <p className="mt-5 text-lg leading-9 text-slate-800 dark:text-slate-200">{ENTITY_BIO_FA}</p>
      <Link href="/about" className={`mt-4 ${linkClass}`}>
        بیشتر درباره‌ی من
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
      </Link>
    </div>
  );
}
