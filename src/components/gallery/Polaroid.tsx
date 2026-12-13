import type { ReactNode } from 'react'
import { Img } from '../ui/Img'
import { cn } from '../../lib/utils'

type Props = {
  path: string | null
  alt: string
  caption?: ReactNode
  rotate?: number
  tape?: boolean
  className?: string
  imgClassName?: string
  aspect?: string // tailwind aspect class
  variant?: 'thumb' | 'full' | 'auto'
  sizes?: string
}

/** Polaroid frame with optional tape strip and handwritten caption. */
export function Polaroid({ path, alt, caption, rotate = 0, tape, className, imgClassName, aspect = 'aspect-[4/5]', variant = 'thumb', sizes }: Props) {
  return (
    <figure className={cn('relative bg-white p-2.5 pb-3 shadow-[6px_6px_0_0_rgb(21_21_21/0.9)] ring-[3px] ring-ink md:p-3', className)} style={{ rotate: `${rotate}deg` }}>
      {tape && <span aria-hidden className="tape -top-3 left-1/2 -translate-x-1/2 -rotate-3" />}
      <div className={cn('overflow-hidden border-2 border-ink', aspect)}>
        <Img path={path} alt={alt} variant={variant} sizes={sizes} className={cn('h-full w-full object-cover', imgClassName)} />
      </div>
      {caption && <figcaption className="hand mt-2 px-1 text-lg text-ink md:text-xl">{caption}</figcaption>}
    </figure>
  )
}
