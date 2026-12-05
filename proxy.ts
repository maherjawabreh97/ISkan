import { NextResponse } from "next/server"
import type { NextRequest } from "next/server"
import { defaultLocale, locales } from "./lib/i18n"

/**
 * Content-Security-Policy is built per request so every page load gets a fresh
 * `nonce`. Inline scripts must carry that nonce, which means an injected
 * `<script>` without it simply never runs — the classic XSS hole is closed.
 *
 * Next.js reads the nonce from the *request* CSP header and stamps it onto the
 * framework scripts it injects, so nothing else has to change.
 */
function buildCsp(nonce: string): string {
  return [
    "default-src 'none'",
    `script-src 'self' 'nonce-${nonce}' 'strict-dynamic' https://challenges.cloudflare.com https://www.googletagmanager.com`,
    // No inline event handlers (onclick=...) anywhere.
    "script-src-attr 'none'",
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: https:",
    "media-src 'self' https://*.supabase.co https://media.iskantr.com blob:",
    "font-src 'self'",
    "connect-src 'self' https://*.supabase.co https://media.iskantr.com https://challenges.cloudflare.com https://www.google-analytics.com https://region1.google-analytics.com",
    "frame-src 'self' https://challenges.cloudflare.com",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'self'",
    "upgrade-insecure-requests",
    "block-all-mixed-content",
  ].join("; ")
}

/**
 * Paths that only exist on other stacks (WordPress, phpMyAdmin, exposed VCS
 * metadata, ...). Bots and vulnerability scanners hammer these constantly.
 * We answer with a flat 404 so the site never looks like a juicy target.
 */
const BLOCKED_PATHS: RegExp[] = [
  /^\/wp-(?:login|admin|content|includes|json|config|comments|cron)/i,
  /^\/xmlrpc\.php$/i,
  /^\/phpmyadmin/i,
  /^\/pma\//i,
  /^\/admin\.php$/i,
  /^\/cgi-bin\//i,
  /^\/(?:\.env|\.git|\.svn|\.hg|\.aws|\.ssh|\.htaccess|\.htpasswd|\.DS_Store)/i,
  /^\/(?:vendor|actuator|solr|druid|jenkins|zabbix|grafana|console|manager)\b/i,
  /^\/(?:config|backup|dump|db|database)\.(?:php|json|ya?ml|sql|zip|gz|env|bak)/i,
  /^\/\.well-known\/(?!acme-challenge|security\.txt|change-password|apple-app-site-association|assetlinks)/i,
]

/**
 * User agents that are never a real browser. They are only rejected on the
 * admin area so that search-engine crawlers keep working on the public site.
 */
const BOT_USER_AGENT =
  /(?:curl|wget|python-requests|python-urllib|httpx|aiohttp|go-http-client|java\/|okhttp|libwww|scrapy|zgrab|masscan|nmap|nikto|sqlmap|nuclei|dirbuster|gobuster|wpscan|semrush|ahrefs|mj12bot|dotbot|bytespider|petalbot|node-fetch|axios|postman|insomnia|httpclient)/i

function isBlockedPath(pathname: string): boolean {
  return BLOCKED_PATHS.some((pattern) => pattern.test(pathname))
}

function isAdminPath(pathname: string): boolean {
  return /(?:^|\/)admin(?:\/|$)/.test(pathname)
}

function plain(status: number, body: string) {
  return new NextResponse(body, {
    status,
    headers: {
      "content-type": "text/plain; charset=utf-8",
      "x-robots-tag": "noindex, nofollow",
    },
  })
}

/**
 * Headers that name the stack for no functional reason.
 *
 * `x-powered-by` is handled by `poweredByHeader` in next.config.ts; this covers
 * the adapter's own banner. Stripping them is cosmetic — the `/_next/` asset
 * paths and the `__next_f` payload scripts identify the framework either way —
 * but there is no reason to hand a scanner a free fingerprint.
 */
const FINGERPRINT_HEADERS = ["x-powered-by", "x-opennext"]

function withCsp<T extends NextResponse>(response: T, csp: string): T {
  response.headers.set("Content-Security-Policy", csp)
  for (const name of FINGERPRINT_HEADERS) response.headers.delete(name)
  return response
}

function getLocale(request: NextRequest): string {
  const accept = request.headers.get("accept-language")?.toLowerCase() ?? ""
  if (accept.includes("ar")) return "ar"
  if (accept.includes("en")) return "en"
  return defaultLocale
}

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl

  // 1) Scanners / known attack paths.
  if (isBlockedPath(pathname)) {
    return plain(404, "Not found")
  }

  // 2) No real browser visits the dashboard — reject empty or bot user agents
  //    before they can even reach the login form.
  if (isAdminPath(pathname)) {
    const userAgent = request.headers.get("user-agent") ?? ""
    if (!userAgent || BOT_USER_AGENT.test(userAgent)) {
      return plain(403, "Forbidden")
    }
  }

  // 3) Per-request CSP with a fresh nonce.
  //
  //    Only GET is handled here. Returning a rewritten response for a POST
  //    makes Next skip the Server Action entirely (no redirect, no Set-Cookie),
  //    so actions must pass through untouched. Their responses are RSC payloads
  //    or redirects rather than documents, so they carry no inline scripts.
  if (request.method !== "GET") return

  const nonce = Buffer.from(crypto.randomUUID()).toString("base64")
  const csp = buildCsp(nonce)
  const requestHeaders = new Headers(request.headers)
  requestHeaders.set("x-nonce", nonce)
  requestHeaders.set("content-security-policy", csp)

  // API routes and uploaded media are not localized.
  if (pathname.startsWith("/api/")) {
    return withCsp(
      NextResponse.next({ request: { headers: requestHeaders } }),
      csp,
    )
  }

  const pathnameHasLocale = (locales as readonly string[]).some(
    (locale) =>
      pathname.startsWith(`/${locale}/`) || pathname === `/${locale}`,
  )
  if (pathnameHasLocale) {
    return withCsp(
      NextResponse.next({ request: { headers: requestHeaders } }),
      csp,
    )
  }

  const locale = getLocale(request)
  const url = request.nextUrl.clone()
  url.pathname = `/${locale}${pathname}`
  return withCsp(NextResponse.redirect(url), csp)
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:png|jpg|jpeg|svg|gif|webp|ico|txt|xml|webmanifest)$).*)",
  ],
}
