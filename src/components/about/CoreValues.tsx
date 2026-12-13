import { useState } from 'react'
import { motion } from 'motion/react'
import { cn } from '../../lib/utils'

/**
 * Seven values, seven different interactions. Hover with a mouse, focus with the
 * keyboard, or tap on touch screens (tapping toggles the effect).
 */
const TREATMENTS: { word: string; base: string; active: string; letters?: (i: number, on: boolean) => string; note: string }[] = [
  // Each letter lights up in a different brand colour
  { word: 'CREATIVITY.', base: '', active: '', letters: (i, on) => (on ? ['text-volt', 'text-flare', 'text-pop', 'text-ink'][i % 4] : ''), note: 'every colour allowed' },
  // Letters spread apart, making room for everyone
  { word: 'COMMUNITY.', base: 'tracking-tight', active: 'tracking-[0.12em] text-volt', note: 'room for everyone' },
  // One letter breaks away from the rest
  { word: 'INDIVIDUALITY.', base: '', active: '', letters: (i, on) => (on && i === 0 ? 'inline-block -rotate-12 translate-y-[-0.15em] bg-acid px-1' : ''), note: 'stand out a bit' },
  // Slants forward like it has something to say
  { word: 'EXPRESSION.', base: '', active: '-skew-x-12 text-flare', note: 'say it loud' },
  // Literally grows
  { word: 'GROWTH.', base: 'origin-left', active: 'scale-110 text-volt', note: 'level up' },
  // Hollow outline fills in
  { word: 'COLLABORATION.', base: 'text-outline', active: '!text-ink [-webkit-text-stroke:0]', note: 'better together' },
  // Becomes a sticker
  { word: 'GOOD VIBES.', base: '', active: '-rotate-2 bg-pop px-3 shadow-[6px_6px_0_0_var(--color-ink)] border-[3px] border-ink', note: 'non-negotiable' },
]

export function CoreValues() {
  const [tapped, setTapped] = useState<number | null>(null)
  return (
    <ul className="space-y-1 md:space-y-2">
      {TREATMENTS.map((t, i) => {
        const on = tapped === i
        return (
          <motion.li key={t.word} initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.05 }} className={cn('flex', i % 2 ? 'justify-end' : 'justify-start')}>
            <button
              type="button"
              onClick={() => setTapped(on ? null : i)}
              onMouseEnter={() => setTapped(i)}
              onMouseLeave={() => setTapped(null)}
              onFocus={() => setTapped(i)}
              onBlur={() => setTapped(null)}
              aria-label={`${t.word.replace('.', '')}: ${t.note}`}
              className="group relative text-left"
            >
              <span aria-hidden className={cn('display inline-block text-[10.5vw] leading-[0.95] transition-all duration-300 md:text-[7vw] xl:text-[7rem]', t.base, on && t.active)}>
                {t.letters ? t.word.split('').map((ch, li) => (
                  <span key={li} className={cn('inline-block transition-all duration-200', t.letters!(li, on))} style={{ transitionDelay: `${li * 25}ms` }}>
                    {ch === ' ' ? ' ' : ch}
                  </span>
                )) : t.word}
              </span>
              <span aria-hidden className={cn('hand absolute -top-2 right-0 rotate-6 text-xl text-volt transition-opacity md:text-3xl', on ? 'opacity-100' : 'opacity-0')}>
                {t.note}
              </span>
            </button>
          </motion.li>
        )
      })}
    </ul>
  )
}
