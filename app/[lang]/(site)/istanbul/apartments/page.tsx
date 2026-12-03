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
      ? "شقق للايجار في اسطنبول | سكنات واجار غرفة | إسكان"
      : "Apartments for Rent in Istanbul | Rooms & Student Housing | Iskan",
    description: isAr
      ? "تصفح شقق للايجار في اسطنبول: سكنات طلابية، اجار غرفة، شقق عائلية. إدراجات موثقة وأسعار شفافة."
      : "Browse apartments for rent in Istanbul: student housing, rooms for rent, family apartments. Verified listings and transparent pricing.",
    keywords: isAr
      ? ["شقق للايجار في اسطنبول", "اجار غرفة في اسطنبول", "سكنات في اسطنبول", "شقق للإيجار إسطنبول", "عقارات إسطنبول"]
      : ["apartments for rent in Istanbul", "rooms for rent in Istanbul", "housing in Istanbul", "Istanbul rental properties"],
    alternates: {
      canonical: `https://iskantr.com/${locale}/istanbul/apartments`,
      languages: {
        ar: "https://iskantr.com/ar/istanbul/apartments",
        en: "https://iskantr.com/en/istanbul/apartments",
      },
    },
  }
}

const faqs = (locale: Locale) =>
  locale === "ar"
    ? [
        { q: "أين أجد شقق للايجار في اسطنبول؟", a: "تصفح صفحة العقارات وفلتر حسب السعر، المساحة، عدد الغرف والحي." },
        { q: "هل توجد شقق للايجار في اسطنبول للطلاب؟", a: "نعم، نوفر شقق للايجار في اسطنبول وسكنات طلابية قرب الجامعات." },
        { q: "كم سعر شقة للايجار في اسطنبول؟", a: "يعتمد على الحي، المساحة، التأثيث. الأسعار تختلف حسب المنطقة." },
      ]
    : [
        { q: "Where can I find apartments for rent in Istanbul?", a: "Browse the properties page and filter by price, area, rooms and district." },
        { q: "Are there apartments for rent in Istanbul for students?", a: "Yes — we offer apartments for rent in Istanbul and student housing near universities." },
        { q: "How much is rent for an apartment in Istanbul?", a: "It depends on district, size and furnishing. Prices vary by area." },
      ]

export default async function IstanbulApartmentsPage({ params }: PageProps) {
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
            {isAr ? "شقق للايجار في اسطنبول" : "Apartments for Rent in Istanbul"}
          </h1>
          <p className="mt-4 text-base leading-8 text-white/75 sm:text-lg">
            {isAr
              ? "تصفح شقق للايجار في اسطنبول: شقق عائلية، سكنات طلابية، وخيارات بميزانيات مختلفة. إدراجات موثقة وأسعار شفافة."
              : "Browse apartments for rent in Istanbul: family apartments, student housing, and options for different budgets. Verified listings and transparent pricing."}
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
          {isAr ? "لماذا شقق للايجار في اسطنبول؟" : "Why rent an apartment in Istanbul?"}
        </h2>
        <ul className="mt-4 space-y-2 text-sm leading-7 text-slate-600">
          <li>{isAr ? "• خيارات عائلية وطلابية." : "• Family and student options."}</li>
          <li>{isAr ? "• أحياء مختلفة (باساكشهر، كاياشهر، بيليك دوزو...)." : "• Various districts (Basaksehir, Kayashehir, Beylikduzu...)."}</li>
          <li>{isAr ? "• إدراجات موثقة." : "• Verified listings."}</li>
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
