import type { Locale } from "@/lib/i18n"

type PageLabels = Record<string, string>

const AR_PAGE_LABELS: PageLabels = {
  properties: "صفحة العقارات",
  about: "صفحة من نحن",
  contact: "صفحة تواصل معنا",
  submit: "صفحة إضافة عقار",
  guide: "دليل السكن",
  safety: "صفحة التعامل الآمن",
  "buyer-guide": "دليل المشتري",
  sell: "صفحة بيع عقار",
  match: "صفحة مطابقة العقارات",
  report: "صفحة الإبلاغ عن عقار",
  privacy: "صفحة الخصوصية",
  terms: "صفحة الشروط والأحكام",
  cookies: "صفحة ملفات تعريف الارتباط",
  login: "صفحة تسجيل الدخول",
  register: "صفحة إنشاء حساب",
  account: "صفحة حسابي",
  admin: "لوحة الإدارة",
  istanbul: "صفحة عقارات إسطنبول",
  universities: "صفحة الجامعات",
}

const EN_PAGE_LABELS: PageLabels = {
  properties: "properties page",
  about: "about page",
  contact: "contact page",
  submit: "list a property page",
  guide: "housing guide",
  safety: "safe viewing page",
  "buyer-guide": "buyer guide",
  sell: "sell a property page",
  match: "property matcher",
  report: "report a property page",
  privacy: "privacy page",
  terms: "terms page",
  cookies: "cookies page",
  login: "sign in page",
  register: "register page",
  account: "my account page",
  admin: "admin dashboard",
  istanbul: "Istanbul properties page",
  universities: "universities page",
}

function humanizeSlug(value: string): string {
  return value
    .replace(/-/g, " ")
    .replace(/\b\w/g, (char) => char.toUpperCase())
}

/**
 * Builds a short Arabic/English context label from the current route.
 * `pageTitle` is optional so server-rendered property pages can pass their
 * real (translated) property name instead of a slug-derived fallback.
 */
export function getWhatsAppContext(
  pathname: string,
  locale: Locale,
  pageTitle?: string,
): string {
  const parts = pathname.split("/").filter(Boolean)
  if (parts[0] === "ar" || parts[0] === "en") parts.shift()

  const isAr = locale === "ar"
  const labels = isAr ? AR_PAGE_LABELS : EN_PAGE_LABELS

  if (parts.length === 0) {
    return isAr ? "الصفحة الرئيسية" : "homepage"
  }

  if (parts[0] === "properties" && parts[1]) {
    const name =
      pageTitle?.split("—")[0]?.trim() || humanizeSlug(parts[1])
    return isAr ? `صفحة العقار: ${name}` : `property page: ${name}`
  }

  if (parts[0] === "istanbul" && parts[1]) {
    const district = humanizeSlug(parts[1])
    return isAr
      ? `صفحة إسطنبول – ${district}`
      : `Istanbul page – ${district}`
  }

  if (parts[0] === "universities" && parts[1]) {
    const university = humanizeSlug(parts[1])
    return isAr
      ? `صفحة الجامعات – ${university}`
      : `universities page – ${university}`
  }

  return labels[parts.join("/")] || labels[parts[0]] || (isAr ? "موقع إسكان" : "Iskan website")
}

export function getWhatsAppPrefill(
  context: string,
  locale: Locale,
  pageTitle?: string,
): string {
  const cleanTitle = pageTitle?.split(/\s+[—–]\s+/)[0]?.trim()
  const target = cleanTitle || context
  return locale === "ar"
    ? `مرحباً إسكان، أرغب بالاستفسار عن ${target}.`
    : `Hello Iskan, I'd like to ask about ${target}.`
}

export function buildWhatsAppHref(
  phoneNumber: string,
  locale: Locale,
  context: string,
  pageTitle?: string,
): string {
  const number = phoneNumber.replace(/\D/g, "")
  return `https://wa.me/${number}?text=${encodeURIComponent(
    getWhatsAppPrefill(context, locale, pageTitle),
  )}`
}
