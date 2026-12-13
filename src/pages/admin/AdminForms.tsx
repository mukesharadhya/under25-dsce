import { useState } from 'react'
import { Link } from 'react-router'
import { Plus, Trash } from 'lucide-react'
import { useAsync } from '../../hooks/useAsync'
import { useToast } from '../../hooks/contexts'
import { closeFormNow, deleteForm, listAllForms, setFormPublished } from '../../services/forms'
import type { HubForm } from '../../types'
import { FORM_CATEGORY_LABELS } from '../../config/site'
import { AdminHeader, AdminTable, Badge, Toggle } from '../../components/admin/AdminUI'
import { ButtonLink } from '../../components/ui/Button'
import { ConfirmDialog } from '../../components/ui/Modal'
import { ErrorState, SkeletonGrid } from '../../components/ui/States'
import { errorMessage, formatDateTime, getFormStatus } from '../../lib/utils'

const STATUS_TONE = { open: 'acid', upcoming: 'pop', closed: 'ink', draft: 'paper' } as const

export default function AdminForms() {
  const { data, loading, error, reload, setData } = useAsync(listAllForms, [])
  const [toDelete, setToDelete] = useState<HubForm | null>(null)
  const [toClose, setToClose] = useState<HubForm | null>(null)
  const toast = useToast()

  if (loading) return <SkeletonGrid count={4} />
  if (error) return <ErrorState message={error} onRetry={reload} />

  return (
    <>
      <AdminHeader
        title="Forms hub"
        sub="Event registrations, feedback, volunteer sign-ups, surveys. Built here, or linked from Google Forms. The recruitment form lives at /join and is controlled in Site content."
        actions={
          <ButtonLink to="/admin/forms/new" tone="acid">
            <Plus className="size-5" aria-hidden /> New form
          </ButtonLink>
        }
      />
      <AdminTable
        caption="Forms"
        rows={data ?? []}
        empty="No forms yet."
        columns={[
          {
            key: 'title',
            header: 'Form',
            render: (f) => (
              <Link to={`/admin/forms/${f.id}`} className="font-bold underline-offset-4 hover:underline">
                {f.title}
                <span className="block font-normal text-ink/60">
                  {FORM_CATEGORY_LABELS[f.category]} · {f.form_type === 'external' ? 'Google Form link' : `${f.fields.length} questions`}
                </span>
              </Link>
            ),
          },
          {
            key: 'status',
            header: 'Status',
            render: (f) => {
              const s = getFormStatus(f)
              return (
                <div>
                  <Badge tone={STATUS_TONE[s]}>{s}</Badge>
                  {f.closes_at && <span className="mt-1 block text-xs text-ink/60">closes {formatDateTime(f.closes_at)}</span>}
                </div>
              )
            },
          },
          {
            key: 'pub',
            header: 'Published',
            render: (f) => (
              <Toggle
                label=""
                checked={f.is_published}
                onChange={async (v) => {
                  setData((l) => l?.map((x) => (x.id === f.id ? { ...x, is_published: v } : x)))
                  try {
                    await setFormPublished(f.id, v)
                  } catch (e) {
                    toast(errorMessage(e), 'error')
                    void reload()
                  }
                }}
              />
            ),
          },
          {
            key: 'resp',
            header: 'Responses',
            render: (f) =>
              f.form_type === 'internal' ? (
                <Link to={`/admin/forms/${f.id}/responses`} className="font-bold underline">
                  {f.response_count ?? 0} →
                </Link>
              ) : (
                <span className="text-ink/50">on Google</span>
              ),
          },
          {
            key: 'actions',
            header: '',
            render: (f) => (
              <div className="flex flex-wrap gap-2">
                <Link to={`/admin/forms/${f.id}`} className="border-2 border-ink bg-paper px-3 py-1.5 text-sm font-bold hover:bg-acid">
                  Edit
                </Link>
                {getFormStatus(f) === 'open' && (
                  <button type="button" onClick={() => setToClose(f)} className="border-2 border-ink bg-paper px-3 py-1.5 text-sm font-bold hover:bg-pop">
                    Close now
                  </button>
                )}
                <button type="button" onClick={() => setToDelete(f)} className="border-2 border-ink bg-paper px-2 py-1.5 hover:bg-flare" aria-label={`Delete form ${f.title}`}>
                  <Trash className="size-4" />
                </button>
              </div>
            ),
          },
        ]}
      />

      <ConfirmDialog
        open={!!toClose}
        title="Close this form now?"
        body="Its closing date will be set to right now. You can reopen it by editing the closing date."
        confirmLabel="Close form"
        onClose={() => setToClose(null)}
        onConfirm={async () => {
          if (!toClose) return
          try {
            await closeFormNow(toClose.id)
            await reload()
            toast('Form closed.', 'success')
          } catch (e) {
            toast(errorMessage(e), 'error')
          }
        }}
      />
      <ConfirmDialog
        open={!!toDelete}
        title="Delete this form?"
        body={
          <>
            <strong>{toDelete?.title}</strong> and all {toDelete?.response_count ?? 0} responses will be permanently deleted. Export responses first if you need them.
          </>
        }
        confirmWord="DELETE"
        onClose={() => setToDelete(null)}
        onConfirm={async () => {
          if (!toDelete) return
          try {
            await deleteForm(toDelete.id)
            setData((l) => l?.filter((x) => x.id !== toDelete.id))
            toast('Form deleted.', 'success')
          } catch (e) {
            toast(errorMessage(e), 'error')
          }
        }}
      />
    </>
  )
}
