import Link from "next/link"
import type { Dictionary } from "@/lib/dictionaries/types"
import type { Locale } from "@/lib/i18n"
import type { Property } from "@/lib/properties"

/**
 * A thin "what just landed" strip under the hero.
 *
 * The text is generated from the real listings passed in, never invented. Two
 * identical copies are rendered so the CSS loop can jump from -50% back to 0
 * without a visible gap; the second copy is hidden from assistive technology
 * and removed from the tab order.
 */

type TickerItem = {
  href: string
  text: string
}

function relativeTime(dateAdded: string, locale: Locale) {
  const timestamp = new Date(dateAdded).getTime()
  if (!Number.isFinite(timestamp)) return ""

  const elapsed = Math.abs(Date.now() - timestamp)
  if (elapsed < 36e5) return locale === "ar" ? "الآن" : "just now"

  const units: Array<{ unit: Intl.RelativeTimeFormatUnit; ms: number }> = [
    { unit: "month", ms: 30 * 864e5 },
    { unit: "week", ms: 7 * 864e5 },
    { unit: "day", ms: 864e5 },
    { unit: "hour", ms: 36e5 },
  ]
  const best = units.find((entry) => elapsed >= entry.ms) ?? units[3]
  const value = Math.max(1, Math.round(elapsed / best.ms))

  try {
    return new Intl.RelativeTimeFormat(locale === "ar" ? "ar" : "en", {
      numeric: "auto",
    }).format(-value, best.unit)
  } catch {
    return ""
  }
}

export function ListingTicker({
  properties,
  locale,
  dict,
}: {
  properties: Property[]
  locale: Locale
  dict: Dictionary
}) {
  const isAr = locale === "ar"
  const seen = new Set<string>()
  const items: TickerItem[] = properties
    .slice(0, 5)
    .map((property) => {
      const type = dict.propertyTypes[property.type]
      const city = dict.cities[property.city]
      const time = relativeTime(property.dateAdded, locale)

      return {
        href: `/${locale}/properties/${property.slug}`,
        text: isAr
          ? `أُضيفت ${type} في ${city}${time ? ` — ${time}` : ""}`
          : `New ${type.toLowerCase()} in ${city}${time ? ` — ${time}` : ""}`,
      }
    })
    .filter((item) => {
      if (seen.has(item.text)) return false
      seen.add(item.text)
      return true
    })

  if (items.length === 0) return null

  const copy = (index: number) => (
    <div
      key={index}
      data-ticker-copy={index === 0 ? "primary" : "duplicate"}
      aria-hidden={index === 1 || undefined}
      className="flex shrink-0 items-center gap-7 pe-7"
    >
      {items.map((item) => (
        <Link
          key={`${index}-${item.href}`}
          href={item.href}
          tabIndex={index === 1 ? -1 : undefined}
          dir={isAr ? "rtl" : "ltr"}
          className="group inline-flex items-center gap-2 whitespace-nowrap text-[12px] font-semibold text-white/65 transition hover:text-gold-300"
        >
          <span className="size-1.5 shrink-0 rounded-full bg-gold-400" />
          {item.text}
        </Link>
      ))}
    </div>
  )

  return (
    <section
      aria-label={isAr ? "آخر الإعلانات المضافة" : "Latest listings"}
      className="relative overflow-hidden border-y border-white/10 bg-ink-950 text-white"
    >
      <div className="mx-auto flex max-w-7xl items-stretch">
        <span className="relative z-10 inline-flex shrink-0 items-center gap-2 bg-gold-400 px-4 py-2.5 text-[10px] font-black uppercase tracking-[0.16em] text-ink-950 sm:px-5">
          <span className="relative flex size-2">
            <span className="absolute inline-flex size-full animate-ping rounded-full bg-ink-950/50" />
            <span className="relative inline-flex size-2 rounded-full bg-ink-950" />
          </span>
          {isAr ? "آخر الإضافات" : "Just added"}
        </span>

        <div className="min-w-0 flex-1 overflow-hidden" dir="ltr">
          <div className="listing-ticker-track flex w-max items-center py-2.5">
            {copy(0)}
            {copy(1)}
          </div>
        </div>

        <span className="pointer-events-none absolute inset-y-0 end-0 w-16 bg-gradient-to-l from-ink-950 to-transparent" />
      </div>
    </section>
  )
}
