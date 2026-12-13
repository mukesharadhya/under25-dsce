import { useMemo, useState } from 'react'
import { Link } from 'react-router'
import { ArrowUpRight, Calendar } from 'lucide-react'
import { useAsync } from '../hooks/useAsync'
import { useSettings } from '../hooks/contexts'
import { listPublicForms } from '../services/forms'
import { FORM_CATEGORY_LABELS } from '../config/site'
import { cn, formatDateTime, getFormStatus, safeUrl, seeded, type FormStatus } from '../lib/utils'
import type { HubForm } from '../types'
import { EmptyState, ErrorState, SkeletonGrid } from '../components/ui/States'
import { buttonClass } from '../components/ui/Button'
import { Squiggle } from '../components/ui/Doodles'

const STATUS_STYLE: Record<FormStatus, string> = {
  open: 'bg-acid',
  upcoming: 'bg-pop',
  closed: 'bg-ink/15 text-ink/70',
  draft: 'bg-ink/15',
}
const STATUS_LABEL: Record<FormStatus, string> = { open: 'Open now', upcoming: 'Opens soon', closed: 'Closed', draft: 'Draft' }

export default function FormsHub() {
  const { data, loading, error, reload } = useAsync(listPublicForms, [])
  const { settings } = useSettings()
  const [filter, setFilter] = useState<'all' | FormStatus>('all')

  // The recruitment application lives at /join. It's pinned here as a listing.
  const recruitment: HubForm & { pinned: true } = {
    id: 'recruitment',
    pinned: true,
    title: `Join the Crew · ${settings.recruitment_cycle}`,
    slug: 'join',
    description: 'The official Under25 DSCE recruitment application. Pick your teams, tell us your story.',
    category: 'recruitment',
    form_type: 'internal',
    external_url: null,
    fields: [],
    is_published: true,
    opens_at: null,
    closes_at: settings.recruitment_open ? null : new Date(0).toISOString(),
    created_at: '',
  }

  const forms = useMemo(() => {
    const all = [recruitment, ...(data ?? [])].map((f) => ({ form: f, status: getFormStatus(f) }))
    const order: Record<FormStatus, number> = { open: 0, upcoming: 1, closed: 2, draft: 3 }
    return all.filter((x) => filter === 'all' || x.status === filter).sort((a, b) => order[a.status] - order[b.status])
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data, filter, settings.recruitment_open, settings.recruitment_cycle])

  return (
    <div className="px-4 pt-10 pb-24 md:px-6 md:pt-16">
      <div className="mx-auto max-w-7xl">
        <header className="grid gap-6 md:grid-cols-[2fr_1fr] md:items-end">
          <h1 className="display text-[12vw] md:text-[7.5vw] xl:text-[7.5rem]">
            The stuff you
            <br />
            need to <span className="text-volt">fill out.</span>
          </h1>
          <div>
            <p className="text-lg">Registrations, feedback, volunteer sign-ups, surveys. All in one place, so you don't have to dig through the group chat.</p>
            <Squiggle className="mt-4 w-40 text-flare" />
          </div>
        </header>

        <div role="radiogroup" aria-label="Filter forms" className="mt-12 flex flex-wrap gap-2">
          {(['all', 'open', 'upcoming', 'closed'] as const).map((f) => (
            <button
              key={f}
              type="button"
              role="radio"
              aria-checked={filter === f}
              onClick={() => setFilter(f)}
              className={cn('display min-h-11 border-[3px] border-ink px-4 text-sm', filter === f ? 'bg-ink text-acid' : 'bg-paper hover:bg-acid')}
            >
              {f === 'all' ? 'Everything' : STATUS_LABEL[f]}
            </button>
          ))}
        </div>

        <div className="mt-10">
          {loading && <SkeletonGrid count={4} />}
          {error && <ErrorState message={error} onRetry={reload} />}
          {!loading && !error && forms.length === 0 && <EmptyState title="Nothing here right now">No forms match that filter. Check back soon!</EmptyState>}
          {!loading && !error && (
            <ul className="divide-y-[3px] divide-ink border-y-[3px] border-ink">
              {forms.map(({ form: f, status }, i) => {
                const href = f.id === 'recruitment' ? '/join' : f.form_type === 'external' ? safeUrl(f.external_url) : `/forms/${f.slug}`
                const external = f.form_type === 'external'
                const cta = status === 'open' ? (external ? 'Open form' : 'Fill it out') : status === 'upcoming' ? 'Preview' : 'View'
                return (
                  <li key={f.id} className={cn('group grid gap-4 py-6 transition-colors md:grid-cols-[auto_1fr_auto] md:items-center md:gap-8 md:px-4', status === 'open' && 'hover:bg-acid/30')}>
                    <span className="display text-5xl text-ink/20 md:text-6xl" aria-hidden>
                      {String(i + 1).padStart(2, '0')}
                    </span>
                    <div>
                      <div className="mb-2 flex flex-wrap items-center gap-2 text-xs font-bold uppercase">
                        <span className={cn('border-2 border-ink px-2 py-0.5', STATUS_STYLE[status])} style={{ rotate: `${seeded(f.id, -3, 3)}deg` }}>
                          {STATUS_LABEL[status]}
                        </span>
                        <span className="border-2 border-ink bg-paper px-2 py-0.5">{FORM_CATEGORY_LABELS[f.category] ?? f.category}</span>
                        {external && <span className="border-2 border-ink bg-paper px-2 py-0.5">Google Form</span>}
                      </div>
                      <h2 className="display text-3xl md:text-4xl">{f.title}</h2>
                      {f.description && <p className="mt-2 max-w-2xl text-ink/80">{f.description}</p>}
                      {(f.opens_at || (f.closes_at && f.id !== 'recruitment')) && (
                        <p className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm font-medium text-ink/70">
                          <Calendar className="size-4" aria-hidden />
                          {f.opens_at && <span>Opens {formatDateTime(f.opens_at)}</span>}
                          {f.closes_at && f.id !== 'recruitment' && <span>{status === 'closed' ? 'Closed' : 'Closes'} {formatDateTime(f.closes_at)}</span>}
                        </p>
                      )}
                    </div>
                    <div>
                      {href && status !== 'closed' && !(external && status !== 'open') ? (
                        external ? (
                          <a href={href} target="_blank" rel="noreferrer" className={buttonClass(status === 'open' ? 'acid' : 'paper', 'md')}>
                            {cta} <ArrowUpRight className="size-5" aria-hidden />
                          </a>
                        ) : (
                          <Link to={href} className={buttonClass(status === 'open' ? 'acid' : 'paper', 'md')}>
                            {cta}
                          </Link>
                        )
                      ) : (
                        <span className="hand text-2xl text-ink/60">{status === 'upcoming' ? 'hold tight' : 'missed this one'}</span>
                      )}
                    </div>
                  </li>
                )
              })}
            </ul>
          )}
        </div>
      </div>
    </div>
  )
}
