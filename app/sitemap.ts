import type { MetadataRoute } from "next"
import { getProperties } from "@/lib/properties-store"
import { seoDistricts, seoUniversities } from "@/lib/istanbul-seo"

const BASE = "https://iskantr.com"

/**
 * Public pages only.
 *
 * The dashboard and every signed-in area are deliberately absent — on top of
 * the `noindex` metadata they carry, a crawler that follows this sitemap has no
 * path at all into them.
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  let properties: Awaited<ReturnType<typeof getProperties>> = []
  try {
    properties = await getProperties()
  } catch {
    // A sitemap is a nice-to-have; never let it take the page down.
    properties = []
  }

  const now = new Date()
  const locales = ["ar", "en"] as const

  const staticRoutes = [
    "",
    "/properties",
    "/submit",
    "/privacy",
    "/cookies",
    "/terms",
    "/about",
    "/contact",
    "/safety",
    "/istanbul/rooms",
    "/istanbul/apartments",
    "/istanbul/student-housing",
    "/guide",
  ]
  const entries: MetadataRoute.Sitemap = []

  for (const locale of locales) {
    for (const route of staticRoutes) {
      entries.push({
        url: `${BASE}/${locale}${route}`,
        lastModified: now,
        changeFrequency: route === "" ? "daily" : "weekly",
        priority: route === "" ? 1 : route === "/properties" ? 0.9 : 0.4,
      })
    }
    for (const district of seoDistricts) {
      entries.push({
        url: `${BASE}/${locale}/istanbul/${district.slug}`,
        lastModified: now,
        changeFrequency: "weekly",
        priority: 0.7,
      })
    }
    for (const university of seoUniversities) {
      entries.push({
        url: `${BASE}/${locale}/universities/${university.slug}`,
        lastModified: now,
        changeFrequency: "weekly",
        priority: 0.65,
      })
    }
    for (const property of properties) {
      entries.push({
        url: `${BASE}/${locale}/properties/${property.slug}`,
        lastModified: new Date(property.lastUpdated || property.dateAdded),
        changeFrequency: "weekly",
        priority: 0.7,
      })
    }
  }

  return entries
}