import Link from "next/link"
import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { getDictionary, hasLocale, type Locale } from "@/lib/i18n"
import { findDistrict, seoDistricts } from "@/lib/istanbul-seo"

type PageProps = {
  params: Promise<{ lang: string; district: string }>
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { lang, district: districtSlug } = await params
  const locale: Locale = hasLocale(lang) ? lang : "ar"
  const isAr = locale === "ar"
  const district = findDistrict(districtSlug)
  if (!district) {
    return { title: isAr ? "الحي غير موجود | إسكان" : "District not found | Iskan" }
  }
  const title = isAr
    ? `شقق للايجار في ${district.nameAr} | غرف وسكن طلابي | إسكان`
    : `Apartments for rent in ${district.nameEn} | Rooms & Student Housing | Iskan`
  const description = isAr
    ? `${district.introAr} تصفح شقق للايجار وغرف للإيجار في ${district.nameAr}، إسطنبول.`
    : `${district.introEn} Browse apartments and rooms for rent in ${district.nameEn}, Istanbul.`
  const path = `/${locale}/istanbul/${district.slug}`
  return {
    title,
    description,
    keywords: isAr
      ? [
          `شقق للايجار في ${district.nameAr}`,
          `غرف للإيجار في ${district.nameAr}`,
          `سكن طلابي ${district.nameAr}`,
          "سكنات في اسطنبول",
          "اجار غرفة في اسطنبول",
          "شقق للايجار في اسطنبول",
        ]
      : [
          `apartments for rent in ${district.nameEn}`,
          `rooms for rent in ${district.nameEn}`,
          `student housing ${district.nameEn}`,
          "housing in Istanbul",
          "rent a room in Istanbul",
          "apartments for rent in Istanbul",
        ],
    alternates: {
      canonical: `https://iskantr.com${path}`,
      languages: {
        ar: `https://iskantr.com/ar/istanbul/${district.slug}`,
        en: `https://iskantr.com/en/istanbul/${district.slug}`,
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

export default async function DistrictPage({ params }: PageProps) {
  const { lang, district: districtSlug } = await params
  if (!hasLocale(lang)) notFound()
  const locale: Locale = lang
  const isAr = locale === "ar"
  const district = findDistrict(districtSlug)
  if (!district) notFound()

  const dict = await getDictionary(locale)
  const name = isAr ? district.nameAr : district.nameEn
  const highlights = isAr ? district.highlightsAr : district.highlightsEn
  const otherDistricts = seoDistricts
    .filter((item) => item.slug !== district.slug)
    .slice(0, 6)
  const listingsHref = `/${locale}/properties?purpose=rent&city=${district.city}`

  const faqs = isAr
    ? [
        {
          q: `كم سعر شقة للإيجار في ${name}؟`,
          a: `تختلف الأسعار حسب المساحة، التأثيث، والقرب من المواصلات. تصفح الإعلانات الحالية في ${name} لمقارنة الأسعار.`,
        },
        {
          q: `هل توجد غرف مفروشة للإيجار في ${name}؟`,
          a: "نعم، يمكن تصفية النتائج حسب مفروش/غير مفروش، شامل الفواتير، والجنس (ذكر/أنثى) من صفحة العقارات.",
        },
        {
          q: `هل ${name} مناسبة للطلاب؟`,
          a: `تعتمد على الجامعة. ${name} توفر خيارات مواصلات ويمكنك تصفية الإعلانات حسب القرب من الجامعة.`,
        },
      ]
    : [
        {
          q: `How much is an apartment for rent in ${name}?`,
          a: `Prices vary by size, furnishing and transport access. Browse current listings in ${name} to compare.`,
        },
        {
          q: `Are furnished rooms available in ${name}?`,
          a: "Yes. Use the furnished, bills included and gender filters on the listings page.",
        },
        {
          q: `Is ${name} good for students?`,
          a: `It depends on your university. ${name} has transport options, and you can filter listings by nearest university.`,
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
        name: isAr ? "إسطنبول" : "Istanbul",
        item: `https://iskantr.com/${locale}/guide`,
      },
      {
        "@type": "ListItem",
        position: 3,
        name,
        item: `https://iskantr.com/${locale}/istanbul/${district.slug}`,
      },
    ],
  }

  return (
    <div className="bg-sand-50">
      <section className="bg-ink-950 px-5 py-14 text-white sm:px-8 sm:py-20">
        <div className="mx-auto max-w-4xl">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-gold-300">
            {isAr ? "إسطنبول — دليل الأحياء" : "Istanbul — District guide"}
          </p>
          <h1 className="mt-3 font-heading text-2xl font-bold sm:text-4xl">
            {isAr
              ? `شقق وغرف للإيجار في ${name}`
              : `Apartments & rooms for rent in ${name}`}
          </h1>
          <p className="mt-4 text-base leading-8 text-white/75 sm:text-lg">
            {isAr ? district.introAr : district.introEn}
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              href={listingsHref}
              className="btn-gold inline-flex items-center gap-2 rounded-full px-7 py-3.5 text-sm font-bold"
            >
              {isAr ? `تصفح إعلانات ${name}` : `Browse ${name} listings`}
            </Link>
            <Link
              href={`/${locale}/istanbul/rooms`}
              className="inline-flex items-center gap-2 rounded-full border border-white/20 px-6 py-3.5 text-sm font-bold text-white transition hover:bg-white/10"
            >
              {isAr ? "غرف للإيجار" : "Rooms for rent"}
            </Link>
            <Link
              href={`/${locale}/istanbul/student-housing`}
              className="inline-flex items-center gap-2 rounded-full border border-white/20 px-6 py-3.5 text-sm font-bold text-white transition hover:bg-white/10"
            >
              {isAr ? "سكن طلابي" : "Student housing"}
            </Link>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-4xl px-5 py-10 sm:px-8">
        <h2 className="font-heading text-xl font-bold text-ink-900">
          {isAr ? `لماذا تسكن في ${name}؟` : `Why live in ${name}?`}
        </h2>
        <ul className="mt-4 grid gap-3 sm:grid-cols-2">
          {highlights.map((item) => (
            <li
              key={item}
              className="rounded-2xl border border-slate-200/80 bg-white px-4 py-3 text-sm font-semibold text-slate-700"
            >
              {item}
            </li>
          ))}
        </ul>

        <h2 className="mt-10 font-heading text-xl font-bold text-ink-900">
          {isAr ? "روابط سريعة" : "Quick links"}
        </h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          <Link
            href={`${listingsHref}&furnished=yes`}
            className="rounded-2xl border border-slate-200/80 bg-white p-4 text-sm font-bold text-ink-900 transition hover:border-brand-300"
          >
            {isAr ? "شقق مفروشة" : "Furnished flats"}
          </Link>
          <Link
            href={`${listingsHref}&bills=yes`}
            className="rounded-2xl border border-slate-200/80 bg-white p-4 text-sm font-bold text-ink-900 transition hover:border-brand-300"
          >
            {isAr ? "شامل الفواتير" : "Bills included"}
          </Link>
          <Link
            href={`/${locale}/safety`}
            className="rounded-2xl border border-slate-200/80 bg-white p-4 text-sm font-bold text-ink-900 transition hover:border-brand-300"
          >
            {isAr ? "نصائح الأمان" : "Safety tips"}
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
          {isAr ? "أحياء أخرى" : "Other districts"}
        </h2>
        <div className="mt-4 flex flex-wrap gap-2">
          {otherDistricts.map((item) => (
            <Link
              key={item.slug}
              href={`/${locale}/istanbul/${item.slug}`}
              className="rounded-full bg-white px-4 py-2 text-sm font-bold text-slate-700 ring-1 ring-slate-200 transition hover:bg-brand-50 hover:text-brand-700"
            >
              {isAr ? item.nameAr : item.nameEn}
            </Link>
          ))}
          <Link
            href={`/${locale}/guide`}
            className="rounded-full bg-brand-600 px-4 py-2 text-sm font-bold text-white transition hover:bg-brand-700"
          >
            {isAr ? "دليل السكن الكامل" : "Full housing guide"}
          </Link>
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
