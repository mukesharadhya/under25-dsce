import { useState } from 'react'
import { Link, useParams } from 'react-router'
import { ArrowLeft, Download, Trash } from 'lucide-react'
import { useAsync } from '../../hooks/useAsync'
import { useToast } from '../../hooks/contexts'
import { deleteResponse, getFormById, listResponses } from '../../services/forms'
import type { FormResponse } from '../../types'
import { AdminHeader, AdminTable } from '../../components/admin/AdminUI'
import { Button } from '../../components/ui/Button'
import { ConfirmDialog } from '../../components/ui/Modal'
import { EmptyState, ErrorState, SkeletonGrid } from '../../components/ui/States'
import { downloadFile, errorMessage, formatDateTime, slugify, toCSV } from '../../lib/utils'

export default function FormResponses() {
  const { id = '' } = useParams()
  const toast = useToast()
  const { data, loading, error, reload, setData } = useAsync(async () => {
    const [form, responses] = await Promise.all([getFormById(id), listResponses(id)])
    return { form, responses }
  }, [id])
  const [toDelete, setToDelete] = useState<FormResponse | null>(null)

  if (loading) return <SkeletonGrid count={3} />
  if (error) return <ErrorState message={error} onRetry={reload} />
  if (!data?.form) return <EmptyState title="Form not found" />

  const { form, responses } = data
  const fmt = (v: unknown) => (Array.isArray(v) ? v.join(', ') : v == null ? '' : String(v))

  const exportCsv = () => {
    const rows = responses.map((r) => ({
      submitted_at: formatDateTime(r.created_at),
      ...Object.fromEntries(form.fields.map((f) => [f.label, fmt(r.responses[f.id])])),
    }))
    downloadFile(`${slugify(form.title)}-responses-${new Date().toISOString().slice(0, 10)}.csv`, toCSV(rows, ['submitted_at', ...form.fields.map((f) => f.label)]))
  }

  return (
    <>
      <Link to="/admin/forms" className="mb-4 inline-flex items-center gap-2 font-bold hover:text-volt">
        <ArrowLeft className="size-5" aria-hidden /> All forms
      </Link>
      <AdminHeader
        title={form.title}
        sub={`${responses.length} responses`}
        actions={
          <Button tone="acid" onClick={exportCsv} disabled={!responses.length}>
            <Download className="size-5" aria-hidden /> Export CSV
          </Button>
        }
      />
      <AdminTable
        caption={`Responses to ${form.title}`}
        rows={responses}
        empty="No responses yet."
        columns={[
          { key: 'date', header: 'Submitted', render: (r) => <span className="whitespace-nowrap">{formatDateTime(r.created_at)}</span> },
          ...form.fields.map((f) => ({ key: f.id, header: f.label, render: (r: FormResponse) => <span className="line-clamp-4 whitespace-pre-line">{fmt(r.responses[f.id])}</span> })),
          {
            key: 'del',
            header: '',
            render: (r) => (
              <button type="button" onClick={() => setToDelete(r)} className="border-2 border-ink bg-paper px-2 py-1.5 hover:bg-flare" aria-label="Delete response">
                <Trash className="size-4" />
              </button>
            ),
          },
        ]}
      />
      <ConfirmDialog
        open={!!toDelete}
        title="Delete this response?"
        body="This can't be undone."
        onClose={() => setToDelete(null)}
        onConfirm={async () => {
          if (!toDelete) return
          try {
            await deleteResponse(toDelete.id)
            setData((d) => d && { ...d, responses: d.responses.filter((r) => r.id !== toDelete.id) })
            toast('Response deleted.', 'success')
          } catch (e) {
            toast(errorMessage(e), 'error')
          }
        }}
      />
    </>
  )
}
