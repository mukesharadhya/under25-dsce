import { useRef } from 'react'
import { motion, useScroll, useTransform } from 'motion/react'
import { Polaroid } from '../gallery/Polaroid'
import type { EventImage } from '../../types'
import { IS_DEMO } from '../../lib/supabase'

const SLOTS = [
  { className: 'left-[4%] top-[2%] w-[52%]', rotate: -7, speed: -40 },
  { className: 'right-[2%] top-[12%] w-[46%]', rotate: 6, speed: 30 },
  { className: 'left-[18%] bottom-[2%] w-[50%]', rotate: 3, speed: -15 },
]

/**
 * Photo collage in the hero. It uses real album photos when the team has uploaded
 * some, otherwise clearly-labelled colour tiles. It never shows unrelated stock photos.
 */
export function HeroCollage({ images }: { images: EventImage[] }) {
  const ref = useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] })
  const y0 = useTransform(scrollYProgress, [0, 1], [0, SLOTS[0].speed])
  const y1 = useTransform(scrollYProgress, [0, 1], [0, SLOTS[1].speed])
  const y2 = useTransform(scrollYProgress, [0, 1], [0, SLOTS[2].speed])
  const ys = [y0, y1, y2]

  return (
    <div ref={ref} className="relative mx-auto aspect-[5/6] w-full max-w-[560px]" aria-label="Photo collage">
      {SLOTS.map((slot, i) => {
        const img = images[i]
        return (
          <motion.div
            key={i}
            className={`absolute ${slot.className}`}
            style={{ y: ys[i], zIndex: i === 1 ? 2 : 1 }}
            initial={{ opacity: 0, scale: 0.8, rotate: slot.rotate * 3 }}
            animate={{ opacity: 1, scale: 1, rotate: 0 }}
            transition={{ type: 'spring', stiffness: 160, damping: 16, delay: 0.25 + i * 0.12 }}
            whileHover={{ scale: 1.04, zIndex: 5 }}
          >
            {img ? (
              <Polaroid
                path={img.storage_path}
                alt={img.alt_text || 'Photo from an Under25 DSCE event'}
                rotate={slot.rotate}
                tape={i !== 1}
                caption={img.caption ?? (i === 0 ? 'core memory unlocked' : undefined)}
                variant="auto"
                sizes="(max-width: 768px) 50vw, 300px"
              />
            ) : (
              <figure className="bg-white p-3 ring-[3px] ring-ink" style={{ rotate: `${slot.rotate}deg` }}>
                <div className={`halftone grid aspect-[4/5] place-items-center border-2 border-ink ${['bg-pop text-ink/20', 'bg-acid text-ink/20', 'bg-flare text-ink/20'][i]}`}>
                  <span className="hand -rotate-6 px-3 text-center text-2xl text-ink">real photos loading soon™</span>
                </div>
              </figure>
            )}
          </motion.div>
        )
      })}
      {IS_DEMO && images.length > 0 && (
        <span className="absolute -bottom-6 left-0 z-10 bg-ink px-2 py-1 text-[11px] font-bold text-acid">Demo placeholders, not real event photos</span>
      )}
    </div>
  )
}
