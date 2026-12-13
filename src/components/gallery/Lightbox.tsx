import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { AnimatePresence, motion } from 'motion/react'
import { ChevronLeft, ChevronRight, X } from 'lucide-react'
import { useFocusTrap } from '../ui/Modal'
import { Img } from '../ui/Img'
import { publicUrl } from '../../lib/supabase'
import type { EventImage } from '../../types'

type Props = {
  images: EventImage[]
  index: number | null
  onIndexChange: (i: number | null) => void
  albumTitle: string
}

/**
 * Full-screen accessible image viewer.
 * Keyboard: ← → to navigate, Esc to close. Touch: swipe left/right.
 */
export function Lightbox({ images, index, onIndexChange, albumTitle }: Props) {
  const ref = useRef<HTMLDivElement>(null)
  const open = index !== null
  const close = () => onIndexChange(null)
  useFocusTrap(open, ref, close)
  const [dir, setDir] = useState(0)
  const touchX = useRef<number | null>(null)

  const go = (delta: number) => {
    if (index === null || !images.length) return
    setDir(delta)
    onIndexChange((index + delta + images.length) % images.length)
  }

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') go(1)
      if (e.key === 'ArrowLeft') go(-1)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  // Preload neighbours for snappy navigation
  useEffect(() => {
    if (index === null) return
    ;[1, -1].forEach((d) => {
      const n = images[(index + d + images.length) % images.length]
      if (n && !/^data:/.test(n.storage_path)) new Image().src = publicUrl(n.storage_path)
    })
  }, [index, images])

  if (!open || !images[index]) return null
  const img = images[index]

  return createPortal(
    <div
      ref={ref}
      role="dialog"
      aria-modal="true"
      aria-label={`${albumTitle}: photo ${index + 1} of ${images.length}`}
      className="fixed inset-0 z-[95] flex flex-col bg-ink/95 text-paper"
      onTouchStart={(e) => (touchX.current = e.touches[0].clientX)}
      onTouchEnd={(e) => {
        if (touchX.current === null) return
        const dx = e.changedTouches[0].clientX - touchX.current
        if (Math.abs(dx) > 50) go(dx < 0 ? 1 : -1)
        touchX.current = null
      }}
    >
      <div className="flex items-center justify-between gap-4 p-3 md:p-5">
        <p className="display text-sm md:text-base" aria-live="polite">
          {index + 1} / {images.length}
        </p>
        <button type="button" onClick={close} className="grid size-12 place-items-center border-[3px] border-paper bg-ink hover:bg-flare hover:text-ink" aria-label="Close viewer">
          <X />
        </button>
      </div>

      <div className="relative flex min-h-0 flex-1 items-center justify-center px-2 md:px-20" onClick={(e) => e.target === e.currentTarget && close()}>
        <AnimatePresence mode="popLayout" initial={false} custom={dir}>
          <motion.div
            key={img.id}
            custom={dir}
            initial={{ opacity: 0, x: dir * 80, rotate: dir * 2 }}
            animate={{ opacity: 1, x: 0, rotate: 0 }}
            exit={{ opacity: 0, x: dir * -80 }}
            transition={{ type: 'spring', stiffness: 260, damping: 28 }}
            className="flex max-h-full max-w-full items-center justify-center"
          >
            <Img
              path={img.storage_path}
              variant="full"
              loading="eager"
              alt={img.alt_text || img.caption || `Photo ${index + 1} from ${albumTitle}`}
              className="max-h-[calc(100vh-11rem)] max-w-full border-[3px] border-paper object-contain"
            />
          </motion.div>
        </AnimatePresence>

        <button
          type="button"
          onClick={() => go(-1)}
          className="absolute top-1/2 left-2 grid size-12 -translate-y-1/2 place-items-center border-[3px] border-ink bg-acid text-ink shadow-[4px_4px_0_0_var(--color-paper)] md:left-5"
          aria-label="Previous photo"
        >
          <ChevronLeft />
        </button>
        <button
          type="button"
          onClick={() => go(1)}
          className="absolute top-1/2 right-2 grid size-12 -translate-y-1/2 place-items-center border-[3px] border-ink bg-acid text-ink shadow-[4px_4px_0_0_var(--color-paper)] md:right-5"
          aria-label="Next photo"
        >
          <ChevronRight />
        </button>
      </div>

      <div className="min-h-16 p-4 text-center">
        {img.caption && <p className="hand text-2xl text-acid md:text-3xl">{img.caption}</p>}
        <p className="mt-1 text-xs text-paper/60">Use ← → keys or swipe · Esc to close</p>
      </div>
    </div>,
    document.body,
  )
}
