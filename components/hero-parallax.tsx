"use client"

import Image from "next/image"
import { useEffect, useRef, useState, useSyncExternalStore } from "react"
import { motion, useScroll, useTransform } from "motion/react"

/**
 * Hero layer for the homepage.
 *
 * On phones the drifting image is pure cost: it forces the hero (and anything
 * layered over it) to recomposite on every scroll frame, while the visual gain
 * is invisible on a 390px screen. It now runs only on pointer devices that
 * have not asked for reduced motion; everyone else gets the first photo as a
 * static, preloaded layer.
 *
 * Desktop gets a slow three-photo rotation instead of a video. The crossfade
 * and the very slight push are both CSS transforms, so the hero still feels
 * alive without a media element, autoplay rules or a megabyte of video.
 */

const MOTION_QUERY = "(min-width: 768px) and (prefers-reduced-motion: no-preference)"
const SLIDE_MS = 7200

export type HeroImage = {
  src: string
  alt: string
}

function subscribe(onChange: () => void) {
  const query = window.matchMedia(MOTION_QUERY)
  query.addEventListener("change", onChange)
  return () => query.removeEventListener("change", onChange)
}

function getSnapshot() {
  return window.matchMedia(MOTION_QUERY).matches
}

function getServerSnapshot() {
  return false
}

export function HeroParallax({ images }: { images: HeroImage[] }) {
  const motionAllowed = useSyncExternalStore(
    subscribe,
    getSnapshot,
    getServerSnapshot,
  )
  const slides = images.filter((image) => image.src)

  if (slides.length === 0) return null

  return motionAllowed && slides.length > 1 ? (
    <ParallaxSlideshow images={slides} />
  ) : (
    <StaticLayer image={slides[0]} />
  )
}

function StaticLayer({ image }: { image: HeroImage }) {
  return (
    <div className="absolute inset-0 overflow-hidden bg-ink-950">
      <Image
        src={image.src}
        alt={image.alt}
        fill
        priority
        sizes="100vw"
        className="object-cover"
      />
    </div>
  )
}

function ParallaxSlideshow({ images }: { images: HeroImage[] }) {
  const ref = useRef<HTMLDivElement>(null)
  const [active, setActive] = useState(0)
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end start"],
  })
  const y = useTransform(scrollYProgress, [0, 1], ["0%", "30%"])

  useEffect(() => {
    if (images.length < 2) return
    const timer = window.setInterval(() => {
      setActive((current) => (current + 1) % images.length)
    }, SLIDE_MS)
    return () => window.clearInterval(timer)
  }, [images.length])

  return (
    <div ref={ref} className="absolute inset-0 overflow-hidden bg-ink-950">
      <motion.div className="absolute inset-0 h-[130%]" style={{ y }}>
        {images.map((image, index) => (
          <div
            key={`${image.src}-${index}`}
            aria-hidden={index !== active}
            className={`absolute inset-0 transition-opacity duration-[1400ms] ease-out ${
              index === active ? "opacity-100" : "opacity-0"
            }`}
          >
            <Image
              src={image.src}
              alt={image.alt}
              fill
              priority={index === 0}
              loading={index === 0 ? "eager" : "lazy"}
              fetchPriority={index === 0 ? "high" : "low"}
              sizes="100vw"
              className="hero-slide object-cover"
            />
          </div>
        ))}
      </motion.div>
    </div>
  )
}
