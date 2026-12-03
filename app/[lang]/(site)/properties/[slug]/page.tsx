import Link from "next/link"
import Image from "next/image"
import type { ReactNode } from "react"
import { notFound } from "next/navigation"
import {
  AlertCircle,
  ArrowUpRight,
  Bath,
  BedDouble,
  Building2,
  CalendarDays,
  Car,
  Check,
  ChevronLeft,
  ChevronRight,
  Flag,
  Images,
  Layers,
  Mail,
  MapPin,
  Phone,
  Ruler,
  ShieldAlert,
  ShieldCheck,
  Sofa,
  User,
} from "lucide-react"
import { PropertyGallery } from "@/components/property-gallery"
import { PriceDisplay } from "@/components/price-display"
import { PropertyMap } from "@/components/admin/location-picker"
import { StickyActions } from "@/components/sticky-actions"
import { VideoTour } from "@/components/video-tour"
import { PropertyShare } from "@/components/property-share"
import { TrackPropertyView } from "@/components/track-property-view"
import { RecentlyViewed } from "@/components/recently-viewed"
import { getDictionary, hasLocale, type Locale } from "@/lib/i18n"
import { formatPrice } from "@/lib/format"
import { getAccountById, getListingOwner } from "@/lib/accounts"
import { getProperties, getStoredProperty } from "@/lib/properties-store"
import { normalizePhone, toPublicProperty } from "@/lib/properties"
import { defaultRentAdvertiser } from "@/lib/default-advertiser"
import { getCityCenter } from "@/lib/istanbul"
import { WhatsAppIcon } from "@/components/whatsapp-icon"

export const dynamic = "force-dynamic"

type PageProps = {
  params: Promise<{ lang: string; slug: string }>
}

export async function generateMetadata({ params }: PageProps) {
  const { lang, slug } = await params
  const locale = hasLocale(lang) ? lang : "ar"
  const property = await getStoredProperty(slug)
  const dict = await getDictionary(locale)
  if (!property) {
    return { title: dict.meta.propertiesTitle }
  }
  const name = property.name[locale]
  const description = property.description[locale].slice(0, 160)
  const image = property.images[0]
  return {
    title: `${name} — ${dict.brand.name}`,
    description,
    keywords: [
      name,
      dict.cities[property.city],
      dict.propertyTypes[property.type],
      property.purpose === "rent" ? dict.common.forRent : dict.common.forSale,
      "إسطنبول",
      "Istanbul",
      "iskantr.com",
    ],
    alternates: {
      canonical: `https://iskantr.com/${locale}/properties/${slug}`,
      languages: {
        ar: `https://iskantr.com/ar/properties/${slug}`,
        en: `https://iskantr.com/en/properties/${slug}`,
      },
    },
    openGraph: {
      title: name,
      description,
      url: `https://iskantr.com/${locale}/properties/${slug}`,
      type: "article",
      images: image ? [{ url: image, width: 1200, height: 630, alt: name }] : [],
    },
    twitter: {
      card: "summary_large_image",
      title: name,
      description,
      images: image ? [image] : [],
    },
  }
}

/** Small labelled section heading with a hairline accent. */
function SectionTitle({ children }: { children: ReactNode }) {
  return (
    <div className="flex items-center gap-3">
      <span className="h-px w-7 bg-gold-500" />
      <h2 className="font-heading text-lg font-bold text-ink-900">{children}</h2>
    </div>
  )
}

export default async function PropertyDetailPage({ params }: PageProps) {
  const { lang, slug } = await params
  if (!hasLocale(lang)) notFound()
  const locale: Locale = lang
  const isAr = locale === "ar"
  const dict = await getDictionary(locale)

  const storedProperty = await getStoredProperty(slug)
  if (!storedProperty) notFound()

  // The public site is rental-only: sale listings are never exposed.
  if (storedProperty.purpose === "sale") notFound()

  // Strip private operational data before anything is rendered or passed to a
  // client component (whose props end up in the public RSC payload).
  const property = toPublicProperty(storedProperty)
  const mapCenter = getCityCenter(property.city)

  const name = property.name[locale]
  const city = dict.cities[property.city]
  const purposeLabel =
    property.purpose === "rent" ? dict.common.forRent : dict.common.forSale
  const purposeChip =
    property.purpose === "rent"
      ? "border-brand-500/30 bg-brand-500/10 text-brand-700"
      : "border-gold-500/40 bg-gold-500/10 text-gold-600"
  const isRented = property.status === "rented"
  const statusLabel = isRented
    ? (locale === "ar" ? "تم التأجير" : "Rented")
    : (locale === "ar" ? "متوفر الآن" : "Available now")
  const statusChip = isRented
    ? "bg-rose-50 text-rose-700 ring-rose-200"
    : "bg-emerald-50 text-emerald-700 ring-emerald-200"
  const perMonth = property.pricePerMonth ? ` ${dict.common.perMonth}` : ""

  type Feature = {
    icon: typeof BedDouble
    label: string
    value: string
  }

  const quickFacts: Feature[] = [
    property.bedrooms > 0 && {
      icon: BedDouble,
      label: dict.common.beds,
      value: `${property.bedrooms}`,
    },
    property.bathrooms > 0 && {
      icon: Bath,
      label: dict.common.baths,
      value: `${property.bathrooms}`,
    },
    property.livingRooms > 0 && {
      icon: Sofa,
      label: dict.common.livingRooms,
      value: `${property.livingRooms}`,
    },
    property.area > 0 && {
      icon: Ruler,
      label: dict.common.area,
      value: `${property.area} ${dict.common.sqm}`,
    },
    property.netArea !== undefined && {
      icon: Ruler,
      label: dict.common.netArea,
      value: `${property.netArea} ${dict.common.sqm}`,
    },
    property.floorLabel && {
      icon: Layers,
      label: dict.common.floor,
      value: property.floorLabel[locale],
    },
    (!property.floorLabel && property.floor !== undefined) && {
      icon: Layers,
      label: dict.common.floor,
      value: `${property.floor}`,
    },
    property.parking > 0 && {
      icon: Car,
      label: dict.common.parking,
      value: `${property.parking}`,
    },
    property.yearBuilt > 0 && {
      icon: CalendarDays,
      label: dict.common.yearBuilt,
      value: `${property.yearBuilt}`,
    },
  ].filter((item): item is Feature => Boolean(item))

  const advertiser =
    property.advertiser ??
    (property.purpose === "rent" ? defaultRentAdvertiser : undefined)
  const isOfficeAdvertiser = advertiser
    ? /^(إسكان العقارية|اسكان العقارية|Iskan Real Estate|iskan)$/i.test(
        advertiser.name.ar,
      ) ||
      /^(إسكان العقارية|اسكان العقارية|Iskan Real Estate|iskan)$/i.test(
        advertiser.name.en,
      )
    : false

  /**
   * Ownership lives in D1, never in the property JSON — otherwise this id
   * would be serialized into the RSC payload and readable by any visitor.
   */
  const ownership = await getListingOwner(property.slug)
  const ownerAccount = ownership
    ? await getAccountById(ownership.ownerId)
    : null
  const verifiedAdvertiser =
    ownerAccount?.status === "active" && Boolean(ownerAccount.verifiedAt)
  const canReport = Boolean(ownership) && !isOfficeAdvertiser

  /** The single contact identity shown on the page. */
  const contact = advertiser
    ? {
        name: advertiser.name[locale],
        label: dict.common.advertiser,
        whatsapp: normalizePhone(advertiser.whatsapp),
        phone: normalizePhone(advertiser.phone || advertiser.whatsapp),
        email: advertiser.email,
        isOffice: isOfficeAdvertiser,
      }
    : {
        name: property.agent.name[locale],
        label: dict.common.agent,
        whatsapp: normalizePhone(property.agent.phone),
        phone: normalizePhone(property.agent.phone),
        email: property.agent.email,
        isOffice: true,
      }

  const whatsappHref = `https://wa.me/${contact.whatsapp}?text=${encodeURIComponent(
    locale === "ar"
      ? `مرحباً إسكان، شاهدت الإعلان: ${name} (مرجع: ${property.referenceNo ?? slug}) في ${city}. الرابط: https://iskantr.com/${locale}/properties/${slug}. أرغب بترتيب معاينة ومعرفة التفاصيل.`
      : `Hello Iskan! I saw this listing: ${name} (ref: ${property.referenceNo ?? slug}) in ${city}. Link: https://iskantr.com/${locale}/properties/${slug}. I'd like to arrange a viewing and get more details.`,
  )}`

  const allProperties = await getProperties()

  const related = [
    ...allProperties.filter(
      (p) =>
        p.slug !== slug &&
        (p.city === property.city || p.type === property.type),
    ),
    ...allProperties.filter(
      (p) => p.slug !== slug && p.city !== property.city && p.type !== property.type,
    ),
  ].slice(0, 3)

  // Structured data for search engines (RealEstateListing schema).
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "RealEstateListing",
    name: property.name[locale],
    description: property.description[locale],
    url: `https://iskantr.com/${locale}/properties/${property.slug}`,
    datePosted: property.dateAdded,
    dateModified: property.lastUpdated || property.dateAdded,
    sku: property.referenceNo || property.slug,
    image: property.images[0] ?? undefined,
    offers: {
      "@type": "Offer",
      price: property.price,
      priceCurrency: property.currency || "TRY",
      availability:
        property.status === "rented"
          ? "https://schema.org/SoldOut"
          : "https://schema.org/InStock",
    },
    address: {
      "@type": "PostalAddress",
      addressLocality: city,
      addressCountry: "TR",
    },
    numberOfRooms: property.bedrooms,
    numberOfBathroomsTotal: property.bathrooms,
    floorSize: {
      "@type": "QuantitativeValue",
      value: property.area,
      unitCode: "MTK",
    },
    provider: {
      "@type": "RealEstateAgent",
      name: "Iskan Real Estate",
      url: "https://iskantr.com",
    },
  }

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <TrackPropertyView slug={property.slug} />
      {/* ============================== Listing ============================== */}
      <section className="bg-sand-50">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <nav className="flex flex-wrap items-center gap-2 py-5 text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-400">
            <Link href={`/${locale}`} className="transition hover:text-ink-900">
              {dict.nav.home}
            </Link>
            <ChevronRight className="size-3 rtl:hidden" />
            <ChevronLeft className="size-3 ltr:hidden" />
            <Link
              href={`/${locale}/properties`}
              className="transition hover:text-ink-900"
            >
              {dict.nav.properties}
            </Link>
            <ChevronRight className="size-3 rtl:hidden" />
            <ChevronLeft className="size-3 ltr:hidden" />
            <span className="truncate text-slate-500">{name}</span>
          </nav>

          <div className="grid gap-6 pb-16 pt-2 lg:grid-cols-[minmax(0,1fr)_380px] lg:gap-8">
            {/* Compact header so the name and price are visible before the photos on mobile. */}
            <div className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-slate-200/70 lg:hidden">
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className={`inline-flex items-center rounded-full border px-3 py-1 text-[11px] font-bold uppercase tracking-[0.14em] ${purposeChip}`}
                >
                  {purposeLabel}
                </span>
                <span
                  className={`inline-flex items-center rounded-full px-3 py-1 text-[11px] font-bold uppercase tracking-[0.14em] ring-1 ${statusChip}`}
                >
                  {statusLabel}
                </span>
                <span className="inline-flex items-center rounded-full bg-slate-100 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.14em] text-slate-600">
                  {dict.propertyTypes[property.type]}
                </span>
                {property.installment && (
                  <span className="inline-flex items-center rounded-full bg-blue-50 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.14em] text-blue-700 ring-1 ring-blue-200">
                    {dict.common.installment}
                  </span>
                )}
                {property.underConstruction && (
                  <span className="inline-flex items-center rounded-full bg-amber-50 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.14em] text-amber-700 ring-1 ring-amber-200">
                    {dict.common.underConstruction}
                  </span>
                )}
                {property.readyToMove && (
                  <span className="inline-flex items-center rounded-full bg-teal-50 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.14em] text-teal-700 ring-1 ring-teal-200">
                    {dict.common.readyToMove}
                  </span>
                )}
                {property.luxury && (
                  <span className="inline-flex items-center rounded-full bg-ink-900 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.14em] text-gold-300 ring-1 ring-ink-900">
                    {dict.common.luxury}
                  </span>
                )}
                {property.seaView && (
                  <span className="inline-flex items-center rounded-full bg-sky-50 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.14em] text-sky-700 ring-1 ring-sky-200">
                    {dict.common.seaView}
                  </span>
                )}
              </div>
              <h1 className="mt-3 font-heading text-[1.5rem] font-bold leading-[1.2] text-ink-900">
                {name}
              </h1>
              <p className="mt-2 flex items-center gap-2 text-sm font-medium leading-6 text-slate-500">
                <MapPin className="mt-0.5 size-4 shrink-0 text-brand-600" />
                <span>{city}</span>
              </p>
              <p className="mt-4 font-heading text-[1.75rem] font-bold leading-none text-ink-900">
                <PriceDisplay value={property.price} currency={property.currency} />
                <span className="ms-1.5 text-sm font-medium text-slate-400">
                  {perMonth}
                </span>
              </p>
            </div>

            {/* ---------------------------- Media + content ---------------------------- */}
            <div className="min-w-0">
              <div className="overflow-hidden rounded-3xl bg-white shadow-sm ring-1 ring-slate-200/70">
                <PropertyGallery
                  images={property.images}
                  slug={property.slug}
                  name={`${name} — ${city}`}
                  locale={locale}
                  dict={dict}
                />
              </div>

              {property.videos && property.videos.length > 0 && (
                <div className="mt-6 rounded-3xl bg-white p-5 shadow-sm ring-1 ring-slate-200/70 sm:p-6">
                  <SectionTitle>{dict.common.videoTour}</SectionTitle>
                  <div className="mt-4">
                    <VideoTour
                      videos={property.videos}
                      poster={property.images[0]}
                      locale={locale}
                    />
                  </div>
                </div>
              )}

              <div className="mt-6 rounded-3xl bg-white p-6 shadow-sm ring-1 ring-slate-200/70 sm:p-8">
                <SectionTitle>{dict.common.description}</SectionTitle>
                <p className="mt-4 whitespace-pre-line text-[15px] leading-8 text-slate-600">
                  {property.description[locale]}
                </p>
              </div>

              {property.requirements && (
                <div className="mt-6 rounded-3xl border border-amber-200/80 bg-amber-50/70 p-6 sm:p-8">
                  <div className="flex items-center gap-2.5">
                    <AlertCircle className="size-5 shrink-0 text-amber-600" />
                    <h2 className="font-heading text-lg font-bold text-amber-900">
                      {dict.common.requirements}
                    </h2>
                  </div>
                  <p className="mt-4 whitespace-pre-line text-[15px] leading-8 text-amber-900/90">
                    {property.requirements[locale]}
                  </p>
                </div>
              )}

              {property.amenities.length > 0 && (
                <div className="mt-6 rounded-3xl bg-white p-6 shadow-sm ring-1 ring-slate-200/70 sm:p-8">
                  <SectionTitle>{dict.common.amenities}</SectionTitle>
                  <ul className="mt-5 grid gap-3 sm:grid-cols-2">
                    {property.amenities.map((amenity) => (
                      <li
                        key={amenity}
                        className="flex items-center gap-3 rounded-2xl bg-sand-50 px-4 py-3 text-sm font-semibold text-ink-800"
                      >
                        <span className="inline-flex size-6 shrink-0 items-center justify-center rounded-full bg-brand-600 text-white">
                          <Check className="size-3.5" />
                        </span>
                        {dict.amenities[amenity]}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="mt-6 rounded-3xl bg-white p-6 shadow-sm ring-1 ring-slate-200/70 sm:p-8">
                <SectionTitle>
                  {isAr ? "تفاصيل الإيجار" : "Rental details"}
                </SectionTitle>
                <dl className="mt-5 grid gap-3 sm:grid-cols-2">
                  {property.referenceNo && (
                    <div className="rounded-2xl bg-sand-50 px-4 py-3">
                      <dt className="text-xs font-bold text-slate-500">{isAr ? "رقم مرجعي" : "Reference"}</dt>
                      <dd className="mt-1 text-sm font-bold text-ink-900">{property.referenceNo}</dd>
                    </div>
                  )}
                  <div
                    className={`rounded-2xl px-4 py-3 ${
                      isRented ? "bg-rose-50" : "bg-emerald-50"
                    }`}
                  >
                    <dt
                      className={`text-xs font-bold ${
                        isRented ? "text-rose-700" : "text-emerald-700"
                      }`}
                    >
                      {isAr ? "الحالة" : "Status"}
                    </dt>
                    <dd
                      className={`mt-1 text-sm font-bold ${
                        isRented ? "text-rose-900" : "text-emerald-900"
                      }`}
                    >
                      {statusLabel}
                    </dd>
                  </div>
                  {property.lastUpdated && (
                    <div className="rounded-2xl bg-sand-50 px-4 py-3">
                      <dt className="text-xs font-bold text-slate-500">{isAr ? "آخر تحديث" : "Last updated"}</dt>
                      <dd className="mt-1 text-sm font-bold text-ink-900">{property.lastUpdated}</dd>
                    </div>
                  )}
                  {property.billsIncluded !== undefined && (
                    <div className="rounded-2xl bg-sand-50 px-4 py-3">
                      <dt className="text-xs font-bold text-slate-500">{isAr ? "الفواتير مشمولة" : "Bills included"}</dt>
                      <dd className="mt-1 text-sm font-bold text-ink-900">
                        {property.billsIncluded ? (isAr ? "نعم" : "Yes") : (isAr ? "لا" : "No")}
                        {property.billsIncludedItems && property.billsIncludedItems.length > 0 && (
                          <span className="mt-1 block text-xs font-semibold text-slate-600">
                            {property.billsIncludedItems
                              .map((item) =>
                                isAr
                                  ? { electricity: "كهرباء", water: "ماء", gas: "غاز", internet: "إنترنت" }[item]
                                  : { electricity: "Electricity", water: "Water", gas: "Gas", internet: "Internet" }[item],
                              )
                              .join(" · ")}
                          </span>
                        )}
                      </dd>
                    </div>
                  )}
                  {property.deposit !== undefined && (
                    <div className="rounded-2xl bg-sand-50 px-4 py-3">
                      <dt className="text-xs font-bold text-slate-500">{isAr ? "الوديعة" : "Deposit"}</dt>
                      <dd className="mt-1 text-sm font-bold text-ink-900">{property.deposit}</dd>
                    </div>
                  )}
                  {property.commission !== undefined && (
                    <div className="rounded-2xl bg-sand-50 px-4 py-3">
                      <dt className="text-xs font-bold text-slate-500">{isAr ? "العمولة" : "Commission"}</dt>
                      <dd className="mt-1 text-sm font-bold text-ink-900">{property.commission}</dd>
                    </div>
                  )}
                  {property.contractDuration && (
                    <div className="rounded-2xl bg-sand-50 px-4 py-3">
                      <dt className="text-xs font-bold text-slate-500">{isAr ? "مدة العقد" : "Contract duration"}</dt>
                      <dd className="mt-1 text-sm font-bold text-ink-900">
                        {property.contractDuration === "monthly" ? (isAr ? "شهري" : "Monthly") : property.contractDuration === "6months" ? (isAr ? "6 أشهر" : "6 months") : (isAr ? "سنوي" : "Yearly")}
                      </dd>
                    </div>
                  )}
                  {property.availableFrom && (
                    <div className="rounded-2xl bg-sand-50 px-4 py-3">
                      <dt className="text-xs font-bold text-slate-500">{isAr ? "تاريخ التوفر" : "Available from"}</dt>
                      <dd className="mt-1 text-sm font-bold text-ink-900">{property.availableFrom}</dd>
                    </div>
                  )}
                  {property.addressRegistration !== undefined && (
                    <div className="rounded-2xl bg-sand-50 px-4 py-3">
                      <dt className="text-xs font-bold text-slate-500">{isAr ? "تسجيل عنوان (Adres Kaydı)" : "Address registration"}</dt>
                      <dd className="mt-1 text-sm font-bold text-ink-900">{property.addressRegistration ? (isAr ? "نعم" : "Yes") : (isAr ? "لا" : "No")}</dd>
                    </div>
                  )}
                  {property.furnished !== undefined && (
                    <div className="rounded-2xl bg-sand-50 px-4 py-3">
                      <dt className="text-xs font-bold text-slate-500">{isAr ? "مفروش" : "Furnished"}</dt>
                      <dd className="mt-1 text-sm font-bold text-ink-900">{property.furnished ? (isAr ? "نعم" : "Yes") : (isAr ? "لا" : "No")}</dd>
                    </div>
                  )}
                  {property.furnishedItems && (
                    <div className="rounded-2xl bg-sand-50 px-4 py-3 sm:col-span-2">
                      <dt className="text-xs font-bold text-slate-500">{isAr ? "محتويات الغرفة" : "Room contents"}</dt>
                      <dd className="mt-1 text-sm font-bold text-ink-900">{property.furnishedItems[locale]}</dd>
                    </div>
                  )}
                  {property.audience && (
                    <div className="rounded-2xl bg-sand-50 px-4 py-3">
                      <dt className="text-xs font-bold text-slate-500">{isAr ? "السكن مخصص لـ" : "Housing for"}</dt>
                      <dd className="mt-1 text-sm font-bold text-ink-900">
                        {property.audience === "youth" ? (isAr ? "ذكور" : "Males") : property.audience === "girls" ? (isAr ? "إناث" : "Females") : property.audience === "families" ? (isAr ? "عائلات" : "Families") : (isAr ? "الجميع" : "Any")}
                      </dd>
                    </div>
                  )}
                  {property.peopleCount !== undefined && (
                    <div className="rounded-2xl bg-sand-50 px-4 py-3">
                      <dt className="text-xs font-bold text-slate-500">{isAr ? "عدد الأشخاص" : "People count"}</dt>
                      <dd className="mt-1 text-sm font-bold text-ink-900">{property.peopleCount}</dd>
                    </div>
                  )}
                  {property.nearestTransport && (
                    <div className="rounded-2xl bg-sand-50 px-4 py-3">
                      <dt className="text-xs font-bold text-slate-500">{isAr ? "أقرب مواصلات" : "Nearest transport"}</dt>
                      <dd className="mt-1 text-sm font-bold text-ink-900">{property.nearestTransport[locale]}{property.transportMinutes !== undefined ? ` (${property.transportMinutes} ${isAr ? "دقيقة" : "min"})` : ""}</dd>
                    </div>
                  )}
                  {property.nearestUniversity && (
                    <div className="rounded-2xl bg-sand-50 px-4 py-3">
                      <dt className="text-xs font-bold text-slate-500">{isAr ? "أقرب جامعة" : "Nearest university"}</dt>
                      <dd className="mt-1 text-sm font-bold text-ink-900">{property.nearestUniversity}{property.universityMinutes !== undefined ? ` (${property.universityMinutes} ${isAr ? "دقيقة" : "min"})` : ""}</dd>
                    </div>
                  )}
                  {property.elevator !== undefined && (
                    <div className="rounded-2xl bg-sand-50 px-4 py-3">
                      <dt className="text-xs font-bold text-slate-500">{isAr ? "مصعد" : "Elevator"}</dt>
                      <dd className="mt-1 text-sm font-bold text-ink-900">{property.elevator ? (isAr ? "نعم" : "Yes") : (isAr ? "لا" : "No")}</dd>
                    </div>
                  )}
                </dl>
              </div>

              {mapCenter && (
                <div className="mt-6 rounded-3xl bg-white p-6 shadow-sm ring-1 ring-slate-200/70 sm:p-8">
                  <SectionTitle>{dict.common.locationOnMap}</SectionTitle>
                  <p className="mt-2 flex items-center gap-2 text-sm font-semibold text-slate-500">
                    <MapPin className="size-4 text-brand-600" />
                    {city}
                  </p>
                  <div className="mt-4">
                    <PropertyMap
                      lat={mapCenter[0]}
                      lng={mapCenter[1]}
                      locale={locale}
                    />
                  </div>
                </div>
              )}
            </div>

            {/* ---------------------------- Sticky summary ---------------------------- */}
            <aside className="space-y-4 lg:sticky lg:top-24 lg:self-start">
              <div className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-slate-200/70">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`inline-flex items-center rounded-full border px-3 py-1 text-[11px] font-bold uppercase tracking-[0.14em] ${purposeChip}`}
                  >
                    {purposeLabel}
                  </span>
                  <span
                    className={`inline-flex items-center rounded-full px-3 py-1 text-[11px] font-bold uppercase tracking-[0.14em] ring-1 ${statusChip}`}
                  >
                    {statusLabel}
                  </span>
                  <span className="inline-flex items-center rounded-full bg-slate-100 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.14em] text-slate-600">
                    {dict.propertyTypes[property.type]}
                  </span>
                  {property.citizenshipEligible === true && (
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.14em] text-emerald-700 ring-1 ring-emerald-200">
                      <ShieldCheck className="size-3.5" />
                      {dict.common.citizenshipEligibleShort}
                    </span>
                  )}
                  {property.installment && (
                    <span className="inline-flex items-center rounded-full bg-blue-50 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.14em] text-blue-700 ring-1 ring-blue-200">
                      {dict.common.installment}
                    </span>
                  )}
                  {property.underConstruction && (
                    <span className="inline-flex items-center rounded-full bg-amber-50 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.14em] text-amber-700 ring-1 ring-amber-200">
                      {dict.common.underConstruction}
                    </span>
                  )}
                  {property.readyToMove && (
                    <span className="inline-flex items-center rounded-full bg-teal-50 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.14em] text-teal-700 ring-1 ring-teal-200">
                      {dict.common.readyToMove}
                    </span>
                  )}
                  {property.luxury && (
                    <span className="inline-flex items-center rounded-full bg-ink-900 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.14em] text-gold-300 ring-1 ring-ink-900">
                      {dict.common.luxury}
                    </span>
                  )}
                  {property.seaView && (
                    <span className="inline-flex items-center rounded-full bg-sky-50 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.14em] text-sky-700 ring-1 ring-sky-200">
                      {dict.common.seaView}
                    </span>
                  )}
                </div>

                <p className="mt-3 font-heading text-[1.3rem] font-bold leading-[1.2] text-ink-900 sm:text-[1.6rem]">
                  {name}
                </p>

                <p className="mt-3 flex items-center gap-2 text-sm font-medium leading-6 text-slate-500">
                  <MapPin className="mt-0.5 size-4 shrink-0 text-brand-600" />
                  <span>{city}</span>
                </p>

                <div className="mt-5 rounded-2xl bg-ink-900 px-5 py-4 text-white">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-white/50">
                    {dict.common.price}
                  </p>
                  <p className="mt-1 font-heading text-2xl font-bold leading-none">
                    <PriceDisplay value={property.price} currency={property.currency} />
                    <span className="ms-1.5 text-sm font-medium text-white/60">
                      {perMonth}
                    </span>
                  </p>
                </div>


                {quickFacts.length > 0 ? (
                  <dl className="mt-5 grid grid-cols-2 gap-2">
                    {quickFacts.map((fact) => (
                      <div
                        key={fact.label}
                        className="flex items-center gap-2.5 rounded-2xl bg-sand-50 px-3.5 py-2.5"
                      >
                        <fact.icon className="size-4 shrink-0 text-brand-600" />
                        <div className="min-w-0">
                          <dt className="truncate text-[10px] font-bold uppercase tracking-[0.1em] text-slate-400">
                            {fact.label}
                          </dt>
                          <dd className="truncate font-heading text-sm font-bold text-ink-900">
                            {fact.value}
                          </dd>
                        </div>
                      </div>
                    ))}
                  </dl>
                ) : (
                  <div className="mt-5 grid grid-cols-2 gap-2">
                    <div className="flex items-center gap-2.5 rounded-2xl bg-sand-50 px-3.5 py-2.5">
                      <Building2 className="size-4 shrink-0 text-brand-600" />
                      <div className="min-w-0">
                        <dt className="truncate text-[10px] font-bold uppercase tracking-[0.1em] text-slate-400">
                          {dict.common.propertyType}
                        </dt>
                        <dd className="truncate font-heading text-sm font-bold text-ink-900">
                          {dict.propertyTypes[property.type]}
                        </dd>
                      </div>
                    </div>
                    <div className="flex items-center gap-2.5 rounded-2xl bg-sand-50 px-3.5 py-2.5">
                      <MapPin className="size-4 shrink-0 text-brand-600" />
                      <div className="min-w-0">
                        <dt className="truncate text-[10px] font-bold uppercase tracking-[0.1em] text-slate-400">
                          {dict.common.cityLabel}
                        </dt>
                        <dd className="truncate font-heading text-sm font-bold text-ink-900">
                          {city}
                        </dd>
                      </div>
                    </div>
                  </div>
                )}

                <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3">
                  <p className="flex items-center gap-2 text-xs font-semibold text-slate-400">
                    <CalendarDays className="size-3.5" />
                    {dict.common.dateAdded} {property.dateAdded}
                  </p>
                  {property.images.length > 0 && (
                    <p className="flex items-center gap-2 text-xs font-semibold text-slate-400">
                      <Images className="size-3.5" />
                      {property.images.length} {dict.common.photos}
                    </p>
                  )}
                </div>

                <div className="mt-3 flex items-center gap-2">
                  <PropertyShare locale={locale} title={name} className="flex-1 justify-center" />
                </div>
              </div>

              {/* Contact */}
              <div
                data-nosnippet
                className="rounded-3xl border-2 border-brand-200 bg-white p-6 shadow-sm"
              >
                <div className="flex items-center gap-4">
                  <span className="inline-flex size-14 shrink-0 items-center justify-center rounded-2xl bg-brand-50 p-1">
                    {contact.isOffice ? (
                      <Image
                        src="/iskan-logo.png"
                        alt={contact.name}
                        width={256}
                        height={144}
                        className="h-auto w-full object-contain"
                      />
                    ) : (
                      <User className="size-6 text-brand-700" />
                    )}
                  </span>
                  <div className="min-w-0">
                    <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-brand-700">
                      {contact.label}
                    </p>
                    <p className="mt-0.5 truncate font-heading text-lg font-bold text-ink-900">
                      {contact.name}
                    </p>
                    {verifiedAdvertiser && (
                      <span className="mt-1 inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700 ring-1 ring-emerald-200">
                        <ShieldCheck className="size-3" />
                        {dict.common.verifiedAdvertiser}
                      </span>
                    )}
                  </div>
                </div>

                <div className="mt-5 grid gap-2.5">
                  <a
                    href={whatsappHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2 rounded-2xl bg-[#25D366] px-5 py-3.5 text-sm font-bold text-white shadow-lg shadow-emerald-600/20 transition hover:bg-[#1eb85a]"
                  >
                    <WhatsAppIcon className="size-4.5" />
                    {dict.common.whatsapp}
                  </a>
                  <a
                    href={`tel:+${contact.whatsapp}`}
                    className="inline-flex items-center justify-center gap-2 rounded-2xl bg-ink-900 px-5 py-3.5 text-sm font-bold text-white transition hover:bg-ink-800"
                  >
                    <Phone className="size-4.5" />
                    {dict.common.callNow}
                  </a>
                </div>

                <div className="mt-4 space-y-0.5 border-t border-slate-100 pt-3">
                  <a
                    href={`tel:+${contact.phone}`}
                    className="flex items-center gap-3 rounded-xl px-2.5 py-2 text-sm font-semibold text-ink-700 transition hover:bg-sand-50"
                  >
                    <Phone className="size-4 text-brand-600" />
                    <span dir="ltr">+{contact.phone}</span>
                  </a>
                  {contact.email && (
                    <a
                      href={`mailto:${contact.email}`}
                      className="flex items-center gap-3 rounded-xl px-2.5 py-2 text-sm font-semibold text-ink-700 transition hover:bg-sand-50"
                    >
                      <Mail className="size-4 text-brand-600" />
                      <span className="truncate">{contact.email}</span>
                    </a>
                  )}
                  {canReport && ownership && (
                    <Link
                      href={`/${locale}/report?user=${encodeURIComponent(ownership.ownerId)}`}
                      className="flex items-center gap-3 rounded-xl px-2.5 py-2 text-xs font-bold text-slate-400 transition hover:bg-rose-50 hover:text-rose-600"
                    >
                      <Flag className="size-4" />
                      {dict.report.title}
                    </Link>
                  )}
                </div>
              </div>

              <div className="rounded-2xl border border-rose-200 bg-rose-50/70 p-4">
                <div className="flex items-start gap-3">
                  <ShieldAlert className="mt-0.5 size-4 shrink-0 text-rose-500" />
                  <div>
                    <p className="mt-1 text-[13px] leading-6 text-rose-700/90">
                      {locale === "ar"
                        ? "لا تحوّل عربوناً أو أي مبلغ قبل معاينة العقار وتوقيع العقد. إسكان لا تطلب تحويلاً مالياً عبر واتساب. إذا طلب منك أحد ذلك، أبلغنا فوراً. نحن لسنا مسؤولون عن أي مشاكل تقع بين الطرفين."
                        : "Never transfer a deposit or any money before viewing the property and signing the contract. Iskan never asks for a bank transfer over WhatsApp. If someone does, report it immediately. We are not responsible for any issues between the parties."}
                    </p>
                    <div className="mt-2 flex flex-wrap items-center gap-3">
                      <Link
                        href={`/${locale}/safety`}
                        className="text-xs font-bold text-rose-700 underline underline-offset-2 transition hover:text-rose-900"
                      >
                        {locale === "ar"
                          ? "دليل التعامل الآمن"
                          : "Safe viewing guide"}
                      </Link>
                      <Link
                        href={`/${locale}/report${ownership ? `?user=${encodeURIComponent(ownership.ownerId)}` : ""}`}
                        className="text-xs font-bold text-rose-700 underline underline-offset-2 transition hover:text-rose-900"
                      >
                        {locale === "ar" ? "أبلغ عن طلب مشبوه" : "Report a suspicious request"}
                      </Link>
                    </div>
                  </div>
                </div>
              </div>

              {property.citizenshipEligible === false && (
                <div className="flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50/70 p-4">
                  <ShieldAlert className="mt-0.5 size-4 shrink-0 text-amber-600" />
                  <div>
                    <p className="text-sm font-bold text-amber-800">
                      {dict.common.citizenshipTitle}
                    </p>
                    <p className="mt-1 text-[13px] leading-6 text-amber-700/90">
                      {dict.common.citizenshipNotEligible}
                    </p>
                  </div>
                </div>
              )}

              <Link
                href={`/${locale}/properties`}
                className="inline-flex items-center gap-2 px-1 text-sm font-bold text-slate-500 transition hover:text-brand-700"
              >
                <ArrowUpRight className="size-4 rtl:-scale-x-100" />
                {dict.common.backToListings}
              </Link>
            </aside>
          </div>
        </div>
      </section>

      {/* ============================== Related ============================== */}
      {related.length > 0 && (
        <section className="border-t border-slate-200/80 bg-white py-14 lg:py-16">
          <div className="mx-auto max-w-6xl px-5 sm:px-8">
            <div className="flex items-end justify-between gap-4">
              <h2 className="font-heading text-2xl font-bold text-ink-900">
                {dict.common.relatedProperties}
              </h2>
              <Link
                href={`/${locale}/properties`}
                className="hidden items-center gap-1.5 text-sm font-bold text-brand-700 transition hover:text-brand-800 sm:inline-flex"
              >
                {dict.common.viewAll}
                <ArrowUpRight className="size-4 rtl:-scale-x-100" />
              </Link>
            </div>

            <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {related.map((item) => (
                <Link
                  key={item.slug}
                  href={`/${locale}/properties/${item.slug}`}
                  className="group"
                >
                  <div className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-slate-100">
                    {item.images[0] && (
                      <Image
                        src={item.images[0]}
                        alt={item.name[locale]}
                        fill
                        sizes="(min-width: 1024px) 33vw, 100vw"
                        className="object-cover transition duration-700 group-hover:scale-105"
                      />
                    )}
                  </div>
                  <div className="mt-4 flex items-start justify-between gap-4">
                    <div className="min-w-0">
                      <h3 className="truncate font-heading text-base font-bold text-ink-900 transition group-hover:text-brand-700">
                        {item.name[locale]}
                      </h3>
                      <p className="mt-1 flex items-center gap-1.5 text-xs font-medium text-slate-400">
                        <MapPin className="size-3.5 text-brand-600" />
                        {dict.cities[item.city]}
                      </p>
                    </div>
                    <p className="shrink-0 text-sm font-bold text-ink-900">
                      <PriceDisplay value={item.price} currency={item.currency} />
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      <section className="mx-auto max-w-6xl px-5 py-10 sm:px-8">
        <RecentlyViewed
          properties={allProperties}
          locale={locale}
          dict={dict}
          excludeSlug={property.slug}
        />
      </section>

      <StickyActions
        locale={locale}
        dict={dict}
        slug={property.slug}
        name={name}
        whatsapp={contact.whatsapp}
      />
    </>
  )
}
