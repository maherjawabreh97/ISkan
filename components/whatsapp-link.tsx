"use client"

import { useEffect, useState, type ReactNode } from "react"
import { usePathname } from "next/navigation"
import { buildWhatsAppHref, getWhatsAppContext } from "@/lib/whatsapp"
import type { Locale } from "@/lib/i18n"

type Props = {
  phone: string
  locale: Locale
  className?: string
  children: ReactNode
  target?: string
  rel?: string
  "aria-label"?: string
}

export function WhatsAppLink({
  phone,
  locale,
  className,
  children,
  target = "_blank",
  rel = "noopener noreferrer",
  "aria-label": ariaLabel,
}: Props) {
  const pathname = usePathname() || `/${locale}`
  const context = getWhatsAppContext(pathname, locale)
  const [href, setHref] = useState(() =>
    buildWhatsAppHref(phone, locale, context),
  )

  useEffect(() => {
    const title =
      typeof document !== "undefined" && pathname.includes("/properties/")
        ? document.title
        : ""
    setHref(buildWhatsAppHref(phone, locale, context, title))
  }, [phone, locale, pathname, context])

  return (
    <a
      href={href}
      target={target}
      rel={rel}
      className={className}
      aria-label={ariaLabel}
    >
      {children}
    </a>
  )
}
