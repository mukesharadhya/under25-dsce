// Hand-drawn SVG doodles. Decorative only, so they're hidden from screen readers.
import type { SVGProps } from 'react'

type P = SVGProps<SVGSVGElement>
const base = { fill: 'none', stroke: 'currentColor', strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const, 'aria-hidden': true }

export const ArrowDoodle = (p: P) => (
  <svg viewBox="0 0 120 80" strokeWidth={4} {...base} {...p}>
    <path d="M6 60 C 30 10, 70 6, 104 34" />
    <path d="M88 20 L106 36 L84 44" />
  </svg>
)

export const CurlyArrow = (p: P) => (
  <svg viewBox="0 0 140 110" strokeWidth={4} {...base} {...p}>
    <path d="M10 20 C 60 0, 80 50, 50 60 C 25 68, 30 30, 70 40 C 110 50, 115 80, 118 98" />
    <path d="M104 88 L119 100 L128 82" />
  </svg>
)

export const Squiggle = (p: P) => (
  <svg viewBox="0 0 200 24" strokeWidth={5} {...base} {...p}>
    <path d="M4 14 Q 18 2, 32 14 T 60 14 T 88 14 T 116 14 T 144 14 T 172 14 T 196 12" />
  </svg>
)

export const Burst = (p: P) => (
  <svg viewBox="0 0 100 100" {...p} aria-hidden>
    <path
      d="M50 2 L58 30 L84 12 L70 40 L98 44 L72 58 L92 82 L62 72 L56 98 L44 72 L16 90 L30 62 L2 56 L28 42 L10 16 L40 28 Z"
      fill="currentColor"
      stroke="var(--color-ink)"
      strokeWidth="3"
      strokeLinejoin="round"
    />
  </svg>
)

export const StarDoodle = (p: P) => (
  <svg viewBox="0 0 60 60" strokeWidth={3.5} {...base} {...p}>
    <path d="M30 4 L35 25 L56 30 L35 35 L30 56 L25 35 L4 30 L25 25 Z" />
  </svg>
)

export const ScribbleCircle = (p: P) => (
  <svg viewBox="0 0 220 100" strokeWidth={4} {...base} {...p} preserveAspectRatio="none">
    <path d="M30 60 C 10 20, 120 4, 190 22 C 228 34, 200 86, 110 92 C 40 98, 6 70, 26 40 C 40 22, 90 14, 150 16" />
  </svg>
)

export const Smiley = (p: P) => (
  <svg viewBox="0 0 64 64" strokeWidth={3.5} {...base} {...p}>
    <circle cx="32" cy="32" r="27" />
    <path d="M22 26 v4 M42 26 v4" />
    <path d="M20 40 Q 32 50, 44 40" />
  </svg>
)

/** A torn-paper edge. Put it at the top/bottom of a coloured section. */
export function TornEdge({ className = '', flip = false, color = 'currentColor' }: { className?: string; flip?: boolean; color?: string }) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 1200 40"
      preserveAspectRatio="none"
      className={`block h-5 w-full md:h-8 ${flip ? 'rotate-180' : ''} ${className}`}
    >
      <path
        fill={color}
        d="M0 40 L0 18 L40 24 L70 10 L110 22 L150 8 L190 20 L240 6 L280 24 L330 12 L370 26 L420 8 L460 20 L510 4 L550 22 L600 10 L640 26 L690 8 L730 20 L780 6 L820 24 L870 12 L910 26 L960 8 L1000 22 L1050 10 L1090 24 L1140 6 L1200 20 L1200 40 Z"
      />
    </svg>
  )
}
