import confetti from 'canvas-confetti'

const COLORS = ['#6515F5', '#DFFF45', '#FF6233', '#FF70B7', '#151515']

const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

/** A short brand-coloured confetti burst. Skipped for reduced-motion users. */
export function burst(origin = { x: 0.5, y: 0.6 }) {
  if (reduced()) return
  void confetti({ particleCount: 90, spread: 80, startVelocity: 42, origin, colors: COLORS, disableForReducedMotion: true })
}

/** Big celebration: two side cannons for a couple of seconds. */
export function celebrate() {
  if (reduced()) return
  const end = Date.now() + 1800
  const frame = () => {
    void confetti({ particleCount: 6, angle: 60, spread: 60, origin: { x: 0, y: 0.7 }, colors: COLORS, disableForReducedMotion: true })
    void confetti({ particleCount: 6, angle: 120, spread: 60, origin: { x: 1, y: 0.7 }, colors: COLORS, disableForReducedMotion: true })
    if (Date.now() < end) requestAnimationFrame(frame)
  }
  frame()
}
