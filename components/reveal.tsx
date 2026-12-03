"use client"

import { motion } from "motion/react"
import type { ReactNode } from "react"

export function Reveal({
  children,
  delay = 0,
  y = 26,
  className = "",
}: {
  children: ReactNode
  delay?: number
  y?: number
  className?: string
}) {
  return (
    // The opacity starts high enough that the content is never invisible: if
    // hydration fails or a chunk is blocked, the page still reads. The motion
    // is a short fade + slide, not a reveal-from-nothing effect.
    <motion.div
      initial={{ y, opacity: 0.88 }}
      whileInView={{ y: 0, opacity: 1 }}
      viewport={{ once: true, margin: "-70px" }}
      transition={{ duration: 0.55, delay, ease: [0.22, 0.61, 0.36, 1] }}
      className={`reveal ${className}`}
    >
      {children}
    </motion.div>
  )
}
