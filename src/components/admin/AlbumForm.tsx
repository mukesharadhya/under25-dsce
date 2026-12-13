import { useState } from 'react'
import { EVENT_CATEGORIES } from '../../config/site'
import type { AlbumInput } from '../../services/gallery'
import { slugify } from '../../lib/utils'
import { Button } from '../ui/Button'
import { Toggle } from './AdminUI'

/** Create / edit event details. */
export function AlbumForm({ initial, onSubmit, submitLabel }: { initial?: Partial<AlbumInput>; onSubmit: (v: AlbumInput) => Promise<void>; submitLabel: string }) {
  const [v, setV] = useState<AlbumInput>({
    title: initial?.title ?? '',
    slug: initial?.slug ?? '',
    description: initial?.description ?? '',
    category: initial?.category ?? EVENT_CATEGORIES[0],
    event_date: initial?.event_date ?? new Date().toISOString().slice(0, 10),
    is_published: initial?.is_published ?? false,
    is_featured: initial?.is_featured ?? false,
  })
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState<string | null>(null)
  const set = <K extends keyof AlbumInput>(k: K, val: AlbumInput[K]) => setV((x) => ({ ...x, [k]: val }))

  return (
    <form
      className="grid gap-4"
      onSubmit={async (e) => {
        e.preventDefault()
        if (!v.title.trim()) return setErr('Title is required.')
        setBusy(true)
        setErr(null)
        try {
          await onSubmit({ ...v, title: v.title.trim(), description: v.description.trim() })
        } catch (e2) {
          setErr(e2 instanceof Error ? e2.message : 'Could not save.')
        } finally {
          setBusy(false)
        }
      }}
    >
      <div>
        <label htmlFor="al-title" className="label">
          Event name
        </label>
        <input id="al-title" className="field" required maxLength={120} value={v.title} onChange={(e) => set('title', e.target.value)} />
      </div>
      <div>
        <label htmlFor="al-slug" className="label">
          URL slug
        </label>
        <input id="al-slug" className="field" maxLength={90} placeholder={slugify(v.title) || 'auto-from-title'} value={v.slug} onChange={(e) => set('slug', e.target.value)} />
        <p className="mt-1 text-xs text-ink/60">/gallery/{slugify(v.slug || v.title) || '…'}</p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="al-date" className="label">
            Event date
          </label>
          <input id="al-date" type="date" className="field" required value={v.event_date} onChange={(e) => set('event_date', e.target.value)} />
        </div>
        <div>
          <label htmlFor="al-cat" className="label">
            Category
          </label>
          <select id="al-cat" className="field" value={v.category} onChange={(e) => set('category', e.target.value)}>
            {EVENT_CATEGORIES.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </div>
      </div>
      <div>
        <label htmlFor="al-desc" className="label">
          Short description
        </label>
        <textarea id="al-desc" rows={3} className="field" maxLength={2000} value={v.description} onChange={(e) => set('description', e.target.value)} />
      </div>
      <div className="flex flex-wrap gap-6">
        <Toggle label="Published" checked={v.is_published} onChange={(c) => set('is_published', c)} />
        <Toggle label="Featured on homepage" checked={v.is_featured} onChange={(c) => set('is_featured', c)} />
      </div>
      {err && (
        <p role="alert" className="border-[3px] border-ink bg-flare p-2 font-bold">
          {err}
        </p>
      )}
      <div>
        <Button type="submit" tone="ink" disabled={busy}>
          {busy ? 'Saving…' : submitLabel}
        </Button>
      </div>
    </form>
  )
}
