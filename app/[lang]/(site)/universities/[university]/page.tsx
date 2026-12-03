import Link from "next/link"
import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { getDictionary, hasLocale, type Locale } from "@/lib/i18n"
import { findUniversity, seoUniversities } from "@/lib/istanbul-seo"

type PageProps = {
  params: Promise<{ lang: string; university: string }>
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { lang, university: universitySlug } = await params
  const locale: Locale = hasLocale(lang) ? lang : "ar"
  const isAr = locale === "ar"
  const university = findUniversity(universitySlug)
  if (!university) {
    return { title: isAr ? "الجامعة غير موجودة | إسكان" : "University not found | Iskan" }
  }
  const title = isAr
    ? `سكن طلابي قرب ${university.nameAr} | غرف وشقق للإيجار | إسكان`
    : `Student housing near ${university.nameEn} | Rooms & Flats | Iskan`
  const description = isAr
    ? `${university.introAr} خيارات قريبة من ${university.areaAr}.`
    : `${university.introEn} Options near ${university.areaEn}.`
  const path = `/${locale}/universities/${university.slug}`
  return {
    title,
    description,
    keywords: isAr
      ? [
          `سكن طلابي ${university.nameAr}`,
          `غرف للإيجار قرب ${university.nameAr}`,
          `شقق للايجار قرب ${university.nameAr}`,
          "سكنات في اسطنبول",
          "اجار غرفة في اسطنبول",
          "شقق للايجار في اسطنبول",
        ]
      : [
          `student housing ${university.nameEn}`,
          `rooms for rent near ${university.nameEn}`,
          `apartments near ${university.nameEn}`,
          "housing in Istanbul",
          "rent a room in Istanbul",
        ],
    alternates: {
      canonical: `https://iskantr.com${path}`,
      languages: {
        ar: `https://iskantr.com/ar/universities/${university.slug}`,
        en: `https://iskantr.com/en/universities/${university.slug}`,
      },
    },
    openGraph: {
      title,
      description,
      url: `https://iskantr.com${path}`,
      type: "website",
    },
  }
}

export default async function UniversityPage({ params }: PageProps) {
  const { lang, university: universitySlug } = await params
  if (!hasLocale(lang)) notFound()
  const locale: Locale = lang
  const isAr = locale === "ar"
  const university = findUniversity(universitySlug)
  if (!university) notFound()

  const dict = await getDictionary(locale)
  const name = isAr ? university.nameAr : university.nameEn
  const area = isAr ? university.areaAr : university.areaEn
  const listingsHref = `/${locale}/properties?purpose=rent&university=${encodeURIComponent(university.query)}`
  const otherUniversities = seoUniversities
    .filter((item) => item.slug !== university.slug)
    .slice(0, 8)

  const faqs = isAr
    ? [
        {
          q: `كيف أجد سكن طلابي قرب ${name}؟`,
          a: `تصفح الإعلانات المفلترة حسب القرب من ${name}، ثم راجع عدد الأشخاص، مفروش/غير مفروش، والفواتير قبل التواصل.`,
        },
        {
          q: `ما أفضل المناطق للسكن قرب ${name}؟`,
          a: `غالباً ${area} ومناطق المواصلات القريبة منها. اسأل عن زمن الوصول إلى الحرم الجامعي بالدقائق.`,
        },
        {
          q: `هل يمكن تسجيل عنوان الإقامة في السكن؟`,
          a: "بعض الإعلانات تسمح بتسجيل العنوان (Adres Kaydı) وبعضها لا. تحقق من حقل تسجيل العنوان في صفحة الإعلان.",
        },
      ]
    : [
        {
          q: `How do I find student housing near ${name}?`,
          a: `Browse listings filtered by proximity to ${name}, then check people count, furnished status and bills before contacting.`,
        },
        {
          q: `Which areas are best for housing near ${name}?`,
          a: `Usually ${area} and nearby transport hubs. Ask for the travel time to campus in minutes.`,
        },
        {
          q: `Can I register my address at the accommodation?`,
          a: "Some listings allow address registration (Adres Kaydı) and some do not. Check the address registration field on the listing page.",
        },
      ]

  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((faq) => ({
      "@type": "Question",
      name: faq.q,
      acceptedAnswer: { "@type": "Answer", text: faq.a },
    })),
  }

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: dict.nav.home,
        item: `https://iskantr.com/${locale}`,
      },
      {
        "@type": "ListItem",
        position: 2,
        name: isAr ? "سكن طلابي" : "Student housing",
        item: `https://iskantr.com/${locale}/istanbul/student-housing`,
      },
      {
        "@type": "ListItem",
        position: 3,
        name,
        item: `https://iskantr.com/${locale}/universities/${university.slug}`,
      },
    ],
  }

  return (
    <div className="bg-sand-50">
      <section className="bg-ink-950 px-5 py-14 text-white sm:px-8 sm:py-20">
        <div className="mx-auto max-w-4xl">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-gold-300">
            {isAr ? "سكن طلابي — إسطنبول" : "Student housing — Istanbul"}
          </p>
          <h1 className="mt-3 font-heading text-2xl font-bold sm:text-4xl">
            {isAr ? `سكن طلابي قرب ${name}` : `Student housing near ${name}`}
          </h1>
          <p className="mt-4 text-base leading-8 text-white/75 sm:text-lg">
            {isAr ? university.introAr : university.introEn}
          </p>
          <p className="mt-2 text-sm font-semibold text-gold-200">
            {isAr ? `المنطقة: ${area}` : `Area: ${area}`}
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              href={listingsHref}
              className="btn-gold inline-flex items-center gap-2 rounded-full px-7 py-3.5 text-sm font-bold"
            >
              {isAr ? `تصفح السكن قرب ${name}` : `Browse housing near ${name}`}
            </Link>
            <Link
              href={`/${locale}/istanbul/student-housing`}
              className="inline-flex items-center gap-2 rounded-full border border-white/20 px-6 py-3.5 text-sm font-bold text-white transition hover:bg-white/10"
            >
              {isAr ? "دليل السكن الطلابي" : "Student housing guide"}
            </Link>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-4xl px-5 py-10 sm:px-8">
        <h2 className="font-heading text-xl font-bold text-ink-900">
          {isAr ? "ما الذي تتحقق منه قبل الحجز؟" : "What to check before booking?"}
        </h2>
        <ul className="mt-4 grid gap-3 sm:grid-cols-2">
          {(isAr
            ? [
                "زمن الوصول إلى الجامعة بالدقائق",
                "هل الفواتير مشمولة؟",
                "مفروش أم غير مفروش؟",
                "عدد الأشخاص في الغرفة",
                "الوديعة والعمولة",
                "إمكانية تسجيل عنوان الإقامة",
              ]
            : [
                "Travel time to campus in minutes",
                "Are bills included?",
                "Furnished or unfurnished?",
                "People per room",
                "Deposit and commission",
                "Address registration possibility",
              ]
          ).map((item) => (
            <li
              key={item}
              className="rounded-2xl border border-slate-200/80 bg-white px-4 py-3 text-sm font-semibold text-slate-700"
            >
              {item}
            </li>
          ))}
        </ul>

        <h2 className="mt-10 font-heading text-xl font-bold text-ink-900">
          {isAr ? "روابط مفيدة" : "Useful links"}
        </h2>
        <div className="mt-4 flex flex-wrap gap-2">
          <Link
            href={`/${locale}/istanbul/rooms`}
            className="rounded-full bg-white px-4 py-2 text-sm font-bold text-slate-700 ring-1 ring-slate-200 transition hover:bg-brand-50 hover:text-brand-700"
          >
            {isAr ? "غرف للإيجار" : "Rooms for rent"}
          </Link>
          <Link
            href={`/${locale}/istanbul/apartments`}
            className="rounded-full bg-white px-4 py-2 text-sm font-bold text-slate-700 ring-1 ring-slate-200 transition hover:bg-brand-50 hover:text-brand-700"
          >
            {isAr ? "شقق للإيجار" : "Apartments for rent"}
          </Link>
          <Link
            href={`/${locale}/guide`}
            className="rounded-full bg-white px-4 py-2 text-sm font-bold text-slate-700 ring-1 ring-slate-200 transition hover:bg-brand-50 hover:text-brand-700"
          >
            {isAr ? "دليل السكن" : "Housing guide"}
          </Link>
          <Link
            href={`/${locale}/safety`}
            className="rounded-full bg-white px-4 py-2 text-sm font-bold text-slate-700 ring-1 ring-slate-200 transition hover:bg-brand-50 hover:text-brand-700"
          >
            {isAr ? "الأمان" : "Safety"}
          </Link>
        </div>

        <h2 className="mt-10 font-heading text-xl font-bold text-ink-900">
          {isAr ? "أسئلة شائعة" : "Frequently asked questions"}
        </h2>
        <div className="mt-4 space-y-3">
          {faqs.map((faq, index) => (
            <details
              key={index}
              className="rounded-2xl border border-slate-200/80 bg-white p-4"
            >
              <summary className="cursor-pointer font-heading text-base font-bold text-ink-900">
                {faq.q}
              </summary>
              <p className="mt-3 text-sm leading-7 text-slate-600">{faq.a}</p>
            </details>
          ))}
        </div>

        <h2 className="mt-10 font-heading text-xl font-bold text-ink-900">
          {isAr ? "جامعات أخرى" : "Other universities"}
        </h2>
        <div className="mt-4 flex flex-wrap gap-2">
          {otherUniversities.map((item) => (
            <Link
              key={item.slug}
              href={`/${locale}/universities/${item.slug}`}
              className="rounded-full bg-white px-4 py-2 text-sm font-bold text-slate-700 ring-1 ring-slate-200 transition hover:bg-brand-50 hover:text-brand-700"
            >
              {isAr ? item.nameAr : item.nameEn}
            </Link>
          ))}
        </div>
      </section>

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
    </div>
  )
}
