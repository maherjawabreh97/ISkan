import type {
  AmenityKey,
  CityKey,
  LocalizedString,
  PropertyTypeKey,
  PurposeKey,
} from "./dictionaries/types"
import type { CurrencyKey } from "./format"

export interface Property {
  slug: string
  type: PropertyTypeKey
  purpose: PurposeKey
  price: number
  currency?: CurrencyKey
  pricePerMonth?: boolean
  area: number
  netArea?: number
  bedrooms: number
  bathrooms: number
  livingRooms: number
  parking: number
  yearBuilt: number
  floor?: number
  floorLabel?: LocalizedString
  elevator?: boolean
  /** Listing lifecycle: active (default) or rented (kept for SEO/history). */
  status?: "active" | "rented"
  /** Public reference number (e.g. ISK-2026-001). */
  referenceNo?: string
  /** Last content update date (ISO). */
  lastUpdated?: string
  /** Rental-specific fields. */
  billsIncluded?: boolean
  billsIncludedItems?: Array<"electricity" | "water" | "gas" | "internet">
  deposit?: number
  commission?: number
  contractDuration?: "monthly" | "6months" | "yearly"
  availableFrom?: string
  addressRegistration?: boolean
  furnished?: boolean
  furnishedItems?: LocalizedString
  audience?: "youth" | "girls" | "families" | "any"
  peopleCount?: number
  nearestTransport?: LocalizedString
  nearestUniversity?: string
  transportMinutes?: number
  universityMinutes?: number
  citizenshipEligible?: boolean
  /** Available on installment / payment plan. */
  installment?: boolean
  /** Currently under construction (not yet delivered). */
  underConstruction?: boolean
  /** Ready to move in immediately. */
  readyToMove?: boolean
  /** Luxury / premium tier. */
  luxury?: boolean
  /** Sea view. */
  seaView?: boolean
  /** Which side of Istanbul (European/Asian). */
  side?: "european" | "asian"
  city: CityKey
  featured: boolean
  dateAdded: string
  name: LocalizedString
  address: LocalizedString
  description: LocalizedString
  requirements?: LocalizedString
  amenities: AmenityKey[]
  images: string[]
  /** Short video clips (mp4/webm/mov) shown as a video tour on the detail page. */
  videos?: string[]
  agent: {
    name: LocalizedString
    role: string
    phone: string
    email: string
  }
  /** Optional per-listing advertiser (overrides agent). */
  advertiser?: {
    name: LocalizedString
    whatsapp: string
    phone?: string
    email?: string
  }
  /** Optional exact position, picked on a map by the admin. */
  location?: {
    lat: number
    lng: number
    label?: string
  }
}

/**
 * Return a copy safe to send to the public site.
 *
 * Exact coordinates and the free-text address are private operational data:
 * they are useful to the admin for verifying a listing, but publishing them
 * lets anyone pinpoint a home (including an empty one). Public pages use the
 * district centre from `lib/istanbul.ts` instead, and the address is released
 * to a visitor only after a viewing is arranged.
 */
/**
 * Older rows stored the previous office-style name. Public output replaces it
 * with the platform identity so no visitor-facing payload keeps the old wording.
 */
const LEGACY_OFFICE_NAME =
  /^(إسكان|اسكان|إسكان العقارية|اسكان العقارية|Iskan|Iskan Rentals|Iskan Real Estate)$/i
const PLATFORM_NAME = { en: "Iskan", ar: "إسكان" }

function isLegacyOfficeName(name: { en?: string; ar?: string }): boolean {
  return LEGACY_OFFICE_NAME.test(name.ar ?? "") || LEGACY_OFFICE_NAME.test(name.en ?? "")
}

/*
 * Strip pictographs/emoji from public titles. Listings imported from
 * free-form sources sometimes carry a "🏡" prefix; clean, plain titles read
 * better and keep headings honestly in the listing's own language.
 */
const EMOJI_RE =
  /[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\u{2190}-\u{21FF}\u{2B00}-\u{2BFF}\u{FE0F}\u{200D}\u{20E3}]/gu

function stripEmoji(value: string): string {
  return value.replace(EMOJI_RE, "").replace(/\s{2,}/g, " ").trim()
}

function cleanLocalizedString(name: LocalizedString): LocalizedString {
  return { en: stripEmoji(name.en ?? ""), ar: stripEmoji(name.ar ?? "") }
}

export function toPublicProperty(property: Property): Property {
  return {
    ...property,
    name: cleanLocalizedString(property.name),
    address: { en: "", ar: "" },
    location: undefined,
    agent: {
      ...property.agent,
      name: isLegacyOfficeName(property.agent.name)
        ? PLATFORM_NAME
        : property.agent.name,
      role:
        property.agent.role === "real-estate"
          ? "platform"
          : property.agent.role,
    },
    advertiser:
      property.advertiser && isLegacyOfficeName(property.advertiser.name)
        ? { ...property.advertiser, name: PLATFORM_NAME }
        : property.advertiser,
  }
}

/** Normalize a phone/WhatsApp input into an international digits-only form (TR). */
export function normalizePhone(raw: string): string {
  const digits = (raw || "").replace(/\D/g, "")
  if (!digits) return ""
  if (digits.startsWith("90")) return digits
  if (digits.startsWith("0")) return "90" + digits.slice(1)
  if (digits.length === 10) return "90" + digits
  return digits
}
const maveraImages = Array.from(
  { length: 13 },
  (_, index) => `/properties/mavera-3/${String(index + 1).padStart(2, "0")}.jpg`,
)

export const office = {
  name: { en: "Iskan", ar: "إسكان" },
  role: "platform",
  phone: "+905432466309",
  email: "Iskanrealestatetr@gmail.com",
}

export const properties: Property[] = [
  {
    slug: "mavera-3-kayashehir",
    type: "apartment",
    purpose: "sale",
    price: 390000,
    currency: "USD",
    area: 160,
    netArea: 126,
    bedrooms: 3,
    bathrooms: 1,
    livingRooms: 1,
    parking: 0,
    yearBuilt: 0,
    floor: 0,
    floorLabel: { en: "Ground floor (garden)", ar: "طابق حديقة" },
    citizenshipEligible: false,
    city: "kayashehir",
    featured: true,
    dateAdded: "2026-09-26",
    name: {
      en: "Mavera 3 — 3.5+1 Garden Floor Apartment",
      ar: "ماڤيرا 3 — شقة 3.5+1 طابق حديقة",
    },
    address: {
      en: "Mavera 3, Kayashehir, Basaksehir, Istanbul",
      ar: "ماڤيرا 3، كاياشهر، باشاكشهر، إسطنبول",
    },
    description: {
      en: "A spacious 3.5+1 apartment on the ground floor of the Mavera 3 project in Kayashehir, Basaksehir — one of Istanbul's fastest-growing districts. The home offers 160 m² of total area with 126 m² of net usable space, a private garden, three bedrooms and a living room. Priced at 390,000 USD. Please note: this property is not eligible for Turkish citizenship through property investment.",
      ar: "شقة 3.5+1 واسعة في الطابق الأرضي من مشروع ماڤيرا 3 في كاياشهر، باشاكشهر — أحد أسرع أحياء إسطنبول نمواً. توفر الشقة مساحة إجمالية 160 م² بمساحة صافية 126 م²، مع حديقة خاصة وثلاث غرف نوم وصالة. السعر 390.000 دولار أمريكي. تنبيه: هذه العقار غير مناسب للحصول على الجنسية التركية عن طريق الاستثمار العقاري.",
    },
    amenities: ["garden"],
    images: maveraImages,
    agent: office,
  },
  {
    slug: "mavera-3-furnished-rental",
    type: "apartment",
    purpose: "rent",
    price: 35000,
    currency: "TRY",
    pricePerMonth: true,
    area: 160,
    netArea: 126,
    bedrooms: 3,
    bathrooms: 1,
    livingRooms: 1,
    parking: 1,
    yearBuilt: 0,
    floor: 0,
    floorLabel: { en: "Ground floor (garden)", ar: "طابق حديقة" },
    elevator: true,
    status: "active",
    referenceNo: "ISK-2026-002",
    lastUpdated: "2026-10-09",
    billsIncluded: false,
    deposit: 70000,
    commission: 0,
    contractDuration: "yearly",
    availableFrom: "2026-10-09",
    addressRegistration: true,
    furnished: true,
    furnishedItems: { en: "Bed, wardrobe, kitchen, appliances", ar: "سرير، خزانة، مطبخ، أجهزة" },
    audience: "families",
    peopleCount: 4,
    nearestTransport: { en: "Metrobus - 5 min walk", ar: "متروبوس - 5 دقائق مشي" },
    nearestUniversity: "medipol",
    transportMinutes: 5,
    universityMinutes: 15,
    citizenshipEligible: false,
    city: "kayashehir",
    featured: false,
    dateAdded: "2026-10-09",
    name: {
      en: "Mavera 3 — 3.5+1 Furnished Rental",
      ar: "ماڤيرا 3 — شقة 3.5+1 مفروشة للإيجار",
    },
    address: {
      en: "Mavera 3, Kayashehir, Basaksehir, Istanbul",
      ar: "ماڤيرا 3، كاياشهر، باشاكشهر، إسطنبول",
    },
    description: {
      en: "A fully furnished 3.5+1 apartment with a private garden in the Mavera 3 project, Kayashehir. 160 m² total / 126 m² net, three bedrooms, a living room and one bathroom. Available for long-term rent.",
      ar: "شقة 3.5+1 مفروشة بالكامل مع حديقة خاصة في مشروع ماڤيرا 3، كاياشهر. مساحة إجمالية 160 م² وصافية 126 م²، ثلاث غرف نوم وصالة وحمّام واحد. متاحة للإيجار طويل الأمد.",
    },
    requirements: {
      en: "Monthly rent 35,000 ₺. Two-month security deposit. Suitable for families; no smoking indoors. Utilities are paid separately.",
      ar: "الإيجار الشهري 35.000 ₺. تأمين شهرين. مناسب للعائلات؛ يُمنع التدخين داخل الشقة. الفواتير تُدفع بشكل منفصل.",
    },
    amenities: ["furnished", "garden", "parking", "elevator"],
    images: maveraImages,
    agent: office,
  },
]

export const getProperty = (slug: string): Property | undefined =>
  properties.find((property) => property.slug === slug)

export const cityKeys = (): CityKey[] => Array.from(new Set(properties.map((p) => p.city)))
