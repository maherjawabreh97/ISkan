"use client"

import { useCurrency } from "@/lib/use-currency"
import { DISPLAY_CURRENCIES, CURRENCY_SYMBOL } from "@/lib/currency"
import type { Locale } from "@/lib/i18n"

export function CurrencySwitcher({
  locale,
  className = "",
}: {
  locale: Locale
  className?: string
}) {
  const [currency, setCurrency] = useCurrency()
  return (
    <select
      value={currency}
      onChange={(e) => setCurrency(e.target.value as any)}
      aria-label={locale === "ar" ? "العملة" : "Currency"}
      className={`cursor-pointer text-xs font-bold text-white transition hover:bg-white/15 ${
        className || "h-8 rounded-full bg-white/10 px-2 ring-1 ring-white/15"
      }`}
    >
      {DISPLAY_CURRENCIES.map((c) => (
        <option key={c} value={c} className="bg-ink-900 text-white">
          {CURRENCY_SYMBOL[c]} {c}
        </option>
      ))}
    </select>
  )
}
