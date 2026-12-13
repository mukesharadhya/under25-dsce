import { motion } from 'motion/react'
import { Headphones, Map, Megaphone, Mic, Pencil, Sparkles, Star, Users, type LucideIcon } from 'lucide-react'
import { ACTIVITIES } from '../../config/site'
import { cn } from '../../lib/utils'

const ICONS: Record<string, LucideIcon> = { mic: Mic, music: Headphones, pencil: Pencil, users: Users, megaphone: Megaphone, map: Map, sparkles: Sparkles, star: Star }
const HOVER_BG = ['hover:bg-acid', 'hover:bg-pop', 'hover:bg-flare', 'hover:bg-volt hover:text-paper']
const ICON_BG = ['bg-acid', 'bg-pop', 'bg-flare', 'bg-volt text-paper']

/**
 * Big interactive typography list of things the community does.
 * Rows alternate alignment, and hovering one floods it with colour and spins its icon sticker.
 * Descriptions are always in the DOM (screen readers, touch); on desktop they
 * slide in on hover/focus unless `alwaysShow` is set.
 */
export function ActivityList({ alwaysShow = false, dark = false }: { alwaysShow?: boolean; dark?: boolean }) {
  return (
    <ul className={cn('overflow-x-clip border-t-[3px]', dark ? 'border-paper' : 'border-ink')}>
      {ACTIVITIES.map((a, i) => {
        const Icon = ICONS[a.icon]
        return (
          <motion.li
            key={a.title}
            initial={{ opacity: 0, x: i % 2 ? 40 : -40 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, margin: '-40px' }}
            transition={{ duration: 0.45, delay: (i % 4) * 0.05 }}
            tabIndex={0}
            className={cn(
              'group relative flex flex-col gap-2 border-b-[3px] px-2 py-4 transition-colors duration-200 outline-none md:flex-row md:items-center md:gap-6 md:px-4 md:py-5',
              dark ? 'border-paper hover:text-ink focus-visible:text-ink' : 'border-ink',
              HOVER_BG[i % HOVER_BG.length],
              'focus-visible:bg-acid',
              i % 2 ? 'md:flex-row-reverse md:text-right' : '',
            )}
          >
            <span className="display text-sm opacity-60">{String(i + 1).padStart(2, '0')}</span>
            <span className="display flex-1 text-[9.5vw] leading-[0.9] sm:text-5xl lg:text-7xl">{a.title}</span>
            <span
              className={cn(
                'flex items-center gap-3 md:max-w-xs',
                i % 2 ? 'md:flex-row-reverse' : '',
                !alwaysShow && 'md:translate-y-2 md:opacity-0 md:transition-all md:duration-200 md:group-hover:translate-y-0 md:group-hover:opacity-100 md:group-focus-visible:translate-y-0 md:group-focus-visible:opacity-100',
              )}
            >
              <span className={cn('grid size-11 shrink-0 place-items-center rounded-full border-[3px] border-ink text-ink transition-transform duration-500 group-hover:rotate-[360deg]', ICON_BG[i % ICON_BG.length])}>
                <Icon className="size-5" aria-hidden />
              </span>
              <span className="hand text-2xl leading-tight">{a.blurb}</span>
            </span>
          </motion.li>
        )
      })}
    </ul>
  )
}
