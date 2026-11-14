"use client"

import Image from "next/image"
import { useSyncExternalStore, useRef } from "react"
import { motion, useScroll, useTransform } from "motion/react"

/**
 * Parallax layer for the homepage hero.
 *
 * On phones the drifting image is pure cost: it forces the hero (and anything
 * layered over it) to recomposite on every scroll frame, while the visual gain
 * is invisible on a 390px screen. It now runs only on pointer devices that
 * have not asked for reduced motion; everyone else gets the same image as a
 * static, preloaded layer.
 *
 * Serving the hero through `next/image` also cuts the payload dramatically —
 * the original raw Unsplash file is ~700 KB, while the 640–1080px variants the
 * optimizer emits are tens of KB.
 */

const PARALLAX_QUERY = "(min-width: 768px) and (prefers-reduced-motion: no-preference)"

function subscribe(onChange: () => void) {
  const query = window.matchMedia(PARALLAX_QUERY)
  query.addEventListener("change", onChange)
  return () => query.removeEventListener("change", onChange)
}

function getSnapshot() {
  return window.matchMedia(PARALLAX_QUERY).matches
}

function getServerSnapshot() {
  return false
}

export function HeroParallax({ src, alt }: { src: string; alt: string }) {
  const parallax = useSyncExternalStore(
    subscribe,
    getSnapshot,
    getServerSnapshot,
  )

  return parallax ? (
    <ParallaxLayer src={src} alt={alt} />
  ) : (
    <StaticLayer src={src} alt={alt} />
  )
}

function StaticLayer({ src, alt }: { src: string; alt: string }) {
  return (
    <div className="absolute inset-0 overflow-hidden bg-ink-950">
      <Image
        src={src}
        alt={alt}
        fill
        priority
        sizes="100vw"
        className="object-cover"
      />
    </div>
  )
}

function ParallaxLayer({ src, alt }: { src: string; alt: string }) {
  const ref = useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end start"],
  })
  const y = useTransform(scrollYProgress, [0, 1], ["0%", "30%"])

  return (
    <div ref={ref} className="absolute inset-0 overflow-hidden bg-ink-950">
      <motion.div className="absolute inset-0 h-[130%]" style={{ y }}>
        <Image
          src={src}
          alt={alt}
          fill
          priority
          sizes="100vw"
          className="object-cover"
        />
      </motion.div>
    </div>
  )
}
