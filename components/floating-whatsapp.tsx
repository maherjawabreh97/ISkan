import { WhatsAppIcon } from "@/components/whatsapp-icon"

export function FloatingWhatsApp() {
  return (
    <a
      href="https://wa.me/905432466309?text=Merhaba%20Iskan"
      target="_blank"
      rel="noopener noreferrer"
      aria-label="WhatsApp"
      className="wa-pulse fixed bottom-[calc(5rem+env(safe-area-inset-bottom))] right-4 z-40 hidden size-12 place-items-center rounded-full bg-[#25D366] text-white shadow-[0_12px_30px_-8px_rgba(37,211,102,0.6)] transition duration-300 hover:scale-110 hover:bg-[#20c15d] sm:grid md:bottom-6"
    >
      <WhatsAppIcon className="size-6" />
    </a>
  )
}
