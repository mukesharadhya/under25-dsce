import { useEffect, useState } from 'react'
import { useSettings } from '../../hooks/contexts'
import { formatDateTime, safeUrl } from '../../lib/utils'
import { buttonClass } from '../ui/Button'

function parts(ms: number) {
  const s = Math.max(0, Math.floor(ms / 1000))
  return { days: Math.floor(s / 86400), hours: Math.floor((s % 86400) / 3600), mins: Math.floor((s % 3600) / 60), secs: s % 60 }
}

/** Live countdown to the next event. Only shows when an admin has configured an upcoming event. */
export function Countdown() {
  const { settings } = useSettings()
  const ev = settings.upcoming_event
  const target = ev.starts_at ? new Date(ev.starts_at).getTime() : NaN
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(t)
  }, [])

  if (!ev.active || !ev.title || Number.isNaN(target) || target < now - 6 * 3600_000) return null
  const live = target <= now
  const p = parts(target - now)
  const link = safeUrl(ev.link) ?? (ev.link?.startsWith('/') ? ev.link : null)

  return (
    <section aria-label="Upcoming event countdown" className="relative bg-acid px-4 py-10 md:py-14">
      <div className="mx-auto flex max-w-6xl flex-col items-start gap-6 md:flex-row md:items-center md:justify-between">
        <div>
          <p className="hand text-2xl text-volt">{live ? "it's happening!!" : 'mark your calendar →'}</p>
          <h2 className="display mt-1 text-4xl md:text-6xl">{ev.title}</h2>
          <p className="mt-2 font-bold">{formatDateTime(ev.starts_at)}</p>
        </div>
        {!live && (
          <div className="flex gap-2 md:gap-3" role="timer" aria-live="off">
            {(
              [
                ['days', p.days],
                ['hrs', p.hours],
                ['min', p.mins],
                ['sec', p.secs],
              ] as const
            ).map(([label, v], i) => (
              <div key={label} className="brut bg-paper px-3 py-2 text-center md:px-5 md:py-3" style={{ rotate: `${i % 2 ? 2 : -2}deg` }}>
                <div className="display text-3xl tabular-nums md:text-5xl">{String(v).padStart(2, '0')}</div>
                <div className="text-xs font-bold uppercase">{label}</div>
              </div>
            ))}
          </div>
        )}
        {link && (
          <a href={link} className={buttonClass('ink', 'md')} {...(link.startsWith('http') ? { target: '_blank', rel: 'noreferrer' } : {})}>
            Details
          </a>
        )}
      </div>
    </section>
  )
}
