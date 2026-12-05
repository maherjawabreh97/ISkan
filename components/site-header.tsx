"use client"

import { Home, Building2, Info, Plus } from "lucide-react"
import Link from "next/link"
import type { Dictionary } from "@/lib/dictionaries/types"
import type { Locale } from "@/lib/i18n"
import { useScrolledPast } from "@/lib/use-scrolled-past"
import { Logo } from "./logo"
import { MobileNav } from "./mobile-nav"
import { NavLink } from "./nav-link"

export function SiteHeader({
  locale,
  dict,
  signedIn = false,
}: {
  locale: Locale
  dict: Dictionary
  signedIn?: boolean
}) {
  const scrolled = useScrolledPast(10)

  const navItems = [
    { icon: Home, label: dict.nav.home, href: `/${locale}` },
    { icon: Building2, label: dict.nav.properties, href: `/${locale}/properties` },
    { icon: Info, label: dict.nav.about, href: `/${locale}/about` },
  ]

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 border-b border-white/[0.06] bg-ink-950 transition-shadow duration-300 ${
        scrolled ? "shadow-[0_20px_50px_-20px_rgba(0,0,0,0.65)]" : ""
      }`}
    >
      <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-gold-400/50 to-transparent" />

      <div className="mx-auto flex h-14 max-w-7xl items-center justify-between gap-4 px-5 sm:px-8">
        <Logo locale={locale} name={dict.brand.name} />

        <nav className="hidden items-center gap-2 md:flex">
          {navItems.map(({ icon: Icon, label, href }) => (
            <NavLink key={href} href={href}>
              <span className="inline-flex items-center gap-2">
                <Icon className="size-4" />
                {label}
              </span>
            </NavLink>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <Link
            href={`/${locale}/submit`}
            className="hidden items-center gap-2 rounded-full px-4 py-2 text-sm font-bold text-gold-400 transition hover:bg-white/[0.07] hover:text-gold-300 md:inline-flex"
          >
            <Plus className="size-4" />
            {dict.nav.submit}
          </Link>
          <MobileNav locale={locale} dict={dict} signedIn={signedIn} />
        </div>
      </div>
    </header>
  )
}
