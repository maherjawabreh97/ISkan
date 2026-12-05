/**
 * media.iskantr.com — a thin, cache-friendly proxy in front of Supabase Storage.
 *
 * Uploaded images and videos physically live in Supabase, but visitors should
 * never see the raw project host in a URL bar, a download, or a shared link.
 * This Worker only exposes public storage paths, forwards Range requests (so
 * video seeking still works), and adds long-lived cache headers because every
 * uploaded object gets a unique name.
 *
 * Public shape:   https://media.iskantr.com/property-images/listings/foo/1.jpg
 * Upstream shape: https://<project>.supabase.co/storage/v1/object/public/property-images/listings/foo/1.jpg
 *
 * The older long path (`/storage/v1/object/public/...`) is still accepted so
 * links shared before the switch keep working.
 */

const PUBLIC_STORAGE_PATH = /^\/storage\/v1\/object\/public\/[^/]+\/.+/

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url)
    const bucket = (env.MEDIA_BUCKET || "property-images").replace(/^\/+|\/+$/g, "")
    const cleanPrefix = `/${bucket}/`

    let upstreamPath
    if (url.pathname.startsWith(cleanPrefix)) {
      upstreamPath = `/storage/v1/object/public${url.pathname}`
    } else if (PUBLIC_STORAGE_PATH.test(url.pathname)) {
      upstreamPath = url.pathname
    } else {
      return new Response("Not found", {
        status: 404,
        headers: { "content-type": "text/plain; charset=utf-8" },
      })
    }

    if (request.method !== "GET" && request.method !== "HEAD") {
      return new Response("Method not allowed", {
        status: 405,
        headers: {
          allow: "GET, HEAD",
          "content-type": "text/plain; charset=utf-8",
        },
      })
    }

    const origin = (env.MEDIA_ORIGIN || "").replace(/\/+$/, "")
    if (!origin) {
      return new Response("Media origin is not configured", { status: 500 })
    }

    const target = new URL(upstreamPath + url.search, origin)
    const range = request.headers.get("range")
    const cache = caches.default
    const cacheKey = new Request(url.toString(), { method: "GET" })

    // Full responses are cached per edge location. Range responses are always
    // proxied: replaying a cached 200 for a "Range: bytes=..." request would
    // break video seeking.
    if (request.method === "GET" && !range) {
      const hit = await cache.match(cacheKey)
      if (hit) return hit
    }

    const upstream = await fetch(
      new Request(target, {
        method: request.method,
        headers: request.headers,
        redirect: "follow",
      }),
      {
        cf: {
          cacheEverything: true,
          cacheTtl: 31536000,
        },
      },
    )

    const headers = new Headers(upstream.headers)
    // Supabase sends "private, no-cache" even for public objects, which stops
    // Cloudflare (and browsers) from caching them. Object names are unique, so
    // a one-year immutable cache is safe.
    headers.set("cache-control", "public, max-age=31536000, immutable")
    headers.set("access-control-allow-origin", "*")
    headers.set("cross-origin-resource-policy", "cross-origin")
    headers.set("x-content-type-options", "nosniff")
    headers.delete("set-cookie")

    const response = new Response(
      request.method === "HEAD" ? null : upstream.body,
      {
        status: upstream.status,
        statusText: upstream.statusText,
        headers,
      },
    )

    if (
      request.method === "GET" &&
      !range &&
      upstream.status === 200 &&
      ctx
    ) {
      ctx.waitUntil(cache.put(cacheKey, response.clone()).catch(() => {}))
    }

    return response
  },
}
