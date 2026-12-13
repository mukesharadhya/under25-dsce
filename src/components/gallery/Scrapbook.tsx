import { useRef, useState, type ReactNode } from 'react'
import { motion } from 'motion/react'
import { seeded } from '../../lib/utils'

export type ScrapItem = { id: string; render: ReactNode; label: string; onOpen: () => void }

/**
 * Scrapbook view: photos scattered like a messy desk.
 * Desktop (fine pointer): drag them around, and click to open.
 * Touch / small screens: a simple stacked collage, no dragging needed.
 */
export function Scrapbook({ items }: { items: ScrapItem[] }) {
  const boardRef = useRef<HTMLDivElement>(null)
  const [canDrag] = useState(() => typeof window !== 'undefined' && window.matchMedia('(pointer: fine) and (min-width: 768px)').matches)
  const [top, setTop] = useState<string | null>(null)
  const dragged = useRef(false)

  if (!canDrag) {
    return (
      <ul className="grid grid-cols-2 gap-x-3 gap-y-6 sm:grid-cols-3">
        {items.map((it) => (
          <li key={it.id} style={{ rotate: `${seeded(it.id, -6, 6)}deg` }}>
            <button type="button" onClick={it.onOpen} className="block w-full text-left" aria-label={it.label}>
              {it.render}
            </button>
          </li>
        ))}
      </ul>
    )
  }

  const cols = 4
  const rows = Math.ceil(items.length / cols)
  return (
    <div>
      <p className="hand mb-4 text-2xl text-volt">drag things around. it's your scrapbook now.</p>
      <div ref={boardRef} className="notebook relative overflow-hidden border-[3px] border-ink" style={{ height: Math.max(560, rows * 300 + 120) }}>
        {items.map((it, i) => {
          const col = i % cols
          const row = Math.floor(i / cols)
          const left = 3 + col * 24 + seeded(it.id + 'x', -2, 3)
          const topPx = 40 + row * 290 + seeded(it.id + 'y', -20, 40)
          return (
            <motion.div
              key={it.id}
              drag
              dragConstraints={boardRef}
              dragMomentum={false}
              onDragStart={() => {
                dragged.current = true
                setTop(it.id)
              }}
              onPointerDown={() => (dragged.current = false)}
              whileHover={{ scale: 1.04 }}
              whileDrag={{ scale: 1.08, rotate: 0, cursor: 'grabbing' }}
              className="absolute w-[22%] cursor-grab"
              style={{ left: `${left}%`, top: topPx, rotate: seeded(it.id, -10, 10), zIndex: top === it.id ? 50 : i }}
            >
              <button
                type="button"
                className="block w-full text-left"
                aria-label={it.label}
                onClick={() => {
                  if (!dragged.current) it.onOpen()
                }}
              >
                {it.render}
              </button>
            </motion.div>
          )
        })}
      </div>
    </div>
  )
}

export function ViewToggle({ view, onChange }: { view: 'grid' | 'scrapbook'; onChange: (v: 'grid' | 'scrapbook') => void }) {
  return (
    <div role="radiogroup" aria-label="Layout" className="inline-flex border-[3px] border-ink bg-paper shadow-[4px_4px_0_0_var(--color-ink)]">
      {(['grid', 'scrapbook'] as const).map((v) => (
        <button
          key={v}
          type="button"
          role="radio"
          aria-checked={view === v}
          onClick={() => onChange(v)}
          className={`display min-h-11 px-4 text-sm ${view === v ? 'bg-ink text-acid' : 'hover:bg-acid'}`}
        >
          {v === 'grid' ? 'Grid' : 'Scrapbook'}
        </button>
      ))}
    </div>
  )
}
