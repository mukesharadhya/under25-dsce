import { motion } from 'motion/react'
import type { Milestone } from '../../types'
import { formatDate } from '../../lib/utils'
import { Polaroid } from '../gallery/Polaroid'
import { CurlyArrow } from '../ui/Doodles'

const KIND_LABEL: Record<Milestone['kind'], string> = {
  founding: 'Day one',
  milestone: 'Milestone',
  event: 'Event',
  achievement: 'Achievement',
  collaboration: 'Collab',
  summit: 'Campus summit',
}
const KIND_BG: Record<Milestone['kind'], string> = {
  founding: 'bg-acid',
  milestone: 'bg-paper',
  event: 'bg-pop',
  achievement: 'bg-flare',
  collaboration: 'bg-volt text-paper',
  summit: 'bg-acid',
}

/** Zig-zag timeline. Every entry comes from the database (added by admins). Nothing invented. */
export function Timeline({ items }: { items: Milestone[] }) {
  if (!items.length) {
    return (
      <div className="relative mx-auto max-w-3xl border-[3px] border-dashed border-paper/60 p-8 text-center md:p-14">
        <p className="display text-4xl md:text-6xl">
          Chapter one:
          <br />
          <span className="text-acid">loading…</span>
        </p>
        <p className="mx-auto mt-4 max-w-md text-paper/75">
          The team is still digging through old group chats to piece the story together. Verified milestones will appear here as soon as they're added.
        </p>
        <p className="hand mt-6 text-3xl text-pop">(you could be part of the next entry)</p>
        <CurlyArrow className="absolute -right-4 -bottom-16 hidden w-28 text-acid md:block" />
      </div>
    )
  }
  return (
    <ol className="relative mx-auto max-w-5xl">
      <span aria-hidden className="absolute top-0 bottom-0 left-4 w-1 bg-paper/30 md:left-1/2 md:-translate-x-1/2" />
      {items.map((m, i) => {
        const right = i % 2 === 1
        return (
          <motion.li
            key={m.id}
            initial={{ opacity: 0, x: right ? 50 : -50 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, margin: '-60px' }}
            className={`relative mb-14 pl-12 md:w-1/2 md:pl-0 ${right ? 'md:ml-auto md:pl-14' : 'md:pr-14 md:text-right'}`}
          >
            <span aria-hidden className={`absolute top-2 left-1 size-7 rotate-45 border-[3px] border-ink bg-acid md:top-2 ${right ? 'md:-left-3.5' : 'md:left-auto md:-right-3.5'}`} />
            <p className="display text-sm text-acid">
              <time dateTime={m.milestone_date}>{formatDate(m.milestone_date, { month: 'short', year: 'numeric' })}</time>
            </p>
            <div className={`brut mt-2 inline-block p-5 text-left text-ink ${KIND_BG[m.kind]}`} style={{ rotate: `${right ? 1 : -1}deg` }}>
              <span className="display text-xs opacity-70">{KIND_LABEL[m.kind]}</span>
              <h3 className="display mt-1 text-2xl md:text-3xl">{m.title}</h3>
              {m.description && <p className="mt-2 max-w-md">{m.description}</p>}
            </div>
            {m.photograph && (
              <div className={`mt-4 w-48 ${right ? '' : 'md:ml-auto'}`}>
                <Polaroid path={m.photograph} alt={m.title} rotate={right ? 4 : -4} aspect="aspect-square" />
              </div>
            )}
          </motion.li>
        )
      })}
    </ol>
  )
}
