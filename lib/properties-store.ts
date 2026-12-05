import { promises as fs } from "node:fs"
import path from "node:path"
import type { Property } from "./properties"
import { properties as seedProperties, toPublicProperty } from "./properties"
import { withMediaUrls } from "./media"
import { getSupabase, hasSupabase } from "./supabase"

const DATA_DIR = path.join(process.cwd(), "data")
const DATA_FILE = path.join(DATA_DIR, "properties.json")

/**
 * Serialize writes so concurrent requests cannot corrupt the JSON file.
 */
let chain: Promise<unknown> = Promise.resolve()
function serialize<T>(fn: () => Promise<T>): Promise<T> {
  const run = chain.then(fn, fn)
  chain = run.then(
    () => undefined,
    () => undefined,
  )
  return run
}

async function readAll(): Promise<Property[]> {
  try {
    const raw = await fs.readFile(DATA_FILE, "utf8")
    const parsed = JSON.parse(raw)
    if (Array.isArray(parsed)) return parsed as Property[]
    return [...seedProperties]
  } catch {
    await fs.mkdir(DATA_DIR, { recursive: true })
    await fs.writeFile(DATA_FILE, JSON.stringify(seedProperties, null, 2), "utf8")
    return [...seedProperties]
  }
}

async function writeAll(list: Property[]): Promise<void> {
  await fs.mkdir(DATA_DIR, { recursive: true })
  await fs.writeFile(DATA_FILE, JSON.stringify(list, null, 2), "utf8")
}

/** Full records for the admin dashboard, including private location data. */
export async function getAllProperties(): Promise<Property[]> {
  if (hasSupabase()) {
    const { data, error } = await getSupabase()
      .from("properties")
      .select("data")
      .order("created_at", { ascending: false })
    if (error) {
      console.error("[properties] supabase select failed:", error.message)
      return []
    }
    return (data ?? []).map((row) => withMediaUrls(row.data as Property))
  }
  return (await readAll()).map(withMediaUrls)
}

/**
 * Public listing data. Never return exact coordinates or the free-text address
 * from this function: it is used by every visitor-facing page, including the
 * client components whose props are serialized into the RSC payload.
 */
export async function getProperties(): Promise<Property[]> {
  const properties = await getAllProperties()
  // Public site is rental-only for now: sale listings stay in the admin
  // dashboard and never reach visitors.
  return properties
    .filter((property) => property.purpose === "rent")
    .map(toPublicProperty)
}

export async function getStoredProperty(
  slug: string,
): Promise<Property | undefined> {
  if (hasSupabase()) {
    const { data, error } = await getSupabase()
      .from("properties")
      .select("data")
      .eq("slug", slug)
      .maybeSingle()
    if (error) {
      console.error("[properties] supabase select failed:", error.message)
      return undefined
    }
    if (!data?.data) return undefined
    return withMediaUrls(data.data as Property)
  }
  const list = await readAll()
  const found = list.find((property) => property.slug === slug)
  return found ? withMediaUrls(found) : undefined
}

export function upsertProperty(input: Property): Promise<Property> {
  const property = withMediaUrls(input)
  if (hasSupabase()) {
    return (async () => {
      const { error } = await getSupabase()
        .from("properties")
        .upsert(
          {
            slug: property.slug,
            data: property,
            purpose: property.purpose,
            featured: property.featured,
            updated_at: new Date().toISOString(),
          },
          { onConflict: "slug" },
        )
      if (error) throw new Error(error.message)
      return property
    })()
  }
  return serialize(async () => {
    const list = await readAll()
    const index = list.findIndex((item) => item.slug === property.slug)
    if (index >= 0) list[index] = property
    else list.unshift(property)
    await writeAll(list)
    return property
  })
}

export function removeProperty(slug: string): Promise<boolean> {
  if (hasSupabase()) {
    return (async () => {
      const existing = await getStoredProperty(slug)
      if (!existing) return false
      const { error } = await getSupabase()
        .from("properties")
        .delete()
        .eq("slug", slug)
      if (error) throw new Error(error.message)
      return true
    })()
  }
  return serialize(async () => {
    const list = await readAll()
    const next = list.filter((item) => item.slug !== slug)
    await writeAll(next)
    return next.length !== list.length
  })
}

export async function slugExists(slug: string): Promise<boolean> {
  if (hasSupabase()) {
    const { data, error } = await getSupabase()
      .from("properties")
      .select("slug")
      .eq("slug", slug)
      .maybeSingle()
    if (error) {
      console.error("[properties] supabase select failed:", error.message)
      return false
    }
    return Boolean(data)
  }
  return (await readAll()).some((item) => item.slug === slug)
}
