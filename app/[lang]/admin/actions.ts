"use server"

import { revalidatePath } from "next/cache"
import { headers } from "next/headers"
import { redirect } from "next/navigation"
import {
  clearSessionCookie,
  requireActionUser,
  setSessionCookie,
} from "@/lib/auth"
import {
  banIp,
  clearFailures,
  getBan,
  getFailureCount,
  logEvent,
  maxLoginFailures,
  recordFailure,
  unbanIp,
} from "@/lib/security-store"
import {
  clearPendingRevisions,
  deleteAccount,
  moveListingOwner,
  pendingSlug,
  releaseListing,
  resolveReport,
  resolveRevision,
  setAccountStatus,
  setListingState,
  type AccountStatus,
} from "@/lib/accounts"
import type {
  AmenityKey,
  CityKey,
  PropertyTypeKey,
  PurposeKey,
} from "@/lib/dictionaries/types"
import type { CurrencyKey } from "@/lib/format"
import { hasLocale } from "@/lib/i18n"
import { office, type Property, normalizePhone } from "@/lib/properties"
import {
  getStoredProperty,
  removeProperty,
  slugExists,
  upsertProperty,
} from "@/lib/properties-store"
import {
  getSubmission,
  setSubmissionStatus,
} from "@/lib/submissions-store"
import {
  deleteTestimonial,
  getTestimonial,
  setTestimonialStatus,
} from "@/lib/testimonials-store"
import { deleteUploads } from "@/lib/uploads"
import { isStoredVideoUrl } from "@/lib/videos"
import {
  changeUserPassword,
  getUserByUsername,
  removeUser,
  saveUser,
  verifyPassword,
  type Role,
} from "@/lib/users-store"

function text(formData: FormData, key: string): string {
  return String(formData.get(key) ?? "").trim()
}

/** Clamp the submitted locale to a known value (prevents open redirects). */
function langOf(formData: FormData): string {
  const value = text(formData, "lang")
  return hasLocale(value) ? value : "ar"
}

function numberValue(formData: FormData, key: string): number {
  const value = Number(formData.get(key))
  return Number.isFinite(value) ? value : 0
}

/** Price may include thousand separators (e.g. "400,000" or "400.000"). */
function priceValue(formData: FormData, key: string): number {
  const digits = String(formData.get(key) ?? "").replace(/[^\d]/g, "")
  const value = Number(digits)
  return Number.isFinite(value) ? value : 0
}

function checked(formData: FormData, key: string): boolean {
  const value = formData.get(key)
  return value === "on" || value === "true" || value === "1"
}

function slugify(value: string): string {
  return value
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/[\s_]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60)
}

async function uniqueSlug(base: string): Promise<string> {
  const safeBase = base || "listing"
  let candidate = safeBase
  let index = 1
  while (await slugExists(candidate)) {
    candidate = `${safeBase}-${index}`
    index += 1
  }
  return candidate
}

async function clientIp(): Promise<string> {
  const store = await headers()
  // `cf-connecting-ip` is set (and cannot be spoofed) by Cloudflare.
  return (
    store.get("cf-connecting-ip")?.trim() ||
    store.get("x-real-ip")?.trim() ||
    store.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    "unknown"
  )
}

export async function loginAction(formData: FormData): Promise<void> {
  const lang = langOf(formData)
  const username = text(formData, "username")
  const password = String(formData.get("password") ?? "")
  const userAgent = (await headers()).get("user-agent") ?? ""
  const ip = await clientIp()

  // 1) Honeypot: a hidden field real users never fill. A filled value means an
  //    automated client, so ban the IP immediately without revealing why.
  if (text(formData, "website")) {
    await banIp(ip, { reason: "honeypot", username, userAgent })
    await logEvent({
      type: "bot_blocked",
      ip,
      at: Date.now(),
      username,
      userAgent,
      detail: "honeypot",
    })
    redirect(`/${lang}/admin/login?error=blocked`)
  }

  // 2) Already banned?
  if (await getBan(ip)) {
    redirect(`/${lang}/admin/login?error=blocked`)
  }

  // 3) Too many previous failures — ban and stop.
  if ((await getFailureCount(ip)) >= maxLoginFailures()) {
    await banIp(ip, { reason: "too_many_failures", username, userAgent })
    redirect(`/${lang}/admin/login?error=blocked`)
  }

  // 4) Bot protection is honeypot + per-IP rate limit + the ban above, so no
  //    third-party CAPTCHA script has to run on the page (see proxy.ts CSP).

  const user = await getUserByUsername(username)
  if (!user || !verifyPassword(password, user.passwordHash)) {
    const result = await recordFailure(ip, { username, userAgent })
    await logEvent({
      type: "login_failure",
      ip,
      at: Date.now(),
      username,
      userAgent,
      detail: `failures=${result.count}`,
    })
    if (result.banned) {
      await logEvent({
        type: "ip_banned",
        ip,
        at: Date.now(),
        username,
        userAgent,
        detail: "too_many_failures",
      })
    }
    redirect(`/${lang}/admin/login?error=${result.banned ? "blocked" : "1"}`)
  }

  await clearFailures(ip)
  await logEvent({
    type: "login_success",
    ip,
    at: Date.now(),
    username,
    userAgent,
  })
  await setSessionCookie(user.id, user.role)
  redirect(`/${lang}/admin`)
}

export async function unbanIpAction(formData: FormData): Promise<void> {
  const lang = langOf(formData)
  await requireActionUser(lang, ["admin"])

  const ip = text(formData, "ip")
  if (ip) {
    await unbanIp(ip)
    await logEvent({ type: "ip_unbanned", ip, at: Date.now() })
  }

  revalidatePath(`/${lang}/admin/security`)
  redirect(`/${lang}/admin/security`)
}

export async function logoutAction(formData: FormData): Promise<void> {
  const lang = langOf(formData)
  await clearSessionCookie()
  redirect(`/${lang}/admin/login`)
}

export async function savePropertyAction(formData: FormData): Promise<void> {
  const lang = langOf(formData)
  await requireActionUser(lang, ["admin", "editor"])

  const originalSlug = text(formData, "originalSlug")
  const nameEn = text(formData, "nameEn")
  const nameAr = text(formData, "nameAr")
  const existing = originalSlug
    ? await getStoredProperty(originalSlug)
    : undefined

  const slug = originalSlug
    ? originalSlug
    : await uniqueSlug(slugify(nameEn) || "listing")

  const existingImages = formData.getAll("existingImages").map(String)
  const removedImages = new Set(formData.getAll("removeImage").map(String))
  const keptImages = existingImages.filter((url) => !removedImages.has(url))
  // Only delete media that was really part of this property, so a crafted form
  // cannot point `removeImage` at somebody else's upload.
  await deleteUploads(
    (existing?.images ?? []).filter((url) => removedImages.has(url)),
  )

  const newImages = formData.getAll("newImages").map(String).filter(Boolean)
  const images = [...keptImages, ...newImages]

  const existingVideos = formData
    .getAll("existingVideos")
    .map(String)
    .filter(isStoredVideoUrl)
  const removedVideos = new Set(formData.getAll("removeVideo").map(String))
  const keptVideos = existingVideos.filter((url) => !removedVideos.has(url))
  await deleteUploads(
    (existing?.videos ?? []).filter((url) => removedVideos.has(url)),
  )

  const newVideos = formData
    .getAll("newVideos")
    .map(String)
    .filter(isStoredVideoUrl)
  const videos = [...keptVideos, ...newVideos]

  const purpose = (text(formData, "purpose") || "sale") as PurposeKey
  const floorText = text(formData, "floor")
  const netAreaText = text(formData, "netArea")
  const requirementsAr = text(formData, "requirementsAr")
  const requirementsEn = text(formData, "requirementsEn")
  const floorLabelAr = text(formData, "floorLabelAr")
  const floorLabelEn = text(formData, "floorLabelEn")
  const nearestTransportAr = text(formData, "nearestTransportAr")
  const nearestTransportEn = text(formData, "nearestTransportEn")
  const furnishedItemsAr = text(formData, "furnishedItemsAr")
  const furnishedItemsEn = text(formData, "furnishedItemsEn")

  const property: Property = {
    slug,
    type: (text(formData, "type") || "apartment") as PropertyTypeKey,
    purpose,
    price: priceValue(formData, "price"),
    currency: (text(formData, "currency") || "TRY") as CurrencyKey,
    pricePerMonth: purpose === "rent" ? checked(formData, "pricePerMonth") : false,
    area: numberValue(formData, "area"),
    netArea: netAreaText ? numberValue(formData, "netArea") : undefined,
    bedrooms: numberValue(formData, "bedrooms"),
    bathrooms: numberValue(formData, "bathrooms"),
    livingRooms: numberValue(formData, "livingRooms"),
    parking: numberValue(formData, "parking"),
    yearBuilt: numberValue(formData, "yearBuilt"),
    floor: floorText ? numberValue(formData, "floor") : undefined,
    floorLabel:
      floorLabelAr || floorLabelEn
        ? { ar: floorLabelAr || floorLabelEn, en: floorLabelEn || floorLabelAr }
        : undefined,
    elevator: checked(formData, "elevator"),
    status: (text(formData, "status") || "active") as "active" | "rented",
    referenceNo: text(formData, "referenceNo") || undefined,
    lastUpdated: text(formData, "lastUpdated") || undefined,
    billsIncluded: checked(formData, "billsIncluded"),
    billsIncludedItems: (
      [
        ["billsElectricity", "electricity"],
        ["billsWater", "water"],
        ["billsGas", "gas"],
        ["billsInternet", "internet"],
      ] as const
    )
      .filter(([field]) => checked(formData, field))
      .map(([, key]) => key),
    deposit: numberValue(formData, "deposit") || undefined,
    commission: numberValue(formData, "commission") || undefined,
    contractDuration: (text(formData, "contractDuration") || "monthly") as "monthly" | "6months" | "yearly",
    availableFrom: text(formData, "availableFrom") || undefined,
    addressRegistration: checked(formData, "addressRegistration"),
    furnished: checked(formData, "furnished"),
    furnishedItems:
      furnishedItemsAr || furnishedItemsEn
        ? { ar: furnishedItemsAr || furnishedItemsEn, en: furnishedItemsEn || furnishedItemsAr }
        : undefined,
    audience: (text(formData, "audience") || "any") as "youth" | "girls" | "families" | "any",
    peopleCount: numberValue(formData, "peopleCount") || undefined,
    nearestTransport:
      nearestTransportAr || nearestTransportEn
        ? { ar: nearestTransportAr || nearestTransportEn, en: nearestTransportEn || nearestTransportAr }
        : undefined,
    nearestUniversity: text(formData, "nearestUniversity") || undefined,
    transportMinutes: numberValue(formData, "transportMinutes") || undefined,
    universityMinutes: numberValue(formData, "universityMinutes") || undefined,
    citizenshipEligible: checked(formData, "citizenshipEligible"),
    advertiser: (() => {
      const nameAr = text(formData, "advertiserNameAr")
      const nameEn = text(formData, "advertiserNameEn")
      const whatsapp = text(formData, "advertiserWhatsapp")
      const phone = text(formData, "advertiserPhone")
      const email = text(formData, "advertiserEmail")
      if (!nameAr && !nameEn && !whatsapp && !phone && !email) return undefined
      return {
        name: {
          ar: nameAr || nameEn,
          en: nameEn || nameAr,
        },
        whatsapp: normalizePhone(whatsapp),
        phone: normalizePhone(phone) || undefined,
        email: email || undefined,
      }
    })(),
    location: (() => {
      if (!text(formData, "locationEnabled")) return undefined
      const lat = Number(text(formData, "locationLat"))
      const lng = Number(text(formData, "locationLng"))
      if (!Number.isFinite(lat) || !Number.isFinite(lng)) return undefined
      if (lat === 0 && lng === 0) return undefined
      const label = text(formData, "locationLabel")
      return {
        lat: Number(lat.toFixed(6)),
        lng: Number(lng.toFixed(6)),
        ...(label ? { label } : {}),
      }
    })(),
    city: (text(formData, "city") || "kayashehir") as CityKey,
    featured: checked(formData, "featured"),
    dateAdded: existing?.dateAdded ?? new Date().toISOString().slice(0, 10),
    name: {
      en: nameEn || nameAr,
      ar: nameAr || nameEn,
    },
    address: {
      en:
        text(formData, "addressEn") ||
        existing?.address.en ||
        nameEn ||
        nameAr,
      ar:
        text(formData, "addressAr") ||
        existing?.address.ar ||
        nameAr ||
        nameEn,
    },
    description: {
      en: text(formData, "descriptionEn"),
      ar: text(formData, "descriptionAr"),
    },
    requirements:
      requirementsAr || requirementsEn
        ? {
            en: requirementsEn || requirementsAr,
            ar: requirementsAr || requirementsEn,
          }
        : undefined,
    amenities: formData.getAll("amenities").map(String) as AmenityKey[],
    images: images.length ? images : existing?.images ?? [],
    videos: videos.length ? videos : [],
    agent: existing?.agent ?? office,
  }

  await upsertProperty(property)
  revalidatePath("/", "layout")
  redirect(`/${lang}/admin/properties`)
}

export async function deletePropertyAction(formData: FormData): Promise<void> {
  const lang = langOf(formData)
  await requireActionUser(lang, ["admin", "editor"])

  const slug = text(formData, "slug")
  if (slug) {
    const property = await getStoredProperty(slug)
    await removeProperty(slug)
    await releaseListing(slug)
    if (property) {
      await deleteUploads([...property.images, ...(property.videos ?? [])])
    }
  }

  revalidatePath("/", "layout")
  redirect(`/${lang}/admin/properties`)
}

/** Mark or unmark a single property as featured. */
export async function setFeaturedAction(formData: FormData): Promise<void> {
  const lang = langOf(formData)
  await requireActionUser(lang, ["admin", "editor"])

  const slug = text(formData, "slug")
  const featured = checked(formData, "featured")
  if (!slug) return

  const property = await getStoredProperty(slug)
  if (!property || property.featured === featured) return

  await upsertProperty({ ...property, featured })
  revalidatePath("/", "layout")
}

/** Mark or unmark several properties at once from the admin list. */
export async function setFeaturedBulkAction(formData: FormData): Promise<void> {
  const lang = langOf(formData)
  await requireActionUser(lang, ["admin", "editor"])

  const featured = checked(formData, "featured")
  const slugs = formData
    .getAll("slugs")
    .map((value) => String(value).trim())
    .filter(Boolean)
  if (slugs.length === 0) return

  let changed = false
  for (const slug of slugs) {
    const property = await getStoredProperty(slug)
    if (!property || property.featured === featured) continue
    await upsertProperty({ ...property, featured })
    changed = true
  }

  if (changed) revalidatePath("/", "layout")
}

export async function saveUserAction(formData: FormData): Promise<void> {
  const lang = langOf(formData)
  await requireActionUser(lang, ["admin"])

  const id = text(formData, "id")
  const username = text(formData, "username")
  const name = text(formData, "name")
  const role = (text(formData, "role") || "viewer") as Role
  const password = String(formData.get("password") ?? "")

  if (!username) {
    redirect(`/${lang}/admin/users${id ? `/${id}` : "/new"}?error=1`)
  }

  await saveUser({
    id: id || undefined,
    username,
    name,
    role,
    password: password || undefined,
  })

  revalidatePath("/", "layout")
  redirect(`/${lang}/admin/users`)
}

/**
 * Lets an admin rotate their own password from inside the dashboard.
 *
 * The old password is re-checked here so a stolen session cookie alone is not
 * enough to lock the real owner out, and the session is reissued afterwards so
 * the previous cookie stops being the valid one. Weak and previously-seeded
 * defaults are rejected in the store.
 */
export async function changeOwnPasswordAction(formData: FormData): Promise<void> {
  const lang = langOf(formData)
  const user = await requireActionUser(lang, ["admin", "editor", "viewer"])

  const current = String(formData.get("currentPassword") ?? "")
  const next = String(formData.get("newPassword") ?? "")
  const confirm = String(formData.get("confirmPassword") ?? "")

  if (!user.passwordHash || !verifyPassword(current, user.passwordHash)) {
    redirect(`/${lang}/admin/settings?error=current`)
  }
  if (next !== confirm) {
    redirect(`/${lang}/admin/settings?error=confirm`)
  }

  const result = await changeUserPassword(user.id, next)
  if (!result.ok) {
    redirect(
      `/${lang}/admin/settings?error=${
        result.reason === "too_short" ? "short" : "weak"
      }`,
    )
  }

  // Reissue with a fresh expiry. Other devices keep working until their own
  // cookie lapses, which is the intended trade-off: logging everyone out on a
  // password change would help an attacker who stole the cookie.
  await setSessionCookie(user.id, user.role)
  redirect(`/${lang}/admin/settings?ok=1`)
}

export async function deleteUserAction(formData: FormData): Promise<void> {
  const lang = langOf(formData)
  const actor = await requireActionUser(lang, ["admin"])

  const id = text(formData, "id")
  if (id && id === actor.id) {
    redirect(`/${lang}/admin/users?error=self`)
  }

  if (id) {
    try {
      await removeUser(id)
    } catch (error) {
      if (error instanceof Error && error.message === "LAST_ADMIN") {
        redirect(`/${lang}/admin/users?error=last`)
      }
      throw error
    }
  }

  revalidatePath("/", "layout")
  redirect(`/${lang}/admin/users`)
}

/**
 * Publish a visitor submission: creates a real property from it (in "draft"
 * shape — the admin can refine it afterwards) and marks the request approved.
 */
export async function approveSubmissionAction(formData: FormData): Promise<void> {
  const lang = langOf(formData)
  await requireActionUser(lang, ["admin", "editor"])

  const id = text(formData, "id")
  const submission = id ? await getSubmission(id) : null
  if (!submission) {
    redirect(`/${lang}/admin/submissions?error=notfound`)
  }

  const slug = await uniqueSlug(
    slugify(submission.title) ||
      `${submission.purpose}-${submission.type}-${submission.city}`,
  )

  const property: Property = {
    slug,
    type: submission.type,
    purpose: submission.purpose,
    price: submission.price,
    currency: submission.currency,
    pricePerMonth:
      submission.purpose === "rent" ? submission.pricePerMonth : false,
    area: submission.area,
    bedrooms: submission.bedrooms,
    bathrooms: submission.bathrooms,
    livingRooms: submission.livingRooms ?? 0,
    parking: 0,
    yearBuilt: 0,
    floor: submission.floor,
    billsIncluded: submission.billsIncluded,
    audience: submission.audience ?? "any",
    citizenshipEligible: false,
    city: submission.city,
    featured: false,
    dateAdded: new Date().toISOString().slice(0, 10),
    name: { en: submission.title, ar: submission.title },
    address: { en: submission.address, ar: submission.address },
    description: { en: submission.description, ar: submission.description },
    amenities: submission.furnished ? ["furnished"] : [],
    images: submission.images,
    videos: submission.videos ?? [],
    agent: office,
    // Carry the advertiser onto the published listing. Prefer the name the
    // submitter gave explicitly (Arabic/English, as on the admin form); fall
    // back to the contact name and phone otherwise, so nothing is lost.
    advertiser: {
      name: {
        ar: submission.advertiserNameAr || submission.contactName,
        en: submission.advertiserNameEn || submission.contactName,
      },
      whatsapp: normalizePhone(submission.advertiserWhatsapp || submission.phone || ""),
      phone: normalizePhone(submission.advertiserPhone || submission.phone || ""),
      email: submission.advertiserEmail || submission.email,
    },
  }

  await upsertProperty(property)
  await setSubmissionStatus(submission.id, "approved", slug)
  // Hand the advertiser's own account over to the published listing so they can
  // still manage it themselves later on.
  await moveListingOwner(pendingSlug(submission.id), slug, "published")
  revalidatePath("/", "layout")
  // Send the admin straight to the editor so they can polish the listing.
  redirect(`/${lang}/admin/properties/${slug}`)
}

/** Reject a submission and clean up the images that were uploaded with it. */
export async function rejectSubmissionAction(formData: FormData): Promise<void> {
  const lang = langOf(formData)
  await requireActionUser(lang, ["admin", "editor"])

  const id = text(formData, "id")
  const submission = id ? await getSubmission(id) : null
  if (submission) {
    await deleteUploads([...submission.images, ...(submission.videos ?? [])])
    await setSubmissionStatus(submission.id, "rejected")
    await releaseListing(pendingSlug(submission.id))
  }

  revalidatePath(`/${lang}/admin/submissions`)
  redirect(`/${lang}/admin/submissions`)
}

/** Approve a visitor testimonial so it appears on the public site. */
export async function approveTestimonialAction(
  formData: FormData,
): Promise<void> {
  const lang = langOf(formData)
  await requireActionUser(lang, ["admin", "editor"])

  const id = text(formData, "id")
  const testimonial = id ? await getTestimonial(id) : null
  if (!testimonial) {
    redirect(`/${lang}/admin/testimonials?error=notfound`)
  }

  await setTestimonialStatus(testimonial.id, "approved")
  revalidatePath("/", "layout")
  revalidatePath(`/${lang}/admin/testimonials`)
  redirect(`/${lang}/admin/testimonials`)
}

/** Delete a testimonial (pending or approved). */
export async function deleteTestimonialAction(
  formData: FormData,
): Promise<void> {
  const lang = langOf(formData)
  await requireActionUser(lang, ["admin", "editor"])

  const id = text(formData, "id")
  if (id) {
    await deleteTestimonial(id)
  }

  revalidatePath("/", "layout")
  revalidatePath(`/${lang}/admin/testimonials`)
  redirect(`/${lang}/admin/testimonials`)
}

// ---------------------------------------------------------------------------
// Public advertiser accounts (D1, completely separate from the admin users)
// ---------------------------------------------------------------------------

/** Activate, suspend or restore a public advertiser account. */
export async function setAccountStatusAction(formData: FormData): Promise<void> {
  const lang = langOf(formData)
  const actor = await requireActionUser(lang, ["admin"])

  const id = text(formData, "id")
  const status = (text(formData, "status") || "active") as AccountStatus
  if (!id || !["active", "suspended"].includes(status)) {
    redirect(`/${lang}/admin/accounts?error=1`)
  }

  await setAccountStatus(id, status, actor.username)
  await logEvent({
    type: status === "suspended" ? "account_suspended" : "account_activated",
    ip: "admin",
    at: Date.now(),
    username: actor.username,
    detail: id,
  })

  revalidatePath(`/${lang}/admin/accounts`)
  redirect(`/${lang}/admin/accounts`)
}

/**
 * Publish an edit an advertiser asked for. Only the whitelisted fields are
 * merged into the live listing — everything else on the property is left alone.
 */
export async function approveRevisionAction(formData: FormData): Promise<void> {
  const lang = langOf(formData)
  await requireActionUser(lang, ["admin", "editor"])

  const id = text(formData, "id")
  if (!id) redirect(`/${lang}/admin/accounts?tab=revisions`)

  const resolved = await resolveRevision(id, "approved")
  if (!resolved) redirect(`/${lang}/admin/accounts?tab=revisions&error=notfound`)

  const property = await getStoredProperty(resolved.slug)
  if (property) {
    const patch = resolved.data as Record<string, unknown>
    const next: Property = { ...property }

    if (typeof patch.title === "string" && patch.title) {
      next.name = { en: patch.title, ar: patch.title }
    }
    if (typeof patch.address === "string") {
      next.address = { en: patch.address, ar: patch.address }
    }
    if (typeof patch.description === "string" && patch.description) {
      next.description = { en: patch.description, ar: patch.description }
    }
    if (typeof patch.price === "number" && patch.price > 0) {
      next.price = patch.price
    }
    for (const key of [
      "area",
      "bedrooms",
      "bathrooms",
      "livingRooms",
      "floor",
      "parking",
      "yearBuilt",
    ] as const) {
      const value = patch[key]
      if (typeof value === "number" && value >= 0) {
        if (key === "floor") next.floor = value || undefined
        else next[key] = value
      }
    }
    if (typeof patch.furnished === "boolean") {
      next.amenities = patch.furnished
        ? [...new Set([...property.amenities, "furnished" as AmenityKey])]
        : property.amenities.filter((item) => item !== "furnished")
    }
    if (Array.isArray(patch.images)) {
      next.images = patch.images.filter(
        (item): item is string => typeof item === "string" && Boolean(item),
      )
    }
    if (Array.isArray(patch.videos)) {
      next.videos = patch.videos.filter(
        (item): item is string => isStoredVideoUrl(item),
      )
    }

    await upsertProperty(next)
    await clearPendingRevisions(resolved.slug)
    await setListingState(resolved.slug, "published")
  }

  revalidatePath("/", "layout")
  revalidatePath(`/${lang}/admin/accounts`)
  redirect(`/${lang}/admin/accounts?tab=revisions`)
}

/** Throw away an advertiser's edit request; the live listing is untouched. */
export async function rejectRevisionAction(formData: FormData): Promise<void> {
  const lang = langOf(formData)
  await requireActionUser(lang, ["admin", "editor"])

  const id = text(formData, "id")
  if (!id) redirect(`/${lang}/admin/accounts?tab=revisions`)

  const resolved = await resolveRevision(id, "rejected")
  if (resolved) {
    await clearPendingRevisions(resolved.slug)
    await setListingState(resolved.slug, "published")
  }

  revalidatePath(`/${lang}/admin/accounts`)
  redirect(`/${lang}/admin/accounts?tab=revisions`)
}

/** Close a report about a public advertiser. */
export async function resolveReportAction(formData: FormData): Promise<void> {
  const lang = langOf(formData)
  await requireActionUser(lang, ["admin"])

  const id = text(formData, "id")
  if (id) {
    await resolveReport(id)
  }

  revalidatePath(`/${lang}/admin/accounts`)
  redirect(`/${lang}/admin/accounts?tab=reports`)
}

/**
 * Erase a public advertiser account (a data-deletion request, or spam).
 *
 * The listings themselves are left untouched — only the link to the owner is
 * dropped, so removing an account can never take a live ad offline by surprise.
 */
export async function deleteAccountAction(formData: FormData): Promise<void> {
  const lang = langOf(formData)
  const actor = await requireActionUser(lang, ["admin"])

  const id = text(formData, "id")
  if (!id) redirect(`/${lang}/admin/accounts`)

  const deleted = await deleteAccount(id)
  if (!deleted) redirect(`/${lang}/admin/accounts?error=notfound`)

  await logEvent({
    type: "account_deleted",
    ip: "admin",
    at: Date.now(),
    username: actor.username,
    detail: id,
  })

  revalidatePath(`/${lang}/admin/accounts`)
  revalidatePath(`/${lang}/admin`)
  redirect(`/${lang}/admin/accounts`)
}
