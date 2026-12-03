"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { ArrowUpRight, ChevronLeft, ChevronRight } from "lucide-react"
import type { Locale } from "@/lib/i18n"

const STORAGE_KEY = "iskan.crosslink.side.collapsed"

export function CrossLinkSideTab({ locale }: { locale: Locale }) {
  const [mounted, setMounted] = useState(false)
  const [collapsed, setCollapsed] = useState(false)
  const isAr = locale === "ar"

  useEffect(() => {
    setMounted(true)
    if (window.localStorage.getItem(STORAGE_KEY) === "1") setCollapsed(true)
  }, [])

  if (!mounted) return null

  const toggle = () => {
    setCollapsed((prev) => {
      const next = !prev
      window.localStorage.setItem(STORAGE_KEY, next ? "1" : "0")
      return next
    })
  }

  const text = isAr ? "شريكنا التعليمي" : "Our educational partner"
  const href = "https://aljawabreh.com"

  return (
    <div dir="rtl" className="fixed left-0 top-1/2 z-40 -translate-y-1/2">
      <div className="flex items-stretch overflow-hidden rounded-r-[12px] border border-l-0 border-gold-400/25 bg-ink-950/95 shadow-[0_10px_24px_-4px_rgba(0,0,0,0.45)] backdrop-blur-md">
        <button
          type="button"
          onClick={toggle}
          aria-expanded={!collapsed}
          aria-label={isAr ? "فتح/إغلاق الجوابرة" : "Open/close Aljawabreh"}
          className="inline-flex h-10 w-6 shrink-0 items-center justify-center bg-transparent text-gold-300 transition-colors hover:bg-white/[0.06] hover:text-gold-200"
        >
          {collapsed ? (
            <ChevronRight className="size-3.5" />
          ) : (
            <ChevronLeft className="size-3.5" />
          )}
        </button>
        <div
          aria-hidden={collapsed || undefined}
          className={`flex items-center overflow-hidden transition-all duration-300 ease-[cubic-bezier(.4,0,.2,1)] ${
            collapsed
              ? "max-w-0 opacity-0 -translate-x-full"
              : "max-w-[260px] opacity-100 translate-x-0"
          }`}
        >
          <Link
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            tabIndex={collapsed ? -1 : undefined}
            className="flex items-center gap-2.5 whitespace-nowrap bg-transparent px-3 py-2 text-gold-300 transition hover:text-gold-200"
          >
            <span className="text-center text-sm font-extrabold leading-none">
              {text}
            </span>
            <ArrowUpRight className="size-3.5 shrink-0 text-white/40" />
          </Link>
        </div>
      </div>
    </div>
  )
}
