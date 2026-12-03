import { Tajawal } from "next/font/google"
import { notFound } from "next/navigation"
import { headers } from "next/headers"
import type { Metadata } from "next"
import { Analytics } from "@/components/analytics"
import { AppToaster } from "@/components/app-toaster"
import { CrossLinkSideTab } from "@/components/cross-link-side-tab"
import { FloatingWhatsApp } from "@/components/floating-whatsapp"
import {
  directionOf,
  hasLocale,
  locales,
  type Locale,
} from "@/lib/i18n"
import { getDictionary } from "@/lib/i18n"
import "../globals.css"

const tajawal = Tajawal({
  variable: "--font-tajawal",
  subsets: ["arabic", "latin"],
  weight: ["400", "700", "800"],
  display: "swap",
})

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string }>
}): Promise<Metadata> {
  const { lang } = await params
  const locale = hasLocale(lang) ? lang : "ar"
  const dict = await getDictionary(locale)
  const isAr = locale === "ar"

  const title = dict.meta.homeTitle

  const description = dict.meta.homeDescription

  const keywords = isAr
    ? [
        "سكنات في اسطنبول",
        "اجار غرفة في اسطنبول",
        "شقق للايجار في اسطنبول",
        "سكن طلابي في اسطنبول",
        "إيجار شقق إسطنبول",
        "شقق للإيجار إسطنبول",
        "غرف للإيجار إسطنبول",
        "سكنات للطلاب إسطنبول",
        "عقارات إسطنبول",
        "مكتب عقاري إسطنبول",
        "عقارات باشاكشهر",
        "عقارات كاياشهر",
        "عقارات بيليك دوزو",
        "استشارات عقارية",
      ]
    : [
        "housing in Istanbul",
        "rent a room in Istanbul",
        "apartments for rent in Istanbul",
        "student housing Istanbul",
        "rent apartment Istanbul",
        "rooms for rent Istanbul",
        "Istanbul rental properties",
        "real estate agency Istanbul",
        "Basaksehir real estate",
        "Kayashehir properties",
        "Beylikduzu rentals",
        "Istanbul property rental",
      ]

  return {
    title: {
      default: title,
      template: "%s | Iskan Real Estate",
    },
    description,
    keywords,
    metadataBase: new URL("https://iskantr.com"),
    alternates: {
      canonical: `https://iskantr.com/${locale}`,
      languages: {
        ar: "https://iskantr.com/ar",
        en: "https://iskantr.com/en",
      },
    },
    openGraph: {
      type: "website",
      locale: isAr ? "ar_TR" : "en_US",
      alternateLocale: isAr ? "en_US" : "ar_TR",
      siteName: "Iskan Real Estate",
      title,
      description,
      url: `https://iskantr.com/${locale}`,
      images: [
        {
          url: "/iskan-icon.png",
          width: 1200,
          height: 630,
          alt: isAr ? "إسكان — عقارات في إسطنبول" : "Iskan — Real Estate in Istanbul",
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: ["/iskan-icon.png"],
      creator: "@iskanrealestate",
    },
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        "max-video-preview": -1,
        "max-image-preview": "large",
        "max-snippet": -1,
      },
    },
    verification: {
      google: "G-3WMHLEHJLK",
    },
  }
}

export async function generateStaticParams() {
  return locales.map((lang) => ({ lang }))
}

export default async function RootLayout({
  children,
  params,
}: {
  children: React.ReactNode
  params: Promise<{ lang: string }>
}) {
  const { lang } = await params
  if (!hasLocale(lang)) notFound()
  const locale: Locale = lang

  const nonce = (await headers()).get("x-nonce") ?? undefined

  return (
    <html
      lang={lang}
      dir={directionOf(locale)}
      className={tajawal.variable}
    >
      <head>
        <Analytics nonce={nonce} />
        {/* Fonts are self-hosted by next/font and images are proxied through
            /_next/image, so no third-party connection is opened up front. */}
        {/* Structured data for search engines */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": ["RealEstateAgent", "LocalBusiness"],
              name: "Iskan Real Estate",
              url: "https://iskantr.com",
              logo: "https://iskantr.com/iskan-icon.png",
              description: locale === "ar"
                ? "إسكان — سكنات وشقق وغرف للإيجار في إسطنبول للطلاب والعائلات"
                : "Iskan — housing, apartments and rooms for rent in Istanbul for students and families",
              priceRange: "₺₺",
              address: {
                "@type": "PostalAddress",
                addressLocality: "Istanbul",
                addressCountry: "TR",
              },
              telephone: "+905432466309",
              email: "Iskanrealestatetr@gmail.com",
              areaServed: {
                "@type": "City",
                name: "Istanbul",
              },
              sameAs: [],
            }),
          }}
        />
      </head>
      <body className="flex min-h-dvh flex-col bg-sand-50 font-sans text-ink-900 antialiased">
        {children}
        <AppToaster />
        <CrossLinkSideTab locale={locale} />
        <FloatingWhatsApp />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "WebSite",
              name: "Iskan",
              url: "https://iskantr.com",
              inLanguage: [locale === "ar" ? "ar-TR" : "en-US"],
              potentialAction: {
                "@type": "SearchAction",
                target: `https://iskantr.com/${locale}/properties?q={search_term_string}`,
                "query-input": "required name=search_term_string",
              },
            }),
          }}
        />
      </body>
    </html>
  )
}