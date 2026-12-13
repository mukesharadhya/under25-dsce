import { motion, useInView, animate, useReducedMotion } from 'motion/react'
import { useEffect, useRef, useState, type ReactNode } from 'react'

/** Fades + slides children in when they scroll into view (once). */
export function Reveal({ children, delay = 0, y = 32, className }: { children: ReactNode; delay?: number; y?: number; className?: string }) {
  const ref = useRef<HTMLDivElement>(null)
  const [shown, setShown] = useState(false)
  // IntersectionObserver alone can miss elements that mount after async data
  // arrives, so we also check position on mount and on scroll. Content must
  // never stay hidden just because an animation didn't fire.
  useEffect(() => {
    const el = ref.current
    if (!el || shown) return
    const check = () => {
      const r = el.getBoundingClientRect()
      if (r.top < window.innerHeight - 40 && r.bottom > 0) setShown(true)
    }
    const io = new IntersectionObserver((e) => e[0].isIntersecting && setShown(true), { rootMargin: '0px 0px -40px 0px' })
    io.observe(el)
    const raf = requestAnimationFrame(check)
    window.addEventListener('scroll', check, { passive: true })
    return () => {
      io.disconnect()
      cancelAnimationFrame(raf)
      window.removeEventListener('scroll', check)
    }
  }, [shown])
  return (
    <motion.div
      ref={ref}
      className={className}
      initial={{ opacity: 0, y }}
      animate={shown ? { opacity: 1, y: 0 } : { opacity: 0, y }}
      transition={{ duration: 0.55, delay, ease: [0.2, 0.9, 0.3, 1.2] }}
    >
      {children}
    </motion.div>
  )
}

/**
 * Poster headline whose words pop in one after another.
 * Pass `lines` to control the intentional line breaks.
 */
export function StaggerHeadline({
  lines,
  as: Tag = 'h2',
  className,
  lineClassNames = [],
}: {
  lines: string[]
  as?: 'h1' | 'h2' | 'h3'
  className?: string
  lineClassNames?: string[]
}) {
  // Global word index per line, used to stagger the animation delays.
  const offsets = lines.map((_, li) => lines.slice(0, li).reduce((n, l) => n + l.split(' ').length, 0))
  return (
    <Tag className={className}>
      {/* Screen readers get the plain sentence */}
      <span className="sr-only">{lines.join(' ')}</span>
      <span aria-hidden>
        {lines.map((line, li) => (
          <span key={li} className={`block ${lineClassNames[li] ?? ''}`}>
            {line.split(' ').map((word, wi) => {
              const i = offsets[li] + wi
              return (
                <motion.span
                  key={i}
                  className="inline-block pr-[0.22em]"
                  initial={{ opacity: 0, y: '0.6em', rotate: i % 2 ? 4 : -4 }}
                  whileInView={{ opacity: 1, y: 0, rotate: 0 }}
                  viewport={{ once: true }}
                  transition={{ type: 'spring', stiffness: 380, damping: 22, delay: i * 0.06 }}
                >
                  {word}
                </motion.span>
              )
            })}
          </span>
        ))}
      </span>
    </Tag>
  )
}

/** Counts up from 0 when scrolled into view. */
export function Counter({ to, suffix = '', className }: { to: number; suffix?: string; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null)
  const inView = useInView(ref, { once: true, margin: '-40px' })
  const reduce = useReducedMotion()
  const [value, setValue] = useState(0)
  useEffect(() => {
    if (!inView) return
    if (reduce) {
      setValue(to)
      return
    }
    const controls = animate(0, to, { duration: 1.6, ease: [0.16, 1, 0.3, 1], onUpdate: (v) => setValue(Math.round(v)) })
    return () => controls.stop()
  }, [inView, to, reduce])
  return (
    <span ref={ref} className={className}>
      <span aria-hidden>
        {value.toLocaleString('en-IN')}
        {suffix}
      </span>
      <span className="sr-only">
        {to.toLocaleString('en-IN')}
        {suffix}
      </span>
    </span>
  )
}
