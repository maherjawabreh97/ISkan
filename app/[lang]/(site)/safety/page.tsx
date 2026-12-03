import Link from "next/link"
import { notFound } from "next/navigation"
import type { Metadata } from "next"
import {
  ArrowUpRight,
  CreditCard,
  Flag,
  MapPinOff,
  ShieldCheck,
  UserCheck,
} from "lucide-react"
import { getDictionary, hasLocale, type Locale } from "@/lib/i18n"

export const dynamic = "force-dynamic"

type PageProps = {
  params: Promise<{ lang: string }>
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { lang } = await params
  const locale: Locale = hasLocale(lang) ? lang : "ar"
  const isAr = locale === "ar"
  return {
    title: isAr ? "التعامل الآمن" : "Safe viewing & anti-fraud",
    description: isAr
      ? "كيف تتحقق من الإعلان والمعلن، وتحمي نفسك من الاحتيال، وتتعامل بأمان قبل دفع أي مبلغ."
      : "How to verify a listing and advertiser, protect yourself from fraud, and stay safe before paying any money.",
    alternates: {
      canonical: `https://iskantr.com/${locale}/safety`,
      languages: {
        ar: "https://iskantr.com/ar/safety",
        en: "https://iskantr.com/en/safety",
      },
    },
  }
}

export default async function SafetyPage({ params }: PageProps) {
  const { lang } = await params
  if (!hasLocale(lang)) notFound()
  const locale: Locale = lang
  const isAr = locale === "ar"
  const dict = await getDictionary(locale)

  const cards = [
    {
      icon: MapPinOff,
      title: isAr ? "الموقع يبقى تقريبياً" : "Location stays approximate",
      body: isAr
        ? "نعرض الحي أو المنطقة فقط على الخريطة، وليس الشارع أو رقم المبنى. العنوان الدقيق يُشارك بعد تأكيد موعد المعاينة ومعرفة هوية الزائر."
        : "We show the district or area only on the map, not the street or building number. The exact address is shared after a viewing is confirmed and the visitor's identity is known.",
    },
    {
      icon: CreditCard,
      title: isAr ? "لا تدفع قبل المعاينة" : "Never pay before viewing",
      body: isAr
        ? "لا تحوّل عربوناً أو إيجاراً أو أي مبلغ قبل معاينة العقار على الواقع وتوقيع العقد. إسكان لا تطلب تحويلاً مالياً عبر واتساب."
        : "Never transfer a deposit, rent or any money before viewing the property in person and signing the contract. Iskan never asks for a bank transfer over WhatsApp.",
    },
    {
      icon: UserCheck,
      title: isAr ? "تحقق من المعلن والملكية" : "Verify the advertiser and ownership",
      body: isAr
        ? "ابحث عن شارة «معلن موثّق»، واطلب رؤية سند الملكية (Tapu) أو تفويض البيع. لا ترسل صور هويتك أو كشوف حسابك عبر واتساب."
        : "Look for the “Verified advertiser” badge and ask to see the title deed (Tapu) or a sales authorisation. Never send ID photos or bank statements over WhatsApp.",
    },
    {
      icon: Flag,
      title: isAr ? "أبلغ فوراً عن أي طلب مشبوه" : "Report suspicious requests immediately",
      body: isAr
        ? "إذا طلب منك أحد دفعاً مسبقاً أو شارك صوراً مسروقة أو انتحل شخصية معلن، أبلغنا. البلاغات تُراجع من فريق الإدارة."
        : "If someone asks for an upfront payment, uses stolen photos or impersonates an advertiser, report it. Reports are reviewed by our admin team.",
    },
  ]

  return (
    <div className="bg-sand-50">
      <section className="relative overflow-hidden bg-ink-950 px-5 py-14 text-white sm:px-8 sm:py-20">
        <div className="bg-grid-dark absolute inset-0 opacity-20" />
        <div className="relative mx-auto max-w-4xl">
          <span className="inline-flex items-center gap-2 rounded-full border border-gold-400/30 bg-gold-400/10 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.16em] text-gold-300">
            <ShieldCheck className="size-3.5" />
            {isAr ? "خصوصية وحماية" : "Privacy & protection"}
          </span>
          <h1 className="mt-5 font-heading text-3xl font-bold leading-tight sm:text-4xl">
            {isAr ? "تعرّف قبل أن تدفع" : "Know before you pay"}
          </h1>
          <p className="mt-4 max-w-2xl text-sm font-medium leading-7 text-white/65 sm:text-base">
            {isAr
              ? "نحمي موقع المالك، ونوضح لك كيف تتحقق من الإعلان والمعلن. اقرأ هذه الخطوات قبل أي معاينة أو دفعة."
              : "We protect the owner's location and show you how to verify a listing and its advertiser. Read these steps before any viewing or payment."}
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-4xl px-5 py-12 sm:px-8 sm:py-16">
        <div className="grid gap-4 sm:grid-cols-2">
          {cards.map((card) => (
            <div
              key={card.title}
              className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200/70"
            >
              <span className="grid size-11 place-items-center rounded-xl bg-brand-50 text-brand-700">
                <card.icon className="size-5" />
              </span>
              <h2 className="mt-4 font-heading text-lg font-bold text-ink-900">
                {card.title}
              </h2>
              <p className="mt-2 text-sm font-medium leading-7 text-slate-500">
                {card.body}
              </p>
            </div>
          ))}
        </div>

        <div className="mt-6 rounded-2xl border border-amber-200 bg-amber-50/80 p-6">
          <h2 className="font-heading text-lg font-bold text-amber-900">
            {isAr ? "قبل توقيع أي عقد" : "Before signing any contract"}
          </h2>
          <ul className="mt-4 space-y-3">
            {(isAr
              ? [
                  "قابل المعلن أو مندوب إسكان في المكتب أو في مكان عام أولاً.",
                  "اطلب رؤية العقار من الداخل وتأكد من رقمه وطابقه.",
                  "تحقق من هوية البائع وسند الملكية قبل دفع أي مبلغ.",
                  "لا توقّع على أوراق لا تفهمها، واطلب نسخة مترجمة عند الحاجة.",
                  "ادفع فقط إلى حساب بنكي باسم المالك أو المكتب الموثّق، واحتفظ بالإيصال.",
                ]
              : [
                  "Meet the advertiser or an Iskan representative at the office or a public place first.",
                  "View the property inside and confirm its number and floor.",
                  "Verify the seller's identity and the title deed before paying anything.",
                  "Do not sign documents you do not understand; ask for a translated copy.",
                  "Pay only to a bank account in the owner's or the verified office's name, and keep the receipt.",
                ]
            ).map((item) => (
              <li
                key={item}
                className="flex items-start gap-3 text-sm font-semibold leading-7 text-amber-900/90"
              >
                <ShieldCheck className="mt-1.5 size-4 shrink-0 text-amber-600" />
                {item}
              </li>
            ))}
          </ul>
        </div>

        <div className="mt-6 flex flex-wrap gap-3">
          <Link
            href={`/${locale}/report`}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-ink-900 px-5 py-3 text-sm font-bold text-white transition hover:bg-ink-800"
          >
            <Flag className="size-4" />
            {dict.report.title}
          </Link>
          <Link
            href={`/${locale}/contact`}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-bold text-ink-900 ring-1 ring-slate-200 transition hover:ring-brand-300"
          >
            {isAr ? "تواصل مع إسكان" : "Contact Iskan"}
            <ArrowUpRight className="size-4 rtl:-scale-x-100" />
          </Link>
          <Link
            href={`/${locale}/properties`}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-bold text-ink-900 ring-1 ring-slate-200 transition hover:ring-brand-300"
          >
            {isAr ? "تصفح العقارات" : "Browse properties"}
            <ArrowUpRight className="size-4 rtl:-scale-x-100" />
          </Link>
        </div>
      </section>
    </div>
  )
}
