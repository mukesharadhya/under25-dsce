import { useRef, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { ArrowDown, ArrowLeft, ArrowUp, ExternalLink, GripVertical, Star, Trash } from 'lucide-react'
import { useAsync } from '../../hooks/useAsync'
import { useToast } from '../../hooks/contexts'
import { deleteAlbum, deleteImage, getAlbumById, listImages, reorderImages, updateAlbum, updateImage, uploadImage } from '../../services/gallery'
import type { EventImage } from '../../types'
import { AdminHeader, Badge, Panel } from '../../components/admin/AdminUI'
import { AlbumForm } from '../../components/admin/AlbumForm'
import { Uploader } from '../../components/admin/Uploader'
import { Button } from '../../components/ui/Button'
import { ConfirmDialog } from '../../components/ui/Modal'
import { Img } from '../../components/ui/Img'
import { EmptyState, ErrorState, SkeletonGrid } from '../../components/ui/States'
import { cn, errorMessage } from '../../lib/utils'

export default function AlbumEditor() {
  const { id = '' } = useParams()
  const toast = useToast()
  const navigate = useNavigate()
  const album = useAsync(() => getAlbumById(id), [id])
  const imgs = useAsync(async () => (await listImages(id)).images, [id])
  const [confirmAlbum, setConfirmAlbum] = useState(false)
  const [toDelete, setToDelete] = useState<EventImage | null>(null)
  const [dragId, setDragId] = useState<string | null>(null)
  const orderBase = useRef(0)

  const a = album.data
  const images = imgs.data ?? []

  if (album.loading) return <SkeletonGrid count={4} />
  if (album.error) return <ErrorState message={album.error} onRetry={album.reload} />
  if (!a) return <EmptyState title="Album not found" action={<Link to="/admin/gallery">Back</Link>} />

  const persistOrder = async (list: EventImage[]) => {
    imgs.setData(list.map((im, i) => ({ ...im, display_order: i })))
    try {
      await reorderImages(list.map((im) => im.id))
    } catch (e) {
      toast(errorMessage(e), 'error')
      void imgs.reload()
    }
  }
  const move = (from: number, to: number) => {
    if (to < 0 || to >= images.length) return
    const list = [...images]
    const [it] = list.splice(from, 1)
    list.splice(to, 0, it)
    void persistOrder(list)
  }

  const setCover = async (img: EventImage) => {
    try {
      await updateAlbum(a.id, { cover_image: img.storage_path })
      album.setData({ ...a, cover_image: img.storage_path })
      toast('Cover updated.', 'success')
    } catch (e) {
      toast(errorMessage(e), 'error')
    }
  }

  const saveText = async (img: EventImage, patch: Partial<Pick<EventImage, 'caption' | 'alt_text'>>) => {
    const clean = Object.fromEntries(Object.entries(patch).map(([k, v]) => [k, v?.trim() || null]))
    if (Object.entries(clean).every(([k, v]) => (img as Record<string, unknown>)[k] === v)) return
    try {
      await updateImage(img.id, clean)
      imgs.setData((l) => l?.map((x) => (x.id === img.id ? { ...x, ...clean } : x)))
      toast('Saved.', 'success')
    } catch (e) {
      toast(errorMessage(e), 'error')
    }
  }

  return (
    <>
      <Link to="/admin/gallery" className="mb-4 inline-flex items-center gap-2 font-bold hover:text-volt">
        <ArrowLeft className="size-5" aria-hidden /> All albums
      </Link>
      <AdminHeader
        title={a.title}
        sub={
          <>
            {a.is_published ? <Badge tone="acid">Published</Badge> : <Badge>Draft</Badge>} {a.is_featured && <Badge tone="pop">Featured</Badge>} · {images.length} photos
          </>
        }
        actions={
          a.is_published && (
            <a href={`/gallery/${a.slug}`} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 border-[3px] border-ink bg-paper px-4 py-2 font-bold hover:bg-acid">
              View live <ExternalLink className="size-4" aria-hidden />
            </a>
          )
        }
      />

      <div className="grid gap-6 lg:grid-cols-[1fr_1.4fr]">
        <Panel title="Event details">
          <AlbumForm
            key={a.id + a.slug}
            initial={a}
            submitLabel="Save details"
            onSubmit={async (v) => {
              await updateAlbum(a.id, v)
              album.setData({ ...a, ...v, slug: v.slug || a.slug })
              void album.reload()
              toast('Album saved.', 'success')
            }}
          />
          <div className="mt-8 border-t-2 border-ink/10 pt-4">
            <Button tone="flare" size="sm" onClick={() => setConfirmAlbum(true)}>
              <Trash className="size-4" aria-hidden /> Delete album
            </Button>
          </div>
        </Panel>

        <Panel title="Add photos">
          <Uploader
            onUpload={async (file, onProgress) => {
              const order = (images.at(-1)?.display_order ?? -1) + 1 + orderBase.current++
              await uploadImage(a.id, file, order, onProgress)
            }}
            onAllDone={async () => {
              orderBase.current = 0
              await imgs.reload()
              // First upload becomes the cover automatically
              if (!a.cover_image) {
                const first = (await listImages(a.id, 0, 1)).images[0]
                if (first) await setCover(first)
              }
            }}
          />
        </Panel>
      </div>

      <Panel title="Photos" className="mt-6">
        <p className="mb-4 text-sm text-ink/65">Drag to reorder (or use the arrows). Captions are shown publicly; alt text describes the photo for screen-reader users.</p>
        {imgs.loading ? (
          <SkeletonGrid count={4} />
        ) : images.length === 0 ? (
          <p className="text-ink/60">No photos yet. Drop some in above.</p>
        ) : (
          <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {images.map((img, i) => {
              const isCover = a.cover_image === img.storage_path
              return (
                <li
                  key={img.id}
                  draggable
                  onDragStart={() => setDragId(img.id)}
                  onDragEnd={() => setDragId(null)}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={() => {
                    const from = images.findIndex((x) => x.id === dragId)
                    if (from !== -1 && from !== i) move(from, i)
                    setDragId(null)
                  }}
                  className={cn('border-[3px] border-ink bg-paper', dragId === img.id && 'opacity-40', isCover && 'ring-4 ring-acid')}
                >
                  <div className="relative">
                    <Img path={img.storage_path} alt={img.alt_text || ''} variant="thumb" className="aspect-[4/3] w-full object-cover" />
                    <span className="absolute top-2 left-2 flex items-center gap-1 bg-ink px-2 py-1 text-xs font-bold text-paper">
                      <GripVertical className="size-3" aria-hidden /> #{i + 1}
                    </span>
                    {isCover && <span className="absolute top-2 right-2 bg-acid px-2 py-1 text-xs font-bold">Cover</span>}
                  </div>
                  <div className="space-y-2 p-3">
                    <label className="block text-xs font-bold uppercase">
                      Caption
                      <input className="field mt-1 !py-2 text-sm" defaultValue={img.caption ?? ''} maxLength={300} onBlur={(e) => saveText(img, { caption: e.target.value })} />
                    </label>
                    <label className="block text-xs font-bold uppercase">
                      Alt text
                      <input className="field mt-1 !py-2 text-sm" defaultValue={img.alt_text ?? ''} maxLength={300} onBlur={(e) => saveText(img, { alt_text: e.target.value })} />
                    </label>
                    <div className="flex flex-wrap gap-2 pt-1">
                      <IconBtn label="Move earlier" onClick={() => move(i, i - 1)} disabled={i === 0}>
                        <ArrowUp className="size-4" />
                      </IconBtn>
                      <IconBtn label="Move later" onClick={() => move(i, i + 1)} disabled={i === images.length - 1}>
                        <ArrowDown className="size-4" />
                      </IconBtn>
                      <IconBtn label="Set as cover" onClick={() => setCover(img)} disabled={isCover}>
                        <Star className="size-4" />
                      </IconBtn>
                      <IconBtn label="Delete photo" onClick={() => setToDelete(img)} danger>
                        <Trash className="size-4" />
                      </IconBtn>
                    </div>
                  </div>
                </li>
              )
            })}
          </ul>
        )}
      </Panel>

      <ConfirmDialog
        open={!!toDelete}
        title="Delete this photo?"
        body="It'll be removed from the album and from storage."
        onClose={() => setToDelete(null)}
        onConfirm={async () => {
          if (!toDelete) return
          try {
            await deleteImage(toDelete, a)
            imgs.setData((l) => l?.filter((x) => x.id !== toDelete.id))
            if (a.cover_image === toDelete.storage_path) album.setData({ ...a, cover_image: null })
            toast('Photo deleted.', 'success')
          } catch (e) {
            toast(errorMessage(e), 'error')
          }
        }}
      />
      <ConfirmDialog
        open={confirmAlbum}
        title="Delete this whole album?"
        body={`"${a.title}" and all ${images.length} photos will be permanently deleted.`}
        confirmWord="DELETE"
        onClose={() => setConfirmAlbum(false)}
        onConfirm={async () => {
          try {
            await deleteAlbum(a.id)
            toast('Album deleted.', 'success')
            navigate('/admin/gallery')
          } catch (e) {
            toast(errorMessage(e), 'error')
          }
        }}
      />
    </>
  )
}

function IconBtn({ label, onClick, disabled, danger, children }: { label: string; onClick: () => void; disabled?: boolean; danger?: boolean; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      title={label}
      aria-label={label}
      className={cn('grid size-9 place-items-center border-2 border-ink bg-white disabled:opacity-30', danger ? 'hover:bg-flare' : 'hover:bg-acid')}
    >
      {children}
    </button>
  )
}
