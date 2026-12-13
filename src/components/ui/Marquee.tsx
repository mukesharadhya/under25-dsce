import { cn } from '../../lib/utils'

type Props = {
  items: string[]
  separator?: string
  className?: string
  itemClassName?: string
  speed?: number // seconds per loop
  reverse?: boolean
  rotate?: number
}

/**
 * Infinite horizontal ticker. Content is duplicated once and translated -50%
 * for a seamless loop. Pauses on hover; stops under prefers-reduced-motion.
 * The duplicate copy is aria-hidden so screen readers read it once.
 */
export function Marquee({ items, separator = '✳', className, itemClassName, speed = 28, reverse, rotate = 0 }: Props) {
  const row = (hidden: boolean) => (
    <div className="flex shrink-0 items-center" aria-hidden={hidden || undefined}>
      {items.map((item, i) => (
        <span key={i} className={cn('flex items-center whitespace-nowrap', itemClassName)}>
          <span className="px-4 md:px-6">{item}</span>
          <span aria-hidden className="opacity-80">
            {separator}
          </span>
        </span>
      ))}
    </div>
  )
  return (
    <div className={cn('group overflow-hidden border-y-[3px] border-ink py-3', className)} style={{ rotate: `${rotate}deg` }}>
      <div
        className="flex w-max animate-marquee group-hover:[animation-play-state:paused]"
        style={{ ['--marquee-duration' as string]: `${speed}s`, animationDirection: reverse ? 'reverse' : undefined }}
      >
        {row(false)}
        {row(true)}
      </div>
    </div>
  )
}
