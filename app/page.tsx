import type { Metadata } from "next";
import Hero from "@/components/Hero";
import TrustStrip from "@/components/TrustStrip";
import FeatureStrip from "@/components/FeatureStrip";
import BlogGrid from "@/components/BlogGrid";
import LatestNewsBanner from "@/components/LatestNewsBanner";
import About from "@/components/About";
import Services from "@/components/Services";
import HomeCourses from "@/components/HomeCourses";
import PackageTeaser from "@/components/home/PackageTeaser";
import CTASection from "@/components/CTASection";
import { buildPersonSummaryJsonLd } from "@/lib/schema";
import { serializeJsonLd } from "@/lib/post-content";

// فهرست مطالب: ISR هر ۴ ساعت (بودجه‌ی نوشتن KV؛ docs/perf/cache-images.md)
export const revalidate = 14400;

// تأیید موقت دامنه اینماد؛ بعد از تأیید به حالت قبل برگردد (بدون پیشوند کد).
const homeTitle = "61748136 | مشاور هوش مصنوعی اهواز | مشاوره کسب‌وکار خوزستان";
const homeDescription =
  "مشاوره کسب‌وکار و پیاده‌سازی هوش مصنوعی برای استارتاپ‌ها و سازمان‌های صنعتی در اهواز و خوزستان؛ اتوماسیون فرآیندها و رشد کسب‌وکار هدفمند.";

export const metadata: Metadata = {
  title: { absolute: homeTitle },
  description: homeDescription,
  alternates: {
    canonical: "/",
  },
  openGraph: {
    title: homeTitle,
    description: homeDescription,
    url: "/",
  },
};

export default function Home() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(buildPersonSummaryJsonLd()) }} />
      <Hero />
      <TrustStrip />
      <Services />
      <HomeCourses />
      <PackageTeaser />
      <FeatureStrip />
      <BlogGrid />
      <LatestNewsBanner />
      <About />
      <CTASection />
    </>
  );
}
