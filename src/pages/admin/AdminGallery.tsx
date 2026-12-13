import { useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { Plus, Trash } from 'lucide-react'
import { useAsync } from '../../hooks/useAsync'
import { useToast } from '../../hooks/contexts'
import { createAlbum, deleteAlbum, listAlbums, updateAlbum } from '../../services/gallery'
import type { EventAlbum } from '../../types'
import { AdminHeader, AdminTable, Badge, Toggle } from '../../components/admin/AdminUI'
import { AlbumForm } from '../../components/admin/AlbumForm'
import { Button } from '../../components/ui/Button'
import { ConfirmDialog, Modal } from '../../components/ui/Modal'
import { Img } from '../../components/ui/Img'
import { ErrorState, SkeletonGrid } from '../../components/ui/States'
import { errorMessage, formatDate } from '../../lib/utils'

export default function AdminGallery() {
  const { data, loading, error, reload, setData } = useAsync(() => listAlbums({ includeUnpublished: true }), [])
  const [creating, setCreating] = useState(false)
  const [toDelete, setToDelete] = useState<EventAlbum | null>(null)
  const toast = useToast()
  const navigate = useNavigate()

  const quick = async (a: EventAlbum, patch: Partial<EventAlbum>) => {
    setData((l) => l?.map((x) => (x.id === a.id ? { ...x, ...patch } : x)))
    try {
      await updateAlbum(a.id, patch)
    } catch (e) {
      toast(errorMessage(e), 'error')
      void reload()
    }
  }

  if (loading) return <SkeletonGrid count={4} />
  if (error) return <ErrorState message={error} onRetry={reload} />

  return (
    <>
      <AdminHeader
        title="Gallery"
        sub="Create event albums, upload photos, and decide what's public. Only publish photos you have permission to share."
        actions={
          <Button tone="acid" onClick={() => setCreating(true)}>
            <Plus className="size-5" aria-hidden /> New album
          </Button>
        }
      />
      <AdminTable
        caption="Event albums"
        rows={data ?? []}
        empty="No albums yet. Create the first one!"
        columns={[
          {
            key: 'cover',
            header: 'Cover',
            render: (a) => (
              <div className="size-16 overflow-hidden border-2 border-ink">
                <Img path={a.cover_image} alt="" variant="thumb" className="size-full object-cover" />
              </div>
            ),
          },
          {
            key: 'title',
            header: 'Album',
            render: (a) => (
              <Link to={`/admin/gallery/${a.id}`} className="font-bold underline-offset-4 hover:underline">
                {a.title}
                <span className="block font-normal text-ink/60">
                  {a.category} · {formatDate(a.event_date)} · {a.image_count} photos
                </span>
              </Link>
            ),
          },
          { key: 'pub', header: 'Published', render: (a) => <Toggle label={a.is_published ? 'Live' : 'Draft'} checked={a.is_published} onChange={(v) => quick(a, { is_published: v })} /> },
          { key: 'feat', header: 'Featured', render: (a) => <Toggle label={a.is_featured ? 'Yes' : 'No'} checked={a.is_featured} onChange={(v) => quick(a, { is_featured: v })} /> },
          {
            key: 'actions',
            header: '',
            render: (a) => (
              <div className="flex gap-2">
                <Link to={`/admin/gallery/${a.id}`} className="border-2 border-ink bg-paper px-3 py-1.5 text-sm font-bold hover:bg-acid">
                  Manage
                </Link>
                <button type="button" onClick={() => setToDelete(a)} className="border-2 border-ink bg-paper px-2 py-1.5 hover:bg-flare" aria-label={`Delete album ${a.title}`}>
                  <Trash className="size-4" />
                </button>
              </div>
            ),
          },
        ]}
      />
      <p className="mt-3 text-sm text-ink/60">{data?.some((a) => !a.is_published) && <Badge>draft</Badge>} Draft albums are invisible to visitors.</p>

      <Modal open={creating} onClose={() => setCreating(false)} title="New event album">
        <AlbumForm
          submitLabel="Create & add photos"
          onSubmit={async (v) => {
            const album = await createAlbum(v)
            setCreating(false)
            toast('Album created. Now add some photos!', 'success')
            navigate(`/admin/gallery/${album.id}`)
          }}
        />
      </Modal>

      <ConfirmDialog
        open={!!toDelete}
        title="Delete this whole album?"
        body={
          <>
            <strong>{toDelete?.title}</strong> and all {toDelete?.image_count} photos will be permanently deleted from the website and storage.
          </>
        }
        confirmWord="DELETE"
        onClose={() => setToDelete(null)}
        onConfirm={async () => {
          if (!toDelete) return
          try {
            await deleteAlbum(toDelete.id)
            setData((l) => l?.filter((a) => a.id !== toDelete.id))
            toast('Album deleted.', 'success')
          } catch (e) {
            toast(errorMessage(e), 'error')
          }
        }}
      />
    </>
  )
}
