import { useCallback, useEffect, useRef, useState } from 'react'
import { Link, useParams } from 'react-router'
import { ArrowLeft, Check, Copy } from 'lucide-react'
import { useAsync } from '../hooks/useAsync'
import { getAlbumBySlug, listImages } from '../services/gallery'
import type { EventImage } from '../types'
import { Img } from '../components/ui/Img'
import { Lightbox } from '../components/gallery/Lightbox'
import { Polaroid } from '../components/gallery/Polaroid'
import { Scrapbook, ViewToggle } from '../components/gallery/Scrapbook'
import { Button, ButtonLink } from '../components/ui/Button'
import { EmptyState, ErrorState, SkeletonGrid, Spinner } from '../components/ui/States'
import { errorMessage, formatDate, seeded } from '../lib/utils'
import { IS_DEMO } from '../lib/supabase'

const PAGE = 30 // photos per page: big albums load progressively

export default function Album() {
  const { slug = '' } = useParams()
  const album = useAsync(() => getAlbumBySlug(slug), [slug])
  const [images, setImages] = useState<EventImage[]>([])
  const [total, setTotal] = useState(0)
  const [loadingMore, setLoadingMore] = useState(false)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [lightbox, setLightbox] = useState<number | null>(null)
  const [view, setView] = useState<'grid' | 'scrapbook'>('grid')
  const [copied, setCopied] = useState(false)
  const sentinel = useRef<HTMLDivElement>(null)
  const a = album.data

  const loadMore = useCallback(async () => {
    if (!a || loadingMore) return
    setLoadingMore(true)
    setLoadError(null)
    try {
      const res = await listImages(a.id, images.length, PAGE)
      setImages((prev) => [...prev, ...res.images.filter((n) => !prev.some((p) => p.id === n.id))])
      setTotal(res.total)
    } catch (e) {
      setLoadError(errorMessage(e))
    } finally {
      setLoadingMore(false)
    }
  }, [a, images.length, loadingMore])

  // First page when the album loads
  useEffect(() => {
    setImages([])
    setTotal(0)
    if (a) {
      void listImages(a.id, 0, PAGE)
        .then((res) => {
          setImages(res.images)
          setTotal(res.total)
        })
        .catch((e) => setLoadError(errorMessage(e)))
    }
  }, [a])

  // Infinite scroll: load the next page when the sentinel scrolls into view
  useEffect(() => {
    const el = sentinel.current
    if (!el || images.length >= total) return
    const io = new IntersectionObserver((entries) => entries[0].isIntersecting && void loadMore(), { rootMargin: '600px' })
    io.observe(el)
    return () => io.disconnect()
  }, [loadMore, images.length, total])

  useEffect(() => {
    if (a) document.title = `${a.title} · Under25 DSCE Gallery`
    return () => {
      document.title = 'Under25 DSCE — College is more than a classroom'
    }
  }, [a])

  const share = async () => {
    const url = window.location.href
    try {
      await navigator.clipboard.writeText(url)
    } catch {
      window.prompt('Copy this link:', url)
    }
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  if (album.loading) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-16">
        <SkeletonGrid count={6} />
      </div>
    )
  }
  if (album.error) {
    return (
      <div className="px-4 py-24">
        <ErrorState message={album.error} onRetry={album.reload} />
      </div>
    )
  }
  if (!a) {
    return (
      <div className="px-4 py-24">
        <EmptyState title="Album not found" action={<ButtonLink to="/gallery">Back to the gallery</ButtonLink>}>
          This album doesn't exist or isn't published (yet).
        </EmptyState>
      </div>
    )
  }

  return (
    <div className="px-4 pt-8 pb-24 md:px-6 md:pt-12">
      <div className="mx-auto max-w-7xl">
        <Link to="/gallery" className="inline-flex items-center gap-2 font-bold hover:text-volt">
          <ArrowLeft className="size-5" aria-hidden /> All albums
        </Link>

        <header className="mt-6 grid gap-8 border-b-[3px] border-ink pb-10 md:grid-cols-[1.5fr_1fr] md:items-end">
          <div>
            <p className="display text-sm">
              <span className="bg-volt px-2 py-1 text-paper">{a.category}</span> <time dateTime={a.event_date}>{formatDate(a.event_date, { day: 'numeric', month: 'long', year: 'numeric' })}</time>
            </p>
            <h1 className="display mt-4 text-[11vw] md:text-7xl lg:text-8xl">{a.title}</h1>
            {a.description && <p className="mt-4 max-w-2xl text-lg">{a.description}</p>}
            {IS_DEMO && <p className="mt-2 text-sm font-bold text-flare">Demo album: fictional placeholder content.</p>}
          </div>
          <div className="flex flex-wrap items-center gap-3 md:justify-end">
            <Button tone="paper" size="sm" onClick={share} aria-live="polite">
              {copied ? <Check className="size-4" aria-hidden /> : <Copy className="size-4" aria-hidden />}
              {copied ? 'Link copied!' : 'Copy album link'}
            </Button>
            <ViewToggle view={view} onChange={setView} />
          </div>
        </header>

        <p className="hand mt-6 text-2xl text-volt">
          {total} photos · click any to go full screen
        </p>

        <div className="mt-8">
          {images.length === 0 && !loadError && total === 0 && <EmptyState title="No photos yet">This album is waiting for its first upload.</EmptyState>}
          {view === 'grid' ? (
            // Masonry via CSS columns: natural aspect ratios, no layout JS.
            <ul className="columns-2 gap-3 md:columns-3 md:gap-5 xl:columns-4">
              {images.map((img, i) => (
                <li key={img.id} className="mb-3 break-inside-avoid md:mb-5">
                  <button
                    type="button"
                    onClick={() => setLightbox(i)}
                    className="group relative block w-full overflow-hidden border-[3px] border-ink bg-paper-dark text-left transition-transform hover:z-10 hover:-rotate-1 hover:scale-[1.02]"
                    aria-label={`Open photo ${i + 1}${img.caption ? `: ${img.caption}` : ''}`}
                  >
                    <Img path={img.storage_path} alt={img.alt_text || img.caption || `Photo ${i + 1} from ${a.title}`} variant="thumb" className="block h-auto w-full" />
                    {img.caption && (
                      <span className="hand absolute inset-x-0 bottom-0 translate-y-full bg-acid px-3 py-1 text-xl text-ink transition-transform group-hover:translate-y-0 group-focus-visible:translate-y-0">
                        {img.caption}
                      </span>
                    )}
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <Scrapbook
              items={images.map((img, i) => ({
                id: img.id,
                label: `Open photo ${i + 1}`,
                onOpen: () => setLightbox(i),
                render: <Polaroid path={img.storage_path} alt={img.alt_text || ''} caption={img.caption} aspect="aspect-square" tape={seeded(img.id) > 2} />,
              }))}
            />
          )}

          <div ref={sentinel} className="mt-10 flex justify-center">
            {loadingMore && <Spinner label="Loading more photos" />}
            {!loadingMore && images.length < total && (
              <Button tone="acid" onClick={() => void loadMore()}>
                Load more ({total - images.length} left)
              </Button>
            )}
          </div>
          {loadError && <ErrorState message={loadError} onRetry={() => void loadMore()} />}
        </div>
      </div>

      <Lightbox images={images} index={lightbox} onIndexChange={setLightbox} albumTitle={a.title} />
    </div>
  )
}
