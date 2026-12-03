import { Buffer } from "node:buffer"

/**
 * Remove image metadata before a file is written to public storage.
 *
 * Phone photos routinely contain the GPS position of the place where they were
 * taken. That is a house-level location leak even when the page itself only
 * shows a district, because the original image URL is public. We therefore
 * parse the container and drop the metadata chunks; the pixel data is left
 * untouched.
 *
 * Supported: JPEG, PNG, WebP. Other image types are rejected by `saveUploads`.
 */
export function stripImageMetadata(bytes: Buffer, type: string): Buffer {
  try {
    if (type === "image/jpeg") return stripJpeg(bytes)
    if (type === "image/png") return stripPng(bytes)
    if (type === "image/webp") return stripWebp(bytes)
  } catch {
    // A malformed file must not take the upload endpoint down. The caller
    // still stores the bytes, so validation stays the first line of defence.
  }
  return bytes
}

// ---------------------------------------------------------------------------
// JPEG
// ---------------------------------------------------------------------------

const JPEG_SOI = 0xd8
const JPEG_EOI = 0xd9
const JPEG_SOS = 0xda
const JPEG_APP1 = 0xe1
const JPEG_APP2 = 0xe2
const JPEG_APP13 = 0xed
const JPEG_COM = 0xfe

/**
 * JPEG metadata lives in APP1 (EXIF/XMP), APP13 (IPTC) and COM segments.
 * APP2 is kept only when it is an ICC colour profile; other APP2 payloads are
 * dropped too.
 */
function stripJpeg(input: Buffer): Buffer {
  if (
    input.length < 4 ||
    input[0] !== 0xff ||
    input[1] !== JPEG_SOI
  ) {
    return input
  }

  const out: Buffer[] = [input.subarray(0, 2)]
  let offset = 2

  while (offset < input.length) {
    if (input[offset] !== 0xff) {
      out.push(input.subarray(offset))
      break
    }

    const markerStart = offset
    while (offset < input.length && input[offset] === 0xff) offset += 1
    if (offset >= input.length) {
      out.push(input.subarray(markerStart))
      break
    }

    const marker = input[offset]
    offset += 1

    // EOI has no length field.
    if (marker === JPEG_EOI) {
      out.push(input.subarray(markerStart, offset))
      break
    }

    // Start of scan: the entropy-coded data runs to the end of the file.
    if (marker === JPEG_SOS) {
      out.push(input.subarray(markerStart))
      break
    }

    // Standalone markers (TEM, RSTn) have no length field.
    if (marker === 0x01 || (marker >= 0xd0 && marker <= 0xd7)) {
      out.push(input.subarray(markerStart, offset))
      continue
    }

    if (offset + 2 > input.length) {
      out.push(input.subarray(markerStart))
      break
    }
    const length = input.readUInt16BE(offset)
    if (length < 2 || offset + length > input.length) {
      out.push(input.subarray(markerStart))
      break
    }

    const segmentEnd = offset + length
    const payloadStart = offset + 2
    const payload = input.subarray(payloadStart, segmentEnd)

    let remove = false
    if (marker === JPEG_APP1 || marker === JPEG_APP13 || marker === JPEG_COM) {
      remove = true
    } else if (marker === JPEG_APP2) {
      // ICC profiles affect colour; MPF/IPTC-adjacent payloads can carry
      // secondary images. Keep only the colour profile.
      remove = payload.toString("ascii", 0, 12) !== "ICC_PROFILE\u0000"
    }

    if (!remove) out.push(input.subarray(markerStart, segmentEnd))
    offset = segmentEnd
  }

  return Buffer.concat(out)
}

// ---------------------------------------------------------------------------
// PNG
// ---------------------------------------------------------------------------

const PNG_SIGNATURE = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])
const PNG_STRIP_CHUNKS = new Set(["eXIf", "tEXt", "zTXt", "iTXt", "tIME"])

function stripPng(input: Buffer): Buffer {
  if (input.length < 8 || !input.subarray(0, 8).equals(PNG_SIGNATURE)) {
    return input
  }

  const out: Buffer[] = [input.subarray(0, 8)]
  let offset = 8

  while (offset + 12 <= input.length) {
    const dataLength = input.readUInt32BE(offset)
    const type = input.toString("ascii", offset + 4, offset + 8)
    const total = 12 + dataLength
    if (total < 12 || offset + total > input.length) {
      out.push(input.subarray(offset))
      return Buffer.concat(out)
    }

    if (!PNG_STRIP_CHUNKS.has(type)) {
      out.push(input.subarray(offset, offset + total))
    }

    offset += total
    if (type === "IEND") break
  }

  // Keep any trailing bytes after IEND only if we did not already consume
  // them; they are not part of the image.
  return Buffer.concat(out)
}

// ---------------------------------------------------------------------------
// WebP
// ---------------------------------------------------------------------------

const WEBP_STRIP_CHUNKS = new Set(["EXIF", "XMP "])
const WEBP_VP8X_EXIF_FLAG = 0x08
const WEBP_VP8X_XMP_FLAG = 0x04

function stripWebp(input: Buffer): Buffer {
  if (
    input.length < 12 ||
    input.toString("ascii", 0, 4) !== "RIFF" ||
    input.toString("ascii", 8, 12) !== "WEBP"
  ) {
    return input
  }

  const out: Buffer[] = [input.subarray(0, 12)]
  let offset = 12

  while (offset + 8 <= input.length) {
    const fourcc = input.toString("ascii", offset, offset + 4)
    const size = input.readUInt32LE(offset + 4)
    const total = 8 + size + (size % 2)
    if (offset + total > input.length) {
      out.push(input.subarray(offset))
      break
    }

    if (!WEBP_STRIP_CHUNKS.has(fourcc)) {
      if (fourcc === "VP8X" && size >= 1) {
        const chunk = Buffer.from(input.subarray(offset, offset + total))
        // Clear the "EXIF present" and "XMP present" flags so readers do not
        // wait for chunks that no longer exist.
        chunk[8] &= ~(WEBP_VP8X_EXIF_FLAG | WEBP_VP8X_XMP_FLAG)
        out.push(chunk)
      } else {
        out.push(input.subarray(offset, offset + total))
      }
    }

    offset += total
  }

  if (offset < input.length) out.push(input.subarray(offset))

  const result = Buffer.concat(out)
  if (result.length >= 8) {
    result.writeUInt32LE(result.length - 8, 4)
  }
  return result
}
