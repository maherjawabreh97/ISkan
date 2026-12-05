import type { Property } from "./properties"
import { SUPABASE_BUCKET } from "./supabase"

/**
 * Public media host. Files are stored in Supabase, but every visitor-facing URL
 * is served through our own Cloudflare Worker (`workers/media-proxy.js`), so a
 * raw link or a copied video address never exposes the Supabase project host.
 *
 * URLs are presented as `https://media.iskantr.com/property-images/<path>`.
 * `MEDIA_PUBLIC_URL` is set in wrangler.jsonc for production. When it is unset
 * (local development), URLs are returned unchanged.
 */
const MEDIA_BASE_URL = (process.env.MEDIA_PUBLIC_URL ?? "").replace(/\/+$/, "")

const SUPABASE_PUBLIC_PREFIX = new RegExp(
  `^https://[a-z0-9-]+\\.supabase\\.co/storage/v1/object/public/${SUPABASE_BUCKET}/`,
  "i",
)

/** Older branded links kept the long Supabase-style path; normalise them too. */
const LEGACY_MEDIA_PREFIX = `${MEDIA_BASE_URL}/storage/v1/object/public/${SUPABASE_BUCKET}/`
const MEDIA_PREFIX = `${MEDIA_BASE_URL}/${SUPABASE_BUCKET}/`

/** Rewrite a raw Supabase Storage public URL to the branded media host. */
export function mediaUrl(url: string): string {
  if (!url || !MEDIA_BASE_URL) return url
  if (url.startsWith(LEGACY_MEDIA_PREFIX)) {
    return MEDIA_PREFIX + url.slice(LEGACY_MEDIA_PREFIX.length)
  }
  return url.replace(SUPABASE_PUBLIC_PREFIX, MEDIA_PREFIX)
}

/** True when the URL points at our public storage (raw host or media host). */
export function isStoredMediaUrl(url: string): boolean {
  if (!url) return false
  if (SUPABASE_PUBLIC_PREFIX.test(url)) return true
  return Boolean(
    MEDIA_BASE_URL &&
      (url.startsWith(MEDIA_PREFIX) || url.startsWith(LEGACY_MEDIA_PREFIX)),
  )
}

/**
 * Extract the bucket-relative object path from a raw or branded media URL,
 * e.g. `.../property-images/a/b.jpg` returns `a/b.jpg`.
 */
export function storagePathFromMediaUrl(url: string): string | null {
  if (!url) return null
  const storageMarker = `/storage/v1/object/public/${SUPABASE_BUCKET}/`
  const storageIndex = url.indexOf(storageMarker)
  if (storageIndex !== -1) {
    return decodeURIComponent(url.slice(storageIndex + storageMarker.length))
  }
  if (MEDIA_BASE_URL && url.startsWith(MEDIA_PREFIX)) {
    return decodeURIComponent(url.slice(MEDIA_PREFIX.length))
  }
  return null
}

/** Copy a property with its image and video URLs on the branded media host. */
export function withMediaUrls(property: Property): Property {
  return {
    ...property,
    images: property.images.map(mediaUrl),
    videos: property.videos?.map(mediaUrl),
  }
}
