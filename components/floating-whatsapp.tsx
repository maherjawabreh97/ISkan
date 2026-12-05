"use client"

import { useEffect, useState } from "react"
import { usePathname } from "next/navigation"
import { buildWhatsAppHref, getWhatsAppContext } from "@/lib/whatsapp"
import { WhatsAppIcon } from "@/components/whatsapp-icon"

const OFFICE_WHATSAPP = "905432466309"

export function FloatingWhatsApp() {
  const pathname = usePathname() || "/ar"
  const locale = pathname.startsWith("/en") ? "en" : "ar"
  const context = getWhatsAppContext(pathname, locale)

  const [href, setHref] = useState(() =>
    buildWhatsAppHref(OFFICE_WHATSAPP, locale, context),
  )

  useEffect(() => {
    // Property pages expose the translated property name in <title>.
    // Use it so the WhatsApp prefill carries real context, not just a slug.
    const title =
      typeof document !== "undefined" && pathname.includes("/properties/")
        ? document.title
        : ""
    setHref(buildWhatsAppHref(OFFICE_WHATSAPP, locale, context, title))
  }, [locale, pathname, context])

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={locale === "ar" ? "تواصل مع إسكان عبر واتساب" : "Chat with Iskan on WhatsApp"}
      className="wa-pulse fixed bottom-[calc(5rem+env(safe-area-inset-bottom))] right-4 z-40 hidden size-12 place-items-center rounded-full bg-[#25D366] text-white shadow-[0_12px_30px_-8px_rgba(37,211,102,0.6)] transition duration-300 hover:scale-110 hover:bg-[#20c15d] sm:grid md:bottom-6"
    >
      <WhatsAppIcon className="size-6" />
    </a>
  )
}
