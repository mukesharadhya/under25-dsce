import { useEffect, useState } from 'react'
import { motion, useMotionValue, useReducedMotion, useSpring } from 'motion/react'

/**
 * Subtle custom cursor for desktop mice: a lime ring that trails the pointer
 * and grows over links/buttons. The normal cursor stays visible, it's hidden
 * over text fields, and it's disabled on touch devices + reduced motion.
 */
export function Cursor() {
  const reduce = useReducedMotion()
  const [enabled] = useState(() => typeof window !== 'undefined' && window.matchMedia('(pointer: fine)').matches)
  const x = useMotionValue(-100)
  const y = useMotionValue(-100)
  const sx = useSpring(x, { stiffness: 500, damping: 40 })
  const sy = useSpring(y, { stiffness: 500, damping: 40 })
  const [mode, setMode] = useState<'normal' | 'hover' | 'hidden'>('normal')

  useEffect(() => {
    if (!enabled || reduce) return
    const move = (e: PointerEvent) => {
      x.set(e.clientX)
      y.set(e.clientY)
      const t = e.target as HTMLElement | null
      if (t?.closest('input, textarea, select, [contenteditable="true"]')) setMode('hidden')
      else if (t?.closest('a, button, [role="button"], label')) setMode('hover')
      else setMode('normal')
    }
    const leave = () => setMode('hidden')
    window.addEventListener('pointermove', move)
    document.addEventListener('pointerleave', leave)
    return () => {
      window.removeEventListener('pointermove', move)
      document.removeEventListener('pointerleave', leave)
    }
  }, [enabled, reduce, x, y])

  if (!enabled || reduce) return null
  return (
    <motion.div
      aria-hidden
      className="custom-cursor pointer-events-none fixed top-0 left-0 z-[200] rounded-full border-[3px] border-ink mix-blend-multiply"
      style={{ x: sx, y: sy, translateX: '-50%', translateY: '-50%' }}
      animate={{
        width: mode === 'hover' ? 56 : 26,
        height: mode === 'hover' ? 56 : 26,
        opacity: mode === 'hidden' ? 0 : 1,
        backgroundColor: mode === 'hover' ? 'rgba(223,255,69,0.85)' : 'rgba(223,255,69,0)',
      }}
      transition={{ duration: 0.15 }}
    />
  )
}
