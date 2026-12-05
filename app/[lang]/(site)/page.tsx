import Link from "next/link"
import Image from "next/image"
import type { ReactNode } from "react"
import { notFound } from "next/navigation"
import { SafeImage } from "@/components/safe-image"
import {
  ArrowUpRight,
  BedSingle,
  Briefcase,
  Building2,
  Home as HomeIcon,
  Hotel,
  KeyRound,
  Map,
  MessageCircle,
  Plus,
  SearchCheck,
  Send,
  Building,
} from "lucide-react"
import { PropertyCard } from "@/components/property-card"
import { SearchBox } from "@/components/search-box"
import { Reveal } from "@/components/reveal"
import { HeroParallax } from "@/components/hero-parallax"
import type { PropertyTypeKey } from "@/lib/dictionaries/types"
import { getDictionary, hasLocale, type Locale } from "@/lib/i18n"
import { getProperties } from "@/lib/properties-store"
import { WhatsAppIcon } from "@/components/whatsapp-icon"
import { buildWhatsAppHref } from "@/lib/whatsapp"

export const dynamic = "force-dynamic"

/*
 * Three real Istanbul frames, rotated on desktop only. The first one is the
 * LCP image; the others are loaded lazily so a phone never pays for them.
 */
const heroImages = [
  {
    src: "https://images.unsplash.com/photo-1772436938086-0b3224b69483?auto=format&fit=crop&w=2600&q=80",
    alt: "",
  },
  {
    src: "https://images.unsplash.com/photo-1524231757912-21f4fe3a7200?auto=format&fit=crop&w=2600&q=80",
    alt: "",
  },
  {
    src: "https://images.unsplash.com/photo-1558642084-fd07fae5282e?auto=format&fit=crop&w=2600&q=80",
    alt: "",
  },
]

const typeIcons: Record<PropertyTypeKey, typeof Building2> = {
  apartment: Building2,
  room: BedSingle,
  villa: HomeIcon,
  office: Briefcase,
  land: Map,
  tourist_apartment: Hotel,
}

function SectionHead({
  title,
  subtitle,
  children,
  tone = "light",
}: {
  title: string
  subtitle?: string
  children?: ReactNode
  tone?: "light" | "dark"
}) {
  const dark = tone === "dark"

  return (
    <div className="flex flex-wrap items-end justify-between gap-5">
      <div className="max-w-2xl">
        <span className={`block h-px w-7 ${dark ? "bg-gold-400" : "bg-gold-500"}`} />
        <h2
          className={`mt-4 font-heading text-xl font-bold leading-tight sm:text-[1.6rem] ${
            dark ? "text-white" : "text-ink-900"
          }`}
        >
          {title}
        </h2>
        {subtitle && (
          <p
            className={`mt-2 text-[14px] sm:text-[15px] leading-7 ${
              dark ? "text-white/60" : "text-slate-500"
            }`}
          >
            {subtitle}
          </p>
        )}
      </div>
      {children}
    </div>
  )
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string }>
}) {
  const { lang } = await params
  const locale = hasLocale(lang) ? lang : "ar"
  const dict = await getDictionary(locale)
  return {
    title: dict.meta.homeTitle,
    description: dict.meta.homeDescription,
  }
}

export default async function HomePage({
  params,
}: {
  params: Promise<{ lang: string }>
}) {
  const { lang } = await params
  if (!hasLocale(lang)) notFound()
  const locale: Locale = lang
  const dict = await getDictionary(locale)
  const properties = await getProperties()

  /*
   * Homepage listed-rooms section: a small, de-duplicated set of listings that
   * are genuinely available right now. We drop rented/sold items, require at
   * least one real image, prefer listings with an Arabic title, put admin
   * "featured" picks first, then fill the rest with the newest available. We
   * never repeat a listing and never mix rented listings in.
   */
  const ARABIC_LETTER = /[\u0600-\u06FF]/
  const listedRooms = (() => {
    const seen = new Set<string>()
    const out: typeof properties = []
    const pool = properties
      .filter((p) => p.status !== "rented")
      .filter((p) => p.images.length > 0)
      .filter((p) => p.purpose === "rent")
      .sort((a, b) => {
        if (a.featured !== b.featured) return a.featured ? -1 : 1
        return new Date(b.dateAdded).getTime() - new Date(a.dateAdded).getTime()
      })
    // First pass: prefer listings whose own title is in Arabic.
    for (const p of pool) {
      if (out.length >= 4) break
      if (!ARABIC_LETTER.test(p.name.ar)) continue
      if (seen.has(p.slug)) continue
      seen.add(p.slug)
      out.push(p)
    }
    // Second pass: top up to 3–4 with any other available listing.
    if (out.length < 3) {
      for (const p of pool) {
        if (out.length >= 4) break
        if (seen.has(p.slug)) continue
        seen.add(p.slug)
        out.push(p)
      }
    }
    return out
  })()

  const typeCounts = properties.reduce<Record<string, number>>((acc, p) => {
    acc[p.type] = (acc[p.type] ?? 0) + 1
    return acc
  }, {})

  const faqs = locale === "ar"
    ? [
        { q: "أين أجد سكنات في اسطنبول؟", a: "تصفح صفحة العقارات، ثم فلتر حسب السعر، المساحة، عدد الغرف والحي. يمكنك أيضاً تصفح صفحات الأحياء والجامعات للعثور على خيارات قريبة منك." },
        { q: "كم سعر اجار غرفة في اسطنبول؟", a: "يعتمد السعر على الحي، المساحة، التأثيث والقرب من وسائل النقل/الجامعات. عادةً تبدأ أسعار اجار غرفة في اسطنبول من مبالغ متوسطة وتزيد في الأحياء المركزية." },
        { q: "هل توجد شقق للايجار في اسطنبول للطلاب؟", a: "نعم، نعرض شققاً وسكناً طلابياً قرب الجامعات، مع تفاصيل وأسعار واضحة في كل إعلان." },
        { q: "ما المستندات المطلوبة لاستئجار شقة في اسطنبول؟", a: "عادة: جواز سفر/إقامة، عقد إيجار، ودفعة أولى (إيجار + depozito). راجع العقد بنفسك أو مع مختص قبل التوقيع." },
      ]
    : [
        { q: "Where can I find housing in Istanbul?", a: "Browse the properties page, then filter by price, area, rooms and district. You can also browse district and university pages to find options near you." },
        { q: "How much is rent for a room in Istanbul?", a: "It depends on the district, size, furnishing and proximity to transport/universities. Room rents in Istanbul usually start at mid-range prices and increase in central districts." },
        { q: "Are there apartments for rent in Istanbul for students?", a: "Yes — we list apartments and student housing near universities, with clear details and prices in every listing." },
        { q: "What documents are needed to rent an apartment in Istanbul?", a: "Typically: passport/residence permit, rental contract, and an upfront payment (rent + deposit). Review the contract yourself or with a specialist before signing." },
      ]

  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a },
    })),
  }

  return (
    <>
      {/* ============================== HERO ============================== */}
      <section className="relative overflow-hidden bg-ink-950 text-white">
        <HeroParallax images={heroImages} />
        <div className="absolute inset-0 bg-gradient-to-br from-ink-950/96 via-ink-950/82 to-brand-900/78" />
        <div className="hero-glow absolute inset-0" />
        {/* Subtle grain overlay for texture */}
        <div className="grain absolute inset-0" />

        <div className="relative mx-auto max-w-6xl px-5 py-16 sm:px-8 sm:py-24">
          <span className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.18em] text-gold-300">
            <span className="h-px w-7 bg-gold-400/70" />
            {dict.hero.badge}
          </span>

          <h1 className="mt-4 max-w-3xl font-heading text-[1.6rem] font-bold leading-[1.12] sm:text-4xl lg:text-[2.6rem]">
            {dict.hero.title1}{" "}
            <span className="text-gradient-gold">{dict.hero.titleHighlight}</span>
          </h1>

          <p className="mt-5 max-w-2xl text-base leading-8 text-white/75 sm:text-lg">
            {dict.hero.subtitle}
          </p>

          <div className="mt-9">
            <SearchBox locale={locale} dict={dict} />
          </div>

          <div className="mt-10 flex flex-wrap items-center gap-3">
            <Link
              href={`/${locale}/properties?purpose=rent`}
              className="btn-gold inline-flex items-center justify-center gap-2 rounded-full px-7 py-3.5 text-sm font-bold"
            >
              <Send className="size-4" />
              {dict.common.forRent}
            </Link>
            <a
              href={buildWhatsAppHref(
                "905432466309",
                locale,
                locale === "ar" ? "سؤال عن سكن" : "Housing question",
                locale === "ar"
                  ? "سؤال عن سكن في إسطنبول"
                  : "Question about housing in Istanbul",
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 rounded-full border border-white/20 bg-white/10 px-6 py-3.5 text-sm font-bold text-white transition hover:bg-white/20"
            >
              <MessageCircle className="size-4 text-gold-300" />
              {locale === "ar" ? "اسأل عن سكن" : "Ask about housing"}
            </a>
          </div>
        </div>
      </section>

      {/* ============================== CATEGORIES ============================== */}
      <section className="bg-white py-10 lg:py-12">
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <SectionHead
            title={dict.sections.browseTitle}
            subtitle={dict.sections.browseSubtitle}
          />

          <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
            {(Object.keys(dict.propertyTypes) as PropertyTypeKey[]).map((key, index) => {
              const Icon = typeIcons[key]
              const count = typeCounts[key] ?? 0
              return (
                <Reveal key={key} delay={index * 0.04} className="h-full">
                  <Link
                    href={`/${locale}/properties?type=${key}`}
                    className="group relative flex h-full items-center gap-3 overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-4 transition duration-300 hover:-translate-y-0.5 hover:border-brand-300 hover:shadow-lg hover:shadow-brand-900/5"
                  >
                    {/* A hairline that draws in from the start edge on hover:
                        cheap, and it makes the whole tile feel responsive. */}
                    <span className="absolute inset-x-0 bottom-0 h-0.5 origin-left scale-x-0 bg-gradient-to-r from-brand-600 to-gold-400 transition-transform duration-300 group-hover:scale-x-100 rtl:origin-right" />

                    <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-brand-50 to-sand-100 text-brand-700 ring-1 ring-brand-100 transition duration-300 group-hover:from-brand-600 group-hover:to-brand-800 group-hover:text-white group-hover:ring-brand-600">
                      <Icon className="size-5" />
                    </span>

                    <div className="min-w-0 flex-1">
                      <h3 className="truncate font-heading text-base font-bold text-ink-900 transition group-hover:text-brand-700">
                        {dict.propertyTypes[key]}
                      </h3>
                      <p className="mt-0.5 text-xs font-medium text-slate-600">
                        {count} {dict.common.properties}
                      </p>
                    </div>

                    <ArrowUpRight className="size-4 shrink-0 text-slate-300 transition duration-300 group-hover:-translate-y-0.5 group-hover:text-brand-600 rtl:-scale-x-100" />
                  </Link>
                </Reveal>
              )
            })}
          </div>
        </div>
      </section>

      {/* ========================== LISTED ROOMS ========================== */}
      {listedRooms.length > 0 && (
      <section className="bg-sand-50 py-10 lg:py-12">
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <SectionHead
            title={dict.sections.availableTitle}
            subtitle={dict.sections.availableSubtitle}
          >
            <Link
              href={`/${locale}/properties`}
              className="inline-flex items-center gap-2 rounded-full border border-slate-300 px-5 py-2.5 text-sm font-bold text-ink-900 transition hover:border-brand-400 hover:text-brand-700"
            >
              {dict.sections.viewAllProperties}
              <ArrowUpRight className="size-4 text-brand-600 rtl:-scale-x-100" />
            </Link>
          </SectionHead>

          <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {listedRooms.map((property, index) => (
              <Reveal key={property.slug} delay={index * 0.05} className="h-full">
                <PropertyCard
                  property={property}
                  locale={locale}
                  dict={dict}
                  className="h-full"
                />
              </Reveal>
            ))}
          </div>
        </div>
      </section>
      )}

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />

      {/* ========================== HOW IT WORKS ========================== */}
      <section className="relative overflow-hidden bg-ink-950 py-12 text-white lg:py-16">
        <div className="bg-grid-dark absolute inset-0 opacity-25" />
        <div className="orb-gold absolute -end-32 top-0 size-[26rem] rounded-full opacity-70" />
        <div className="orb-brand absolute -start-32 bottom-0 size-[26rem] rounded-full opacity-70" />

        <div className="relative mx-auto max-w-6xl px-5 sm:px-8">
          <SectionHead
            tone="dark"
            title={locale === "ar" ? "كيف تستخدم المنصة" : "How to use the platform"}
            subtitle={
              locale === "ar"
                ? "أربع خطوات واضحة: ابحث، قارن، تواصل، واتفق مباشرة مع المعلن."
                : "Four clear steps: search, compare, contact, and agree directly with the advertiser."
            }
          />
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {(locale === "ar"
              ? [
                  { n: "01", t: "ابحث", d: "حدد المنطقة والميزانية ونوع السكن، ثم استخدم الفلاتر.", Icon: SearchCheck, anim: "animate-icon-tilt" },
                  { n: "02", t: "قارن", d: "راجع الصور والتفاصيل والأسعار في أكثر من إعلان.", Icon: Building, anim: "animate-icon-bob" },
                  { n: "03", t: "تواصل", d: "تواصل مع المعلن مباشرة لترتيب المعاينة.", Icon: MessageCircle, anim: "animate-icon-bob" },
                  { n: "04", t: "اتفق", d: "العقد والدفع يتمان بينك وبين المالك أو المعلن مباشرة.", Icon: KeyRound, anim: "animate-icon-pulse" },
                ]
              : [
                  { n: "01", t: "Search", d: "Set your area, budget and housing type, then use the filters.", Icon: SearchCheck, anim: "animate-icon-tilt" },
                  { n: "02", t: "Compare", d: "Check photos, details and prices across more than one listing.", Icon: Building, anim: "animate-icon-bob" },
                  { n: "03", t: "Contact", d: "Message the advertiser directly to arrange a viewing.", Icon: MessageCircle, anim: "animate-icon-bob" },
                  { n: "04", t: "Agree", d: "The contract and payment happen directly between you and the owner or advertiser.", Icon: KeyRound, anim: "animate-icon-pulse" },
                ]
            ).map((step) => (
              <Reveal key={step.n} delay={0}>
                <div className="group relative h-full overflow-hidden rounded-2xl border border-white/10 bg-white/[0.055] p-5 transition duration-300 hover:-translate-y-1 hover:border-gold-400/35 hover:bg-white/[0.08]">
                  <span className="absolute end-4 top-4 text-[10px] font-black tracking-[0.2em] text-white/20">
                    {step.n}
                  </span>
                  <span className="grid size-12 place-items-center rounded-2xl bg-gold-400/15 text-gold-300 ring-1 ring-gold-400/25">
                    <step.Icon className={`size-6 ${step.anim}`} />
                  </span>
                  <h3 className="mt-4 font-heading text-base font-bold text-white">
                    {step.t}
                  </h3>
                  <p className="mt-1.5 text-sm leading-6 text-white/55">{step.d}</p>
                </div>
              </Reveal>
            ))}
          </div>

          <Link
            href={`/${locale}/properties?purpose=rent`}
            className="mt-8 inline-flex items-center gap-2 rounded-full border border-gold-400/35 bg-gold-400/10 px-5 py-2.5 text-sm font-bold text-gold-200 transition hover:bg-gold-400 hover:text-ink-950"
          >
            {locale === "ar" ? "ابدأ بتصفح السكنات" : "Start browsing homes"}
            <ArrowUpRight className="size-4 rtl:-scale-x-100" />
          </Link>
        </div>
      </section>

      {/* ========================== TOOLS ========================== */}
      <section className="bg-sand-50 py-10 lg:py-12">
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <SectionHead
            title={locale === "ar" ? "أدوات تساعدك على القرار" : "Tools to help you decide"}
            subtitle={
              locale === "ar"
                ? "أدوات مجانية تحسب وتقترح — بدون تسجيل."
                : "Free tools that calculate and suggest — no sign-up."
            }
          />
          <div className="mt-8 grid gap-3 sm:grid-cols-3">
            {[
              {
                href: `/${locale}/match`,
                icon: "🎯",
                t: locale === "ar" ? "ابحث عن عقار يناسبك" : "Find a property that suits you",
                d:
                  locale === "ar"
                    ? "ثلاثة أسئلة سريعة تقترح العقارات المناسبة لميزانيتك."
                    : "Three quick questions suggest properties that fit your budget.",
              },
            ].map((tool) => (
              <Link
                key={tool.href}
                href={tool.href}
                className="group flex items-start gap-4 rounded-2xl bg-sand-50 p-5 ring-1 ring-slate-200/70 transition hover:-translate-y-0.5 hover:bg-white hover:ring-brand-300 hover:shadow-md"
              >
                <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-white text-xl shadow-sm ring-1 ring-slate-200/70">
                  {tool.icon}
                </span>
                <span className="min-w-0">
                  <span className="block font-heading text-sm font-bold text-ink-900 group-hover:text-brand-700">
                    {tool.t}
                  </span>
                  <span className="mt-1 block text-xs leading-5 text-slate-500">
                    {tool.d}
                  </span>
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ========================== FAQ ========================== */}
      <section className="bg-white py-10 lg:py-12">
        <div className="mx-auto max-w-3xl px-5 sm:px-8">
          <SectionHead
            title={locale === "ar" ? "أسئلة شائعة" : "Frequently asked questions"}
            subtitle={
              locale === "ar"
                ? "إجابات سريعة على أكثر الأسئلة شيوعاً."
                : "Quick answers to the most common questions."
            }
          />
          <div className="mt-8 space-y-3">
            {faqs.map((f, i) => (
              <details
                key={i}
                className="group rounded-2xl border border-slate-200/80 bg-sand-50 p-4 open:bg-white open:shadow-sm"
              >
                <summary className="cursor-pointer list-none font-heading text-base font-bold text-ink-900 marker:content-none">
                  <span className="flex items-center justify-between gap-3">
                    {f.q}
                    <span className="text-gold-500 transition group-open:rotate-45">+</span>
                  </span>
                </summary>
                <p className="mt-3 text-sm leading-7 text-slate-600">{f.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* ========================== HOUSING IN ISTANBUL ========================== */}
      <section className="bg-white py-10 lg:py-12">
        <div className="mx-auto max-w-3xl px-5 sm:px-8">
          <span className="block h-px w-7 bg-gold-500" />
          <h2 className="mt-4 font-heading text-xl font-bold leading-tight text-ink-900 sm:text-[1.6rem]">
            {locale === "ar" ? "السكن في إسطنبول" : "Housing in Istanbul"}
          </h2>
          <div className="mt-3 space-y-4 text-[14px] leading-8 text-slate-600 sm:text-[15px]">
            {locale === "ar" ? (
              <>
                <p>
                  إسطنبول مدينة تستقبل كل عام طلاباً وزواراً ومقيمين جدداً من
                  داخل تركيا وخارجها، والبحث عن سكن مناسب — قرب الجامعة، وسائل
                  النقل، وبميزانية معقولة — قد يبدو معقّداً لمن لا يعرف الأحياء
                  أو لا يتقن اللغة.
                </p>
                <p>
                  إسكان منصة تساعد الأجانب والطلاب على إيجاد غرف وشقق للإيجار
                  بمعلومات واضحة بالعربية والإنجليزية، ومقارنة الأسعار والموقع
                  والمرافق، والتصفية حسب الحي أو الجامعة أو الميزانية، ثم التواصل
                  مع المالك أو المعلن مباشرة لترتيب المعاينة والاتفاق على العقد.
                </p>
              </>
            ) : (
              <>
                <p>
                  Istanbul welcomes students, visitors and new residents every
                  year, and finding suitable housing — near a university, close
                  to public transport, and within budget — can feel complicated
                  for anyone who does not know the districts or speak the
                  language.
                </p>
                <p>
                  Iskan is a platform that helps foreigners and students find
                  rooms and apartments for rent with clear information in
                  Arabic and English, compare price, location and amenities,
                  filter by district, university or budget, and contact the
                  owner or advertiser directly to arrange a viewing and agree
                  on the contract.
                </p>
              </>
            )}
          </div>
        </div>
      </section>

      {/* ========================== CTA ========================== */}
      <section className="bg-sand-50 py-10 lg:py-12">
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-brand-900 via-ink-900 to-ink-950 px-6 py-12 text-white sm:px-12 sm:py-16">
            <div className="bg-grid-dark absolute inset-0 opacity-25" />
            <div className="hero-glow absolute inset-0 opacity-70" />
            <div className="relative mx-auto max-w-2xl text-center">
              <h2 className="font-heading text-xl font-bold leading-tight sm:text-[1.6rem]">
                {dict.sections.ctaTitle}
              </h2>
              <p className="mx-auto mt-3 max-w-xl text-[14px] sm:text-[15px] leading-7 text-white/65">
                {dict.sections.ctaSubtitle}
              </p>
              <div className="mt-8 flex justify-center">
                <Link
                  href={`/${locale}/submit`}
                  className="btn-gold inline-flex w-full items-center justify-center gap-2 rounded-full px-7 py-3.5 text-sm font-bold sm:w-auto"
                >
                  <Plus className="size-4" />
                  {dict.nav.submit}
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  )
}
