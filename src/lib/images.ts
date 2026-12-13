import { UPLOAD_RULES } from '../config/site'

export type ValidationResult = { ok: true } | { ok: false; reason: string }

/** Frontend file check. The storage bucket enforces the same type + size limits server-side. */
export function validateImageFile(file: File): ValidationResult {
  if (!UPLOAD_RULES.accept.includes(file.type)) {
    return { ok: false, reason: `${file.name}: only JPG, PNG or WebP images are allowed.` }
  }
  if (file.size > UPLOAD_RULES.maxBytes) {
    return { ok: false, reason: `${file.name}: larger than ${UPLOAD_RULES.maxBytes / 1024 / 1024} MB.` }
  }
  return { ok: true }
}

export type ProcessedImage = {
  full: Blob
  thumb: Blob
  width: number
  height: number
}

/**
 * Re-encodes an image in the browser:
 *  - resizes to a sensible maximum (compression)
 *  - converts to WebP
 *  - drawing to a canvas DROPS ALL EXIF metadata, including GPS location
 * Two versions are produced: a full image and a small thumbnail for grids.
 */
export async function processImage(file: File): Promise<ProcessedImage> {
  const bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' })
  try {
    const full = await encode(bitmap, UPLOAD_RULES.fullMaxPx, 0.84)
    const thumb = await encode(bitmap, UPLOAD_RULES.thumbMaxPx, 0.76)
    return { full: full.blob, thumb: thumb.blob, width: full.width, height: full.height }
  } finally {
    bitmap.close()
  }
}

async function encode(bitmap: ImageBitmap, maxPx: number, quality: number) {
  const scale = Math.min(1, maxPx / Math.max(bitmap.width, bitmap.height))
  const width = Math.round(bitmap.width * scale)
  const height = Math.round(bitmap.height * scale)
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('Canvas is not supported in this browser.')
  ctx.drawImage(bitmap, 0, 0, width, height)
  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/webp', quality))
  if (!blob) throw new Error('Could not compress image.')
  return { blob, width, height }
}
