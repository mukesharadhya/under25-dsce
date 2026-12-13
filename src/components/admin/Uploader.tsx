import { useEffect, useRef, useState } from 'react'
import { ImagePlus, X } from 'lucide-react'
import { UPLOAD_RULES } from '../../config/site'
import { validateImageFile } from '../../lib/images'
import { cn, errorMessage } from '../../lib/utils'
import { Button } from '../ui/Button'

type Item = { id: string; file: File; preview: string; progress: number; status: 'ready' | 'uploading' | 'done' | 'error'; error?: string }

/**
 * Multi-file uploader: drag & drop or browse, previews before upload,
 * per-file validation and progress. Uploads run 3 at a time.
 */
export function Uploader({ onUpload, onAllDone }: { onUpload: (file: File, onProgress: (p: number) => void) => Promise<void>; onAllDone: () => void }) {
  const [items, setItems] = useState<Item[]>([])
  const [rejected, setRejected] = useState<string[]>([])
  const [drag, setDrag] = useState(false)
  const [running, setRunning] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)

  // Free preview object URLs when the uploader unmounts
  const itemsRef = useRef(items)
  useEffect(() => {
    itemsRef.current = items
  }, [items])
  useEffect(() => () => itemsRef.current.forEach((i) => URL.revokeObjectURL(i.preview)), [])

  const add = (files: FileList | File[]) => {
    const bad: string[] = []
    const good: Item[] = []
    Array.from(files).forEach((file) => {
      const v = validateImageFile(file)
      if (!v.ok) bad.push(v.reason)
      else good.push({ id: crypto.randomUUID(), file, preview: URL.createObjectURL(file), progress: 0, status: 'ready' })
    })
    setRejected(bad)
    setItems((x) => [...x, ...good])
  }

  const update = (id: string, patch: Partial<Item>) => setItems((x) => x.map((i) => (i.id === id ? { ...i, ...patch } : i)))

  const start = async () => {
    setRunning(true)
    const queue = items.filter((i) => i.status === 'ready' || i.status === 'error')
    const worker = async () => {
      while (queue.length) {
        const it = queue.shift()!
        update(it.id, { status: 'uploading', progress: 0, error: undefined })
        try {
          await onUpload(it.file, (p) => update(it.id, { progress: p }))
          update(it.id, { status: 'done', progress: 1 })
        } catch (e) {
          update(it.id, { status: 'error', error: errorMessage(e) })
        }
      }
    }
    await Promise.all([worker(), worker(), worker()])
    setRunning(false)
    onAllDone()
    // Clear finished items after a moment
    setTimeout(() => setItems((x) => x.filter((i) => i.status !== 'done')), 1500)
  }

  const pending = items.filter((i) => i.status === 'ready' || i.status === 'error').length

  return (
    <div>
      <div
        onDragOver={(e) => {
          e.preventDefault()
          setDrag(true)
        }}
        onDragLeave={() => setDrag(false)}
        onDrop={(e) => {
          e.preventDefault()
          setDrag(false)
          add(e.dataTransfer.files)
        }}
        className={cn('grid place-items-center border-[3px] border-dashed border-ink p-8 text-center transition-colors', drag ? 'bg-acid' : 'bg-white')}
      >
        <ImagePlus className="size-10" aria-hidden />
        <p className="display mt-3 text-xl">Drop photos here</p>
        <p className="mt-1 text-sm text-ink/65">
          JPG, PNG or WebP · up to {UPLOAD_RULES.maxBytes / 1024 / 1024} MB each · resized, compressed and location data stripped automatically
        </p>
        <Button tone="paper" size="sm" className="mt-4" onClick={() => inputRef.current?.click()}>
          or browse files
        </Button>
        <input
          ref={inputRef}
          type="file"
          multiple
          accept={UPLOAD_RULES.acceptExt}
          className="sr-only"
          aria-label="Choose photos to upload"
          onChange={(e) => {
            if (e.target.files) add(e.target.files)
            e.target.value = ''
          }}
        />
      </div>

      {rejected.length > 0 && (
        <ul role="alert" className="mt-3 space-y-1 border-[3px] border-ink bg-flare p-3 text-sm font-bold">
          {rejected.map((r, i) => (
            <li key={i}>{r}</li>
          ))}
        </ul>
      )}

      {items.length > 0 && (
        <>
          <ul className="mt-4 grid grid-cols-3 gap-3 sm:grid-cols-4 md:grid-cols-6">
            {items.map((it) => (
              <li key={it.id} className="relative border-2 border-ink bg-white">
                <img src={it.preview} alt={`Preview of ${it.file.name}`} className="aspect-square w-full object-cover" />
                <div className="h-2 bg-ink/10" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(it.progress * 100)} aria-label={`Upload progress for ${it.file.name}`}>
                  <div className={cn('h-full transition-all', it.status === 'error' ? 'bg-flare' : 'bg-volt')} style={{ width: `${it.progress * 100}%` }} />
                </div>
                <p className="truncate px-1 text-[11px]">{it.status === 'error' ? it.error : it.status === 'done' ? 'Uploaded ✓' : it.file.name}</p>
                {!running && it.status !== 'done' && (
                  <button
                    type="button"
                    onClick={() => {
                      URL.revokeObjectURL(it.preview)
                      setItems((x) => x.filter((i) => i.id !== it.id))
                    }}
                    className="absolute top-1 right-1 grid size-7 place-items-center border-2 border-ink bg-paper"
                    aria-label={`Remove ${it.file.name}`}
                  >
                    <X className="size-4" />
                  </button>
                )}
              </li>
            ))}
          </ul>
          <Button tone="acid" className="mt-4" onClick={start} disabled={running || pending === 0}>
            {running ? 'Uploading…' : `Upload ${pending} photo${pending === 1 ? '' : 's'}`}
          </Button>
        </>
      )}
    </div>
  )
}
