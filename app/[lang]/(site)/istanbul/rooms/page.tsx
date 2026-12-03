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
      ? "اجار غرفة في اسطنبول | غرف للإيجار وسكنات مشتركة | إسكان"
      : "Rent a Room in Istanbul | Shared Housing & Rooms for Rent | Iskan",
    description: isAr
      ? "ابحث عن اجار غرفة في اسطنبول: غرف للإيجار، سكنات مشتركة، سكن طلابي. إدراجات موثقة وأسعار شفافة. إسكان العقاري."
      : "Find rent a room in Istanbul: rooms for rent, shared housing, student housing. Verified listings and transparent pricing. Iskan Real Estate.",
    keywords: isAr
      ? ["اجار غرفة في اسطنبول", "غرف للإيجار اسطنبول", "سكنات في اسطنبول", "سكن مشترك اسطنبول", "سكن طلابي اسطنبول", "شقق للايجار في اسطنبول"]
      : ["rent a room in Istanbul", "rooms for rent Istanbul", "shared housing Istanbul", "student housing Istanbul", "apartments for rent Istanbul"],
    alternates: {
      canonical: `https://iskantr.com/${locale}/istanbul/rooms`,
      languages: {
        ar: "https://iskantr.com/ar/istanbul/rooms",
        en: "https://iskantr.com/en/istanbul/rooms",
      },
    },
  }
}

const faqs = (locale: Locale) =>
  locale === "ar"
    ? [
        { q: "كم سعر اجار غرفة في اسطنبول؟", a: "يعتمد السعر على الحي، التأثيث، والقرب من النقل/الجامعات. غرف للإيجار في اسطنبول تبدأ من مبالغ متوسطة." },
        { q: "هل يمكن العثور على غرفة مشتركة (roommate)؟", a: "نعم، كثير من الإعلانات مشتركة. تحقق من تفاصيل الإعلان أو تواصل مع المستشار." },
        { q: "ما المستندات المطلوبة؟", a: "جواز سفر/إقامة، عقد إيجار، ودفعة أولى (إيجار + depozito)." },
      ]
    : [
        { q: "How much is rent for a room in Istanbul?", a: "It depends on district, furnishing and proximity to transport/universities. Room rents usually start at mid-range prices." },
        { q: "Can I find a shared room (roommate)?", a: "Yes, many listings are shared. Check listing details or contact our consultant." },
        { q: "What documents are needed?", a: "Passport/residence permit, rental contract, and upfront payment (rent + deposit)." },
      ]

export default async function IstanbulRoomsPage({ params }: PageProps) {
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
            {isAr ? "اجار غرفة في اسطنبول" : "Rent a Room in Istanbul"}
          </h1>
          <p className="mt-4 text-base leading-8 text-white/75 sm:text-lg">
            {isAr
              ? "ابحث عن غرف للإيجار في اسطنبول: سكنات مشتركة، غرف للطلاب، وخيارات بميزانيات مختلفة. إدراجات موثقة وأسعار شفافة."
              : "Find rooms for rent in Istanbul: shared housing, student rooms, and options for different budgets. Verified listings and transparent pricing."}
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
          {isAr ? "لماذا اجار غرفة في اسطنبول؟" : "Why rent a room in Istanbul?"}
        </h2>
        <ul className="mt-4 space-y-2 text-sm leading-7 text-slate-600">
          <li>{isAr ? "• خيارات بميزانيات مختلفة (غرف مشتركة/مستقلة)." : "• Options for different budgets (shared/private rooms)."}</li>
          <li>{isAr ? "• قرب الجامعات ووسائل النقل." : "• Near universities and transport."}</li>
          <li>{isAr ? "• إدراجات موثقة لتجنب الاحتيال." : "• Verified listings to avoid fraud."}</li>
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
