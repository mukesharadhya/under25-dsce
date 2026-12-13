import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { MOOD_LINES } from '../../config/site'

/** "Campus mood" strip that swaps one line every few seconds. */
export function MoodTicker({ className = '' }: { className?: string }) {
  const [i, setI] = useState(0)
  const [paused, setPaused] = useState(false)
  useEffect(() => {
    if (paused) return
    const t = setInterval(() => setI((x) => (x + 1) % MOOD_LINES.length), 3200)
    return () => clearInterval(t)
  }, [paused])
  return (
    <div
      className={`flex items-center gap-3 overflow-hidden border-y-[3px] border-ink bg-pop px-4 py-3 ${className}`}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      <span className="display shrink-0 bg-ink px-2 py-1 text-xs text-pop">Campus mood</span>
      <div className="relative h-8 flex-1 overflow-hidden md:h-9" aria-live="off">
        <AnimatePresence mode="wait">
          <motion.p
            key={i}
            initial={{ y: '100%', opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: '-100%', opacity: 0 }}
            transition={{ duration: 0.35 }}
            className="hand absolute inset-0 truncate text-2xl md:text-3xl"
          >
            {MOOD_LINES[i]}
          </motion.p>
        </AnimatePresence>
      </div>
    </div>
  )
}
