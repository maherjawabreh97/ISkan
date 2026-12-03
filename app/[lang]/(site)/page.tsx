import Link from "next/link"
import Image from "next/image"
import type { ReactNode } from "react"
import { notFound } from "next/navigation"
import { SafeImage, IMAGE_FALLBACK_SRC } from "@/components/safe-image"
import {
  ArrowUpRight,
  Award,
  Bath,
  BedDouble,
  BedSingle,
  Briefcase,
  Building2,
  Home as HomeIcon,
  Hotel,
  KeyRound,
  Map,
  MapPin,
  MessageCircle,
  Plus,
  Ruler,
  SearchCheck,
  Send,
  ShieldCheck,
  Users,
  Building,
} from "lucide-react"
import { PropertyCard } from "@/components/property-card"
import { PriceDisplay } from "@/components/price-display"
import { SearchBox } from "@/components/search-box"
import { Reveal } from "@/components/reveal"
import { HeroParallax } from "@/components/hero-parallax"
import { Counter } from "@/components/counter"
import { ListingTicker } from "@/components/listing-ticker"
import type { PropertyTypeKey } from "@/lib/dictionaries/types"
import { getDictionary, hasLocale, type Locale } from "@/lib/i18n"
import { getProperties } from "@/lib/properties-store"
import { formatPrice } from "@/lib/format"
import { WhatsAppIcon } from "@/components/whatsapp-icon"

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
            className={`mt-2 text-[15px] leading-7 ${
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

  const byNewest = [...properties].sort(
    (a, b) =>
      new Date(b.dateAdded).getTime() - new Date(a.dateAdded).getTime(),
  )

  const featured = properties.some((property) => property.featured)
    ? properties.filter((property) => property.featured).slice(0, 6)
    : byNewest.slice(0, 6)

  const featuredSlugs = new Set(featured.map((property) => property.slug))
  const latest = byNewest
    .filter((property) => !featuredSlugs.has(property.slug))
    .slice(0, 6)

  const typeCounts = properties.reduce<Record<string, number>>((acc, p) => {
    acc[p.type] = (acc[p.type] ?? 0) + 1
    return acc
  }, {})

  const faqs = locale === "ar"
    ? [
        { q: "أين أجد سكنات في اسطنبول؟", a: "تصفح صفحة العقارات، ثم فلتر حسب السعر، المساحة، عدد الغرف والحي. يمكنك أيضاً التواصل مع مستشارنا لاقتراح سكنات في اسطنبول تناسب ميزانيتك." },
        { q: "كم سعر اجار غرفة في اسطنبول؟", a: "يعتمد السعر على الحي، المساحة، التأثيث والقرب من وسائل النقل/الجامعات. عادةً تبدأ أسعار اجار غرفة في اسطنبول من مبالغ متوسطة وتزيد في الأحياء المركزية." },
        { q: "هل توجد شقق للايجار في اسطنبول للطلاب؟", a: "نعم، نوفر شقق للايجار في اسطنبول وسكنات طلابية قرب الجامعات، مع إدراجات موثقة وأسعار شفافة." },
        { q: "ما المستندات المطلوبة لاستئجار شقة في اسطنبول؟", a: "عادة: جواز سفر/إقامة، عقد إيجار، ودفعة أولى (إيجار + depozito). نساعدك في مراجعة العقد وتجنب الاحتيال." },
      ]
    : [
        { q: "Where can I find housing in Istanbul?", a: "Browse the properties page, then filter by price, area, rooms and district. You can also contact our consultant for housing in Istanbul that fits your budget." },
        { q: "How much is rent for a room in Istanbul?", a: "It depends on the district, size, furnishing and proximity to transport/universities. Room rents in Istanbul usually start at mid-range prices and increase in central districts." },
        { q: "Are there apartments for rent in Istanbul for students?", a: "Yes — we offer apartments for rent in Istanbul and student housing near universities, with verified listings and transparent pricing." },
        { q: "What documents are needed to rent an apartment in Istanbul?", a: "Typically: passport/residence permit, rental contract, and an upfront payment (rent + deposit). We help review contracts and avoid fraud." },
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

  const stats = [
    { value: properties.length, suffix: "", label: dict.hero.statProperties, icon: Building },
    { value: 12, suffix: "", label: dict.hero.statCities, icon: MapPin },
    { value: 5, suffix: "", label: dict.hero.statYears, icon: Award },
    { value: 5000, suffix: "+", label: dict.hero.statCustomers, icon: Users },
  ]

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

          {/* Quick stats */}
          <dl className="mt-10 flex flex-wrap gap-x-10 gap-y-5">
            {stats.map((stat) => (
              <div key={stat.label}>
                <dt className="sr-only">{stat.label}</dt>
                <dd className="font-heading text-2xl font-bold text-white sm:text-[1.75rem]">
                  <Counter to={stat.value} suffix={stat.suffix} />
                </dd>
                <dd className="mt-1 flex items-center gap-1.5 text-xs font-medium text-white/55">
                  <stat.icon className="size-3.5 text-gold-400" />
                  {stat.label}
                </dd>
              </div>
            ))}
          </dl>

          <div className="mt-10 flex flex-wrap items-center gap-3">
            <Link
              href={`/${locale}/properties?purpose=rent`}
              className="btn-gold inline-flex items-center justify-center gap-2 rounded-full px-7 py-3.5 text-sm font-bold"
            >
              <Send className="size-4" />
              {dict.common.forRent}
            </Link>
            <a
              href="https://wa.me/905432466309?text=Verify%20with%20consultant"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 rounded-full border border-white/20 bg-white/10 px-6 py-3.5 text-sm font-bold text-white transition hover:bg-white/20"
            >
              <ShieldCheck className="size-4 text-gold-300" />
              {locale === "ar" ? "تحقق مع مستشار" : "Verify with consultant"}
            </a>
          </div>
        </div>
      </section>

      <ListingTicker
        properties={byNewest.slice(0, 5)}
        locale={locale}
        dict={dict}
      />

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

      {/* ========================== FEATURED ========================== */}
      <section className="bg-sand-50 py-10 lg:py-12">
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <SectionHead
            title={dict.sections.featuredTitle}
            subtitle={dict.sections.featuredSubtitle}
          >
            <Link
              href={`/${locale}/properties`}
              className="inline-flex items-center gap-2 rounded-full bg-ink-900 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-ink-800"
            >
              {dict.common.viewAll}
              <ArrowUpRight className="size-4 rtl:-scale-x-100" />
            </Link>
          </SectionHead>

          {featured.length > 0 && (
            <Reveal delay={0} className="mb-6">
              <Link
                href={`/${locale}/properties/${featured[0].slug}`}
                className="group relative grid overflow-hidden rounded-3xl bg-ink-950 text-white shadow-luxe lg:grid-cols-[1.15fr_1fr]"
              >
                <div className="relative aspect-[16/10] lg:aspect-auto lg:min-h-[420px]">
                  <SafeImage
                    src={featured[0].images[0] || IMAGE_FALLBACK_SRC}
                    alt={featured[0].name[locale]}
                    fill
                    priority
                    sizes="(min-width: 1024px) 55vw, 100vw"
                    className="object-cover transition duration-700 group-hover:scale-[1.03]"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-ink-950/80 via-ink-950/20 to-transparent lg:bg-gradient-to-r lg:from-transparent lg:via-ink-950/10 lg:to-ink-950/70" />
                  <span className="absolute start-4 top-4 inline-flex items-center gap-1.5 rounded-full bg-gold-400 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.14em] text-ink-950">
                    <Award className="size-3.5" />
                    {locale === "ar" ? "عرض مميز" : "Featured"}
                  </span>
                </div>
                <div className="flex min-w-0 flex-col justify-center gap-5 p-6 sm:p-8 lg:p-10">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-white/[0.08] px-3 py-1 text-[11px] font-bold text-white/80 ring-1 ring-white/10">
                      <MapPin className="size-3.5 shrink-0 text-gold-300" />
                      {dict.cities[featured[0].city]}
                    </span>
                  </div>

                  <h3 className="line-clamp-2 font-heading text-2xl font-bold leading-[1.35] text-white sm:text-[1.75rem]">
                    {featured[0].name[locale]}
                  </h3>

                  <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1 rounded-2xl border border-white/10 bg-white/[0.06] px-4 py-3">
                    <span className="font-heading text-2xl font-bold leading-none text-gold-300 sm:text-3xl">
                      <PriceDisplay value={featured[0].price} currency={featured[0].currency} />
                    </span>
                    {featured[0].pricePerMonth ? (
                      <span className="text-sm font-medium text-white/60">
                        {dict.common.perMonth}
                      </span>
                    ) : null}
                  </div>

                  <div className="flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-white/10 pt-4 text-xs font-semibold text-white/70">
                    {featured[0].bedrooms > 0 && (
                      <span className="inline-flex items-center gap-1.5">
                        <BedDouble className="size-3.5 shrink-0 text-gold-300" />
                        {featured[0].bedrooms} {dict.common.beds}
                      </span>
                    )}
                    {featured[0].bathrooms > 0 && (
                      <span className="inline-flex items-center gap-1.5">
                        <Bath className="size-3.5 shrink-0 text-gold-300" />
                        {featured[0].bathrooms} {dict.common.baths}
                      </span>
                    )}
                    {featured[0].area > 0 && (
                      <span className="inline-flex items-center gap-1.5">
                        <Ruler className="size-3.5 shrink-0 text-gold-300" />
                        {featured[0].area} {dict.common.sqm}
                      </span>
                    )}
                  </div>

                  <span className="mt-1 inline-flex items-center gap-1.5 text-sm font-bold text-gold-300 transition group-hover:gap-2.5">
                    {locale === "ar" ? "عرض تفاصيل العقار" : "View property details"}
                    <ArrowUpRight className="size-4 rtl:-scale-x-100" />
                  </span>
                </div>
              </Link>
            </Reveal>
          )}

          <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {featured.slice(1).map((property, index) => (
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

      {/* ========================== LATEST ========================== */}
      {latest.length > 0 && (
      <section className="bg-white py-10 lg:py-12">
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <SectionHead
            title={dict.sections.latestTitle}
            subtitle={dict.sections.latestSubtitle}
          >
            <Link
              href={`/${locale}/properties`}
              className="inline-flex items-center gap-2 rounded-full border border-slate-300 px-5 py-2.5 text-sm font-bold text-ink-900 transition hover:border-brand-400 hover:text-brand-700"
            >
              {dict.common.viewAll}
              <ArrowUpRight className="size-4 text-brand-600 rtl:-scale-x-100" />
            </Link>
          </SectionHead>

          <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {latest.map((property, index) => (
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
            title={locale === "ar" ? "من البحث إلى المفتاح" : "From search to keys"}
            subtitle={
              locale === "ar"
                ? "أربع خطوات واضحة، بدون مفاجآت وبدون أتعاب خفية."
                : "Four clear steps, no surprises and no hidden fees."
            }
          />
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {(locale === "ar"
              ? [
                  { n: "01", t: "استشارة", d: "نحدد ميزانيتك وعدد الأشخاص والحي الأنسب لك.", Icon: MessageCircle, anim: "animate-icon-bob" },
                  { n: "02", t: "اختيار", d: "نرشح سكنات مطابقة ونرتب جولة حضورياً أو عبر الفيديو.", Icon: SearchCheck, anim: "animate-icon-tilt" },
                  { n: "03", t: "تحقق", d: "نتأكد من الملكية وشروط العقد والوديعة قبل التوقيع.", Icon: ShieldCheck, anim: "animate-icon-pulse" },
                  { n: "04", t: "تسليم", d: "توقيع العقد وتسجيل العنوان وتسليم المفاتيح.", Icon: KeyRound, anim: "animate-icon-bob" },
                ]
              : [
                  { n: "01", t: "Consult", d: "We define your budget, household size and best district.", Icon: MessageCircle, anim: "animate-icon-bob" },
                  { n: "02", t: "Shortlist", d: "We suggest matching homes and arrange a tour in person or on video.", Icon: SearchCheck, anim: "animate-icon-tilt" },
                  { n: "03", t: "Verify", d: "We check ownership, contract terms and the deposit before signing.", Icon: ShieldCheck, anim: "animate-icon-pulse" },
                  { n: "04", t: "Move in", d: "Contract signed, address registered and keys handed over.", Icon: KeyRound, anim: "animate-icon-bob" },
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
              <p className="mx-auto mt-3 max-w-xl text-[15px] leading-7 text-white/65">
                {dict.sections.ctaSubtitle}
              </p>
              <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
                <Link
                  href={`/${locale}/submit`}
                  className="btn-gold inline-flex w-full items-center justify-center gap-2 rounded-full px-7 py-3.5 text-sm font-bold sm:w-auto"
                >
                  <Plus className="size-4" />
                  {dict.nav.submit}
                </Link>
                <a
                  href="https://wa.me/905432466309"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-white/20 bg-white/10 px-7 py-3.5 text-sm font-bold text-white transition hover:bg-white/20 sm:w-auto"
                >
                  <WhatsAppIcon className="size-4 text-gold-300" />
                  {dict.common.whatsapp}
                </a>
                <a
                  href={`mailto:Iskanrealestatetr@gmail.com`}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-white/20 px-7 py-3.5 text-sm font-bold text-white/90 transition hover:bg-white/10 sm:w-auto"
                >
                  {dict.sections.ctaButton}
                  <ArrowUpRight className="size-4 rtl:-scale-x-100" />
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  )
}
