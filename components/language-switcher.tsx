"use client"

import { usePathname, useRouter } from "next/navigation"
import { Languages } from "lucide-react"
import { localeName, type Locale } from "@/lib/i18n"

type Variant = "icon" | "label" | "row"

export function LanguageSwitcher({
  locale,
  variant = "icon",
  className = "",
}: {
  locale: Locale
  variant?: Variant
  className?: string
}) {
  const pathname = usePathname()
  const router = useRouter()
  const target: Locale = locale === "ar" ? "en" : "ar"
  const isAr = locale === "ar"

  const toggle = () => {
    const rest = pathname.replace(/^\/(ar|en)(?=\/|$)/, "")
    const query = typeof window !== "undefined" ? window.location.search : ""
    router.push(`/${target}${rest}${query}`)
  }

  if (variant === "row") {
    return (
      <button
        type="button"
        onClick={toggle}
        className="flex w-full items-center gap-3 rounded-2xl border border-white/12 bg-white/[0.05] px-4 py-3 text-sm font-extrabold text-white/85 transition hover:bg-white/[0.08] active:scale-[0.99]"
      >
        <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-white/[0.06] text-gold-300">
          <Languages className="size-4" />
        </span>
        <span className="flex min-w-0 flex-col items-start leading-tight">
          <span className="text-[10px] font-bold uppercase tracking-[0.14em] text-white/35">
            {isAr ? "اللغة" : "Language"}
          </span>
          <span>{localeName[target]}</span>
        </span>
      </button>
    )
  }

  if (variant === "label") {
    return (
      <button
        type="button"
        onClick={toggle}
        className={`inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.05] px-4 py-2 text-xs font-extrabold text-white/80 transition hover:border-gold-400/45 hover:bg-white/10 hover:text-gold-300 ${className}`}
        aria-label={`Switch language to ${localeName[target]}`}
      >
        <Languages className="size-3.5" />
        {localeName[target]}
      </button>
    )
  }

  return (
    <button
      type="button"
      onClick={toggle}
      className={`grid size-10 shrink-0 place-items-center rounded-full border border-white/25 bg-white/[0.08] text-white transition hover:border-gold-400/60 hover:bg-white/[0.14] ${className}`}
      aria-label={`Switch language to ${localeName[target]}`}
      title={localeName[target]}
    >
      <Languages className="size-4" />
    </button>
  )
}
