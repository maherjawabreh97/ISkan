"use client"

import { useEffect, useState } from "react"

/**
 * `true` once the page has scrolled past `threshold`.
 *
 * The three fixed bars used to run their own `setState` on every scroll event
 * (60+ times a second). Coalescing the reads into one animation frame keeps the
 * main thread free while the finger is moving, and React bails out entirely
 * when the boolean has not changed.
 */
export function useScrolledPast(threshold: number) {
  const [past, setPast] = useState(false)

  useEffect(() => {
    let frame = 0

    const read = () => {
      frame = 0
      setPast(window.scrollY > threshold)
    }

    const schedule = () => {
      if (!frame) frame = window.requestAnimationFrame(read)
    }

    read()
    window.addEventListener("scroll", schedule, { passive: true })
    window.addEventListener("resize", schedule, { passive: true })

    return () => {
      window.removeEventListener("scroll", schedule)
      window.removeEventListener("resize", schedule)
      if (frame) window.cancelAnimationFrame(frame)
    }
  }, [threshold])

  return past
}
