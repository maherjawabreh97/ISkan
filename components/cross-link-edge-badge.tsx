"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { ArrowUpRight, GraduationCap, X } from "lucide-react"
import type { Locale } from "@/lib/i18n"

const STORAGE_KEY = "iskan.crosslink.edge.dismissed"

export function CrossLinkEdgeBadge({ locale }: { locale: Locale }) {
  const [visible, setVisible] = useState(false)
  const isAr = locale === "ar"

  useEffect(() => {
    if (typeof window === "undefined") return
    if (window.localStorage.getItem(STORAGE_KEY) === "1") return
    setVisible(true)
  }, [])

  if (!visible) return null

  return (
    <div
      className="fixed bottom-[calc(1.25rem+env(safe-area-inset-bottom))] left-5 z-40 max-w-[calc(100vw-2.5rem)]"
      role="status"
    >
      <div className="flex items-center gap-1.5 rounded-2xl border border-gold-400/35 bg-ink-950/95 p-1.5 pe-2.5 text-white shadow-[0_18px_45px_-12px_rgba(0,0,0,0.75)] backdrop-blur-md md:rounded-full">
        <Link
          href="https://aljawabreh.com"
          target="_blank"
          rel="noopener noreferrer"
          className="flex min-w-0 items-center gap-2.5 rounded-xl px-2 py-1.5 transition hover:bg-white/[0.06] md:rounded-full"
        >
          <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-gold-400/15 text-gold-300">
            <GraduationCap className="size-4" />
          </span>
          <span className="flex min-w-0 flex-col leading-tight">
            <span className="text-[10px] font-bold text-white/45">
              {isAr ? "الدراسة في تركيا" : "Study in Türkiye"}
            </span>
            <span className="truncate text-sm font-extrabold text-gold-300">
              {isAr ? "الجوابرة للتعليم" : "Aljawabreh Education"}
            </span>
          </span>
          <ArrowUpRight className="size-3.5 shrink-0 text-white/40" />
        </Link>
        <button
          type="button"
          aria-label={isAr ? "إغلاق" : "Dismiss"}
          onClick={() => {
            window.localStorage.setItem(STORAGE_KEY, "1")
            setVisible(false)
          }}
          className="grid size-6 shrink-0 place-items-center rounded-full text-white/40 transition hover:bg-white/10 hover:text-white"
        >
          <X className="size-3.5" />
        </button>
      </div>
    </div>
  )
}
