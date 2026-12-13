import { useState, type ImgHTMLAttributes } from 'react'
import { publicUrl, thumbUrl } from '../../lib/supabase'
import { cn } from '../../lib/utils'

type Props = Omit<ImgHTMLAttributes<HTMLImageElement>, 'src'> & {
  path: string | null | undefined
  /** 'thumb' loads the small version (grids); 'full' the big one (lightbox). 'auto' uses srcset. */
  variant?: 'thumb' | 'full' | 'auto'
  alt: string
}

/**
 * Responsive, lazy-loaded image backed by Supabase Storage.
 * Uploads store a 640px thumbnail + a 2000px full image, so grids stay light.
 */
export function Img({ path, variant = 'auto', alt, className, loading = 'lazy', sizes, ...rest }: Props) {
  const [loaded, setLoaded] = useState(false)
  const [failed, setFailed] = useState(false)
  if (!path || failed) {
    return (
      <div className={cn('grid place-items-center bg-paper-dark halftone text-ink/30', className)} role="img" aria-label={alt || 'Image unavailable'}>
        <span className="hand text-xl text-ink/60">{failed ? 'image went missing' : 'no photo yet'}</span>
      </div>
    )
  }
  const thumb = thumbUrl(path)
  const full = publicUrl(path)
  const src = variant === 'thumb' ? thumb : full
  const srcSet = variant === 'auto' && thumb !== full ? `${thumb} 640w, ${full} 2000w` : undefined
  return (
    <img
      src={src}
      srcSet={srcSet}
      sizes={srcSet ? (sizes ?? '(max-width: 768px) 100vw, 50vw') : undefined}
      alt={alt}
      loading={loading}
      decoding="async"
      onLoad={() => setLoaded(true)}
      onError={() => setFailed(true)}
      className={cn('bg-paper-dark transition-opacity duration-500', loaded ? 'opacity-100' : 'opacity-0', className)}
      {...rest}
    />
  )
}
