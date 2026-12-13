import { useState } from 'react'
import { Headphones, ArrowUpRight, Sparkles } from 'lucide-react'
import type { TeamMember } from '../../types'
import { Img } from '../ui/Img'
import { Smiley } from '../ui/Doodles'
import { cn, safeUrl, seeded } from '../../lib/utils'

const FRAMES = ['bg-acid', 'bg-pop', 'bg-flare', 'bg-volt']

/** Playful crew profile. The card flips to reveal the fun fact (hover, focus or tap). */
export function CrewCard({ m, index }: { m: TeamMember; index: number }) {
  const [flipped, setFlipped] = useState(false)
  const rot = seeded(m.id, -4, 4)
  const link = safeUrl(m.social_link)
  return (
    <div className="[perspective:1200px]" style={{ rotate: `${rot}deg` }}>
      <div
        className={cn('relative aspect-[3/4] transition-transform duration-500 [transform-style:preserve-3d]', flipped && '[transform:rotateY(180deg)]')}
        onMouseEnter={() => setFlipped(true)}
        onMouseLeave={() => setFlipped(false)}
      >
        {/* Front */}
        <div className={cn('brut-lg absolute inset-0 flex flex-col p-3 [backface-visibility:hidden]', FRAMES[index % FRAMES.length])}>
          <div className="relative flex-1 overflow-hidden border-[3px] border-ink bg-paper">
            {m.photograph ? (
              <Img path={m.photograph} alt={`Photo of ${m.name}`} className="h-full w-full object-cover" sizes="(max-width:768px) 80vw, 320px" />
            ) : (
              <div className="halftone grid h-full place-items-center text-ink/15">
                <Smiley className="size-24 text-ink" />
              </div>
            )}
            <span className="display absolute top-2 left-2 bg-ink px-2 py-1 text-xs text-paper">{m.position}</span>
          </div>
          <div className="pt-3">
            <h3 className="display text-2xl leading-none md:text-3xl">{m.name}</h3>
            {m.bio && <p className="mt-1 line-clamp-2 text-sm font-medium">{m.bio}</p>}
          </div>
        </div>
        {/* Back */}
        <div className="brut-lg absolute inset-0 flex flex-col justify-center gap-4 bg-ink p-6 text-paper [backface-visibility:hidden] [transform:rotateY(180deg)]">
          <p className="display text-sm text-acid">Fun fact</p>
          <p className="hand text-3xl leading-tight">{m.fun_fact || 'Too mysterious for fun facts.'}</p>
          {m.favourite_song && (
            <p className="flex items-center gap-2 text-sm">
              <Headphones className="size-4 shrink-0 text-pop" aria-hidden /> On repeat: <strong>{m.favourite_song}</strong>
            </p>
          )}
          {m.bio && <p className="text-sm text-paper/75">{m.bio}</p>}
          {link && (
            <a href={link} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 font-bold text-acid underline" tabIndex={flipped ? 0 : -1}>
              Say hi <ArrowUpRight className="size-4" aria-hidden />
            </a>
          )}
        </div>
      </div>
      <button
        type="button"
        onClick={() => setFlipped((f) => !f)}
        aria-pressed={flipped}
        className="mt-4 inline-flex items-center gap-1 text-sm font-bold underline decoration-2 underline-offset-4"
      >
        <Sparkles className="size-4" aria-hidden /> {flipped ? 'Flip back' : `Flip ${m.name.split(' ')[0]}'s card`}
      </button>
    </div>
  )
}
