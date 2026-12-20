import type { Metadata } from "next";
import { Vazirmatn } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import Providers from "@/app/providers";
import { SITE_URL, SITE_NAME, ORGANIZATION_ID } from "@/lib/site";
import { personRef } from "@/lib/schema";
import { CONTACT_PHONE_E164 } from "@/lib/contactInfo";
import { serializeJsonLd } from "@/lib/post-content";

const vazirmatn = Vazirmatn({
  subsets: ["arabic"],
  variable: "--font-vazirmatn",
  display: "swap",
});

const title =
  "مشاور هوش مصنوعی اهواز | آموزش هوش مصنوعی و مشاوره کسب‌وکار خوزستان";
const description =
  "مشاوره کسب‌وکار اهواز، آموزش هوش مصنوعی خوزستان و اتوماسیون کسب‌وکار با هوش مصنوعی برای استارتاپ‌ها و سازمان‌های صنعتی. مشاوره راه‌اندازی استارتاپ، پیاده‌سازی هوش مصنوعی و دیجیتال مارکتینگ هدفمند.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: title,
    template: "%s | عبدالله احمدیان",
  },
  description,
  keywords: [
    "مشاور هوش مصنوعی اهواز",
    "آموزش هوش مصنوعی خوزستان",
    "مشاوره کسب و کار اهواز",
    "اتوماسیون کسب و کار با هوش مصنوعی",
  ],
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    locale: "fa_IR",
    siteName: SITE_NAME,
    title,
    description,
    url: SITE_URL,
    images: ["/profile.png"],
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
    images: ["/profile.png"],
  },
  robots: {
    index: true,
    follow: true,
  },
  verification: {
    google: "yU1qJ0LBmvQFOzMapV847xYnvFOUpt54_gHNo82E9V0",
    other: {
      "p:domain_verify": "e2b3ec3778b840d3e65a710ffae8e8b0",
      enamad: "61748136",
    },
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "ProfessionalService",
    "@id": ORGANIZATION_ID,
    name: "عبدالله احمدیان - مشاور هوش مصنوعی و کسب‌وکار",
    description,
    url: SITE_URL,
    image: `${SITE_URL}/profile.png`,
    areaServed: {
      "@type": "City",
      name: "اهواز",
    },
    address: {
      "@type": "PostalAddress",
      addressLocality: "اهواز",
      addressRegion: "خوزستان",
      addressCountry: "IR",
    },
    geo: {
      "@type": "GeoCoordinates",
      latitude: 31.3183,
      longitude: 48.6706,
    },
    telephone: CONTACT_PHONE_E164,
    priceRange: "$$",
    founder: personRef,
    employee: personRef,
  };

  return (
    <html lang="fa" dir="rtl" suppressHydrationWarning>
      <body className={`${vazirmatn.variable} font-vazir antialiased`}>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: serializeJsonLd(jsonLd) }}
        />
        <Providers>
          <Navbar />
          <main>{children}</main>
          <Footer />
        </Providers>
      </body>
    </html>
  );
}
