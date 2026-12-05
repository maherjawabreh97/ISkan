import Link from "next/link"
import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { getDictionary, hasLocale, type Locale } from "@/lib/i18n"

type PageProps = {
  params: Promise<{ lang: string }>
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { lang } = await params
  const locale: Locale = hasLocale(lang) ? lang : "ar"
  const isAr = locale === "ar"
  return {
    title: isAr
      ? "سكنات في اسطنبول | سكن طلابي قرب الجامعات | إسكان"
      : "Housing in Istanbul | Student Housing Near Universities | Iskan",
    description: isAr
      ? "ابحث عن سكنات في اسطنبول: سكن طلابي، شقق للايجار، اجار غرفة. إعلانات محدّثة وأسعار واضحة."
      : "Find housing in Istanbul: student housing, apartments for rent, rooms for rent. Up-to-date listings and clear prices.",
    keywords: isAr
      ? ["سكنات في اسطنبول", "سكن طلابي في اسطنبول", "شقق للايجار في اسطنبول", "اجار غرفة في اسطنبول", "سكنات للطلاب اسطنبول"]
      : ["housing in Istanbul", "student housing Istanbul", "apartments for rent in Istanbul", "rooms for rent in Istanbul"],
    alternates: {
      canonical: `https://iskantr.com/${locale}/istanbul/student-housing`,
      languages: {
        ar: "https://iskantr.com/ar/istanbul/student-housing",
        en: "https://iskantr.com/en/istanbul/student-housing",
      },
    },
  }
}

const faqs = (locale: Locale) =>
  locale === "ar"
    ? [
        { q: "أين أجد سكنات في اسطنبول للطلاب؟", a: "تصفح سكنات في اسطنبول قرب الجامعات، مع تفاصيل وأسعار واضحة في كل إعلان." },
        { q: "هل توجد شقق للايجار في اسطنبول للطلاب؟", a: "نعم، نعرض شققاً للايجار في اسطنبول وسكناً طلابياً." },
        { q: "كم سعر اجار غرفة في اسطنبول؟", a: "يعتمد على الحي والقرب من الجامعة. غرف للإيجار في اسطنبول تبدأ من مبالغ متوسطة." },
      ]
    : [
        { q: "Where can I find student housing in Istanbul?", a: "Browse student housing in Istanbul near universities, with clear details and prices in every listing." },
        { q: "Are there apartments for rent in Istanbul for students?", a: "Yes — we list apartments for rent in Istanbul and student housing." },
        { q: "How much is rent for a room in Istanbul?", a: "It depends on district and proximity to university. Room rents usually start at mid-range prices." },
      ]

export default async function IstanbulStudentHousingPage({ params }: PageProps) {
  const { lang } = await params
  if (!hasLocale(lang)) notFound()
  const locale: Locale = lang
  const isAr = locale === "ar"
  const faqList = faqs(locale)
  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqList.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a },
    })),
  }

  return (
    <div className="bg-sand-50">
      <section className="bg-ink-950 px-5 py-14 text-white sm:px-8 sm:py-20">
        <div className="mx-auto max-w-4xl">
          <h1 className="font-heading text-2xl font-bold sm:text-4xl">
            {isAr ? "سكنات في اسطنبول" : "Housing in Istanbul"}
          </h1>
          <p className="mt-4 text-base leading-8 text-white/75 sm:text-lg">
            {isAr
              ? "ابحث عن سكنات في اسطنبول: سكن طلابي، شقق للايجار، اجار غرفة. إعلانات محدّثة وأسعار واضحة."
              : "Find housing in Istanbul: student housing, apartments for rent, rooms for rent. Up-to-date listings and clear prices."}
          </p>
          <div className="mt-8">
            <Link
              href={`/${locale}/properties?purpose=rent`}
              className="btn-gold inline-flex items-center gap-2 rounded-full px-7 py-3.5 text-sm font-bold"
            >
              {isAr ? "تصفح العقارات" : "Browse listings"}
            </Link>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-4xl px-5 py-10 sm:px-8">
        <h2 className="font-heading text-xl font-bold text-ink-900">
          {isAr ? "لماذا سكنات في اسطنبول؟" : "Why housing in Istanbul?"}
        </h2>
        <ul className="mt-4 space-y-2 text-sm leading-7 text-slate-600">
          <li>{isAr ? "• سكن طلابي قرب الجامعات." : "• Student housing near universities."}</li>
          <li>{isAr ? "• شقق للايجار في اسطنبول." : "• Apartments for rent in Istanbul."}</li>
          <li>{isAr ? "• اجار غرفة في اسطنبول." : "• Rooms for rent in Istanbul."}</li>
          <li>{isAr ? "• إعلانات محدّثة." : "• Up-to-date listings."}</li>
        </ul>

        <h2 className="mt-8 font-heading text-xl font-bold text-ink-900">
          {isAr ? "أسئلة شائعة" : "Frequently asked questions"}
        </h2>
        <div className="mt-4 space-y-3">
          {faqList.map((f, i) => (
            <details key={i} className="rounded-2xl border border-slate-200/80 bg-white p-4">
              <summary className="cursor-pointer font-heading text-base font-bold text-ink-900">
                {f.q}
              </summary>
              <p className="mt-3 text-sm leading-7 text-slate-600">{f.a}</p>
            </details>
          ))}
        </div>
      </section>

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />
    </div>
  )
}
