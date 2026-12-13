import { useMemo, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router'
import { Search } from 'lucide-react'
import { useAsync } from '../hooks/useAsync'
import { listAlbums } from '../services/gallery'
import { Polaroid } from '../components/gallery/Polaroid'
import { Scrapbook, ViewToggle } from '../components/gallery/Scrapbook'
import { EmptyState, ErrorState, SkeletonGrid } from '../components/ui/States'
import { Button } from '../components/ui/Button'
import { Sticker } from '../components/ui/Sticker'
import { CurlyArrow } from '../components/ui/Doodles'
import { formatDate, seeded } from '../lib/utils'

const ASPECTS = ['aspect-[4/5]', 'aspect-square', 'aspect-[4/3]', 'aspect-[3/4]']

export default function Gallery() {
  const { data, loading, error, reload } = useAsync(() => listAlbums(), [])
  const [params, setParams] = useSearchParams()
  const navigate = useNavigate()
  const urlQ = params.get('q') ?? ''
  // Local state keeps typing snappy; the URL is updated in the background so searches stay shareable.
  const [q, setQ] = useState(urlQ)
  const cat = params.get('category') ?? ''
  const year = params.get('year') ?? ''
  const sort = params.get('sort') === 'oldest' ? 'oldest' : 'newest'
  const view = params.get('view') === 'scrapbook' ? 'scrapbook' : 'grid'

  // Filters live in the URL, so a filtered view can be shared/bookmarked.
  const setParam = (k: string, v: string) => {
    const next = new URLSearchParams(params)
    if (v) next.set(k, v)
    else next.delete(k)
    setParams(next, { replace: true })
  }

  const categories = useMemo(() => Array.from(new Set((data ?? []).map((a) => a.category))).sort(), [data])
  const years = useMemo(() => Array.from(new Set((data ?? []).map((a) => a.event_date.slice(0, 4)))).sort().reverse(), [data])

  const albums = useMemo(() => {
    const term = q.trim().toLowerCase()
    const list = (data ?? []).filter(
      (a) => (!term || a.title.toLowerCase().includes(term) || a.description.toLowerCase().includes(term)) && (!cat || a.category === cat) && (!year || a.event_date.startsWith(year)),
    )
    return list.sort((a, b) => (sort === 'newest' ? b.event_date.localeCompare(a.event_date) : a.event_date.localeCompare(b.event_date)))
  }, [data, q, cat, year, sort])

  const hasFilters = q || cat || year

  return (
    <div className="px-4 pt-10 pb-24 md:px-6 md:pt-16">
      <div className="mx-auto max-w-7xl">
        <header className="relative">
          <h1 className="display text-[12.5vw] md:text-[8vw] xl:text-[8rem]">
            Proof that we
            <br />
            actually <span className="inline-block -rotate-2 bg-acid px-3">touch grass.</span>
          </h1>
          <p className="mt-6 max-w-xl text-xl">The moments, memories and madness that make us Under25 DSCE.</p>
          <div className="absolute top-0 right-0 hidden lg:block">
            <Sticker text="NO FILTER (MOSTLY)" tone="pop" rotate={10} shape="circle" />
          </div>
          <CurlyArrow className="absolute right-[18%] -bottom-10 hidden w-24 rotate-45 text-volt lg:block" />
        </header>

        {/* Toolbar */}
        <div className="sticky top-[78px] z-30 mt-12 border-[3px] border-ink bg-paper p-3 shadow-[4px_4px_0_0_var(--color-ink)] md:top-[100px] md:p-4">
          <div className="grid gap-3 md:grid-cols-[2fr_1fr_1fr_1fr_auto] md:items-end">
            <div>
              <label htmlFor="g-search" className="label">
                Search events
              </label>
              <div className="relative">
                <Search className="pointer-events-none absolute top-1/2 left-3 size-5 -translate-y-1/2" aria-hidden />
                <input id="g-search" type="search" className="field pl-10" placeholder="open mic, workshop…" value={q} onChange={(e) => { setQ(e.target.value); setParam('q', e.target.value) }} />
              </div>
            </div>
            <div>
              <label htmlFor="g-cat" className="label">
                Category
              </label>
              <select id="g-cat" className="field" value={cat} onChange={(e) => setParam('category', e.target.value)}>
                <option value="">All</option>
                {categories.map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="g-year" className="label">
                Year
              </label>
              <select id="g-year" className="field" value={year} onChange={(e) => setParam('year', e.target.value)}>
                <option value="">All</option>
                {years.map((y) => (
                  <option key={y}>{y}</option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="g-sort" className="label">
                Sort
              </label>
              <select id="g-sort" className="field" value={sort} onChange={(e) => setParam('sort', e.target.value === 'newest' ? '' : e.target.value)}>
                <option value="newest">Newest first</option>
                <option value="oldest">Oldest first</option>
              </select>
            </div>
            <ViewToggle view={view} onChange={(v) => setParam('view', v === 'grid' ? '' : v)} />
          </div>
        </div>

        <div className="mt-12" aria-live="polite">
          {loading && <SkeletonGrid count={6} />}
          {error && <ErrorState message={error} onRetry={reload} />}
          {!loading && !error && (
            <>
              <p className="mb-6 font-bold">
                {albums.length} {albums.length === 1 ? 'album' : 'albums'}
                {hasFilters && (
                  <Button size="sm" tone="paper" className="ml-4" onClick={() => {
                    setQ('')
                    setParams({}, { replace: true })
                  }}>
                    Clear filters
                  </Button>
                )}
              </p>
              {albums.length === 0 ? (
                <EmptyState title={data?.length ? 'Nothing matches that' : 'No albums yet'}>
                  {data?.length ? 'Try a different search or clear the filters.' : 'The first event album will appear here soon.'}
                </EmptyState>
              ) : view === 'grid' ? (
                <ul className="columns-1 gap-8 sm:columns-2 lg:columns-3">
                  {albums.map((a, i) => (
                    <li key={a.id} className="mb-10 break-inside-avoid">
                      <Link to={`/gallery/${a.slug}`} className="group block" aria-label={`${a.title}, ${formatDate(a.event_date)}, ${a.image_count} photos`}>
                        <div className="transition-transform duration-300 group-hover:-translate-y-2 group-hover:rotate-0" style={{ rotate: `${seeded(a.id, -3, 3)}deg` }}>
                          <Polaroid
                            path={a.cover_image}
                            alt=""
                            aspect={ASPECTS[i % ASPECTS.length]}
                            tape={i % 3 === 0}
                            caption={
                              <span className="flex items-baseline justify-between gap-2">
                                <span>{a.title}</span>
                                <span className="shrink-0 text-base text-ink/60">{a.image_count} pics</span>
                              </span>
                            }
                            imgClassName="transition-transform duration-500 group-hover:scale-105"
                          />
                        </div>
                        <p className="display mt-3 text-xs">
                          <span className="bg-ink px-2 py-1 text-paper">{a.category}</span> <span className="ml-1">{formatDate(a.event_date)}</span>
                        </p>
                      </Link>
                    </li>
                  ))}
                </ul>
              ) : (
                <Scrapbook
                  items={albums.map((a) => ({
                    id: a.id,
                    label: `Open album ${a.title}`,
                    onOpen: () => navigate(`/gallery/${a.slug}`),
                    render: <Polaroid path={a.cover_image} alt="" caption={a.title} tape />,
                  }))}
                />
              )}
            </>
          )}
        </div>
      </div>
    </div>
  )
}
