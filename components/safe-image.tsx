"use client"

import Image, { type ImageProps } from "next/image"
import { useState } from "react"

/** Neutral fallback shown when an image is missing or fails to load. */
export const IMAGE_FALLBACK_SRC = "/iskan-logo.png"

type SafeImageProps = Omit<ImageProps, "src" | "onError"> & { src: string }

/**
 * Drop-in for next/image that never leaves a broken frame: if the source
 * can't be loaded (e.g. a missing file in storage), it swaps to a neutral
 * placeholder instead of showing a broken image icon.
 */
export function SafeImage({ src, alt, className, ...rest }: SafeImageProps & { alt: string }) {
  const [currentSrc, setCurrentSrc] = useState(src)
  const [broken, setBroken] = useState(false)

  return (
    <Image
      {...rest}
      src={currentSrc || IMAGE_FALLBACK_SRC}
      alt={alt}
      className={className}
      onError={() => {
        if (!broken) {
          setBroken(true)
          setCurrentSrc(IMAGE_FALLBACK_SRC)
        }
      }}
    />
  )
}
