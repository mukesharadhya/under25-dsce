import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router'
import { Download, Search, Trash } from 'lucide-react'
import { useAsync } from '../../hooks/useAsync'
import { useToast } from '../../hooks/contexts'
import { deleteApplication, listApplications, updateApplication } from '../../services/recruitment'
import { APPLICATION_STATUSES, type ApplicationStatus, type RecruitmentApplication } from '../../types'
import { AdminHeader, AdminTable, Badge } from '../../components/admin/AdminUI'
import { Button } from '../../components/ui/Button'
import { ConfirmDialog, Modal } from '../../components/ui/Modal'
import { ErrorState, SkeletonGrid } from '../../components/ui/States'
import { downloadFile, errorMessage, formatDateTime, safeUrl, toCSV } from '../../lib/utils'

const STATUS_LABEL: Record<ApplicationStatus, string> = {
  new: 'New',
  under_review: 'Under review',
  shortlisted: 'Shortlisted',
  selected: 'Selected',
  not_selected: 'Not selected',
}
const STATUS_TONE: Record<ApplicationStatus, 'pop' | 'paper' | 'acid' | 'volt' | 'ink'> = {
  new: 'pop',
  under_review: 'paper',
  shortlisted: 'acid',
  selected: 'volt',
  not_selected: 'ink',
}

export default function Applications() {
  const { data, loading, error, reload, setData } = useAsync(listApplications, [])
  const [params, setParams] = useSearchParams()
  const toast = useToast()
  const [q, setQ] = useState('')
  const [branch, setBranch] = useState('')
  const [year, setYear] = useState('')
  const [team, setTeam] = useState('')
  const status = params.get('status') ?? ''
  const openId = params.get('open')
  const [toDelete, setToDelete] = useState<RecruitmentApplication | null>(null)

  const apps = useMemo(() => data ?? [], [data])
  const options = useMemo(
    () => ({
      branches: [...new Set(apps.map((a) => a.branch))].sort(),
      years: [...new Set(apps.map((a) => a.academic_year))].sort(),
      teams: [...new Set(apps.flatMap((a) => a.preferred_teams))].sort(),
    }),
    [apps],
  )
  const filtered = useMemo(() => {
    const term = q.trim().toLowerCase()
    return apps.filter(
      (a) =>
        (!term || a.full_name.toLowerCase().includes(term) || a.email.toLowerCase().includes(term)) &&
        (!branch || a.branch === branch) &&
        (!year || a.academic_year === year) &&
        (!team || a.preferred_teams.includes(team)) &&
        (!status || a.status === status),
    )
  }, [apps, q, branch, year, team, status])

  const setParam = (k: string, v: string | null) => {
    const n = new URLSearchParams(params)
    if (v) n.set(k, v)
    else n.delete(k)
    setParams(n, { replace: true })
  }
  const open = apps.find((a) => a.id === openId) ?? null

  const patchLocal = (id: string, patch: Partial<RecruitmentApplication>) => setData((list) => list?.map((a) => (a.id === id ? { ...a, ...patch } : a)))

  const exportCsv = () => {
    const rows = filtered.map((a) => ({ ...a, preferred_teams: a.preferred_teams.join('; '), created_at: formatDateTime(a.created_at) }))
    const cols = ['created_at', 'full_name', 'email', 'branch', 'academic_year', 'preferred_teams', 'status', 'motivation', 'skills', 'previous_experience', 'event_idea', 'portfolio_url', 'review_notes', 'cycle']
    downloadFile(`under25-dsce-applications-${new Date().toISOString().slice(0, 10)}.csv`, toCSV(rows, cols))
  }

  if (loading) return <SkeletonGrid count={4} />
  if (error) return <ErrorState message={error} onRetry={reload} />

  return (
    <>
      <AdminHeader
        title="Applications"
        sub="Every application is reviewed by people. There's no automated scoring here."
        actions={
          <Button tone="acid" onClick={exportCsv} disabled={!filtered.length}>
            <Download className="size-5" aria-hidden /> Export CSV ({filtered.length})
          </Button>
        }
      />

      <div className="mb-6 grid gap-3 md:grid-cols-5">
        <div className="md:col-span-2">
          <label htmlFor="a-q" className="label">
            Search
          </label>
          <div className="relative">
            <Search className="pointer-events-none absolute top-1/2 left-3 size-5 -translate-y-1/2" aria-hidden />
            <input id="a-q" type="search" placeholder="Name or email" className="field pl-10" value={q} onChange={(e) => setQ(e.target.value)} />
          </div>
        </div>
        {(
          [
            ['Status', status, (v: string) => setParam('status', v), APPLICATION_STATUSES.map((s) => [s, STATUS_LABEL[s]])],
            ['Branch', branch, setBranch, options.branches.map((b) => [b, b])],
            ['Year', year, setYear, options.years.map((b) => [b, b])],
            ['Team', team, setTeam, options.teams.map((b) => [b, b])],
          ] as [string, string, (v: string) => void, string[][]][]
        ).map(([label, value, set, opts]) => (
          <div key={label}>
            <label htmlFor={`a-${label}`} className="label">
              {label}
            </label>
            <select id={`a-${label}`} className="field" value={value} onChange={(e) => set(e.target.value)}>
              <option value="">All</option>
              {opts.map(([v, l]) => (
                <option key={v} value={v}>
                  {l}
                </option>
              ))}
            </select>
          </div>
        ))}
      </div>

      <AdminTable
        caption="Recruitment applications"
        rows={filtered}
        onRowClick={(a) => setParam('open', a.id)}
        empty={apps.length ? 'No applications match these filters.' : 'No applications yet.'}
        columns={[
          {
            key: 'name',
            header: 'Applicant',
            render: (a) => (
              <button type="button" className="text-left font-bold underline-offset-4 hover:underline" onClick={(e) => (e.stopPropagation(), setParam('open', a.id))}>
                {a.full_name}
                <span className="block font-normal text-ink/60">{a.email}</span>
              </button>
            ),
          },
          { key: 'branch', header: 'Branch / Year', render: (a) => `${a.branch} · ${a.academic_year}` },
          { key: 'teams', header: 'Teams', render: (a) => a.preferred_teams.join(', ') },
          { key: 'status', header: 'Status', render: (a) => <Badge tone={STATUS_TONE[a.status]}>{STATUS_LABEL[a.status]}</Badge> },
          { key: 'date', header: 'Received', render: (a) => <span className="whitespace-nowrap">{formatDateTime(a.created_at)}</span> },
        ]}
      />

      {open && (
        <ApplicationDetail
          app={open}
          onClose={() => setParam('open', null)}
          onChange={(patch) => patchLocal(open.id, patch)}
          onDelete={() => {
            setParam('open', null)
            setToDelete(open)
          }}
          toast={toast}
        />
      )}

      <ConfirmDialog
        open={!!toDelete}
        title="Delete this application?"
        body={
          <>
            This permanently deletes <strong>{toDelete?.full_name}</strong>'s application. Use this for deletion requests or spam. It can't be undone.
          </>
        }
        confirmWord="DELETE"
        onClose={() => setToDelete(null)}
        onConfirm={async () => {
          if (!toDelete) return
          try {
            await deleteApplication(toDelete.id)
            setData((l) => l?.filter((a) => a.id !== toDelete.id))
            setParam('open', null)
            toast('Application deleted.', 'success')
          } catch (e) {
            toast(errorMessage(e), 'error')
          }
        }}
      />
    </>
  )
}

function ApplicationDetail({
  app,
  onClose,
  onChange,
  onDelete,
  toast,
}: {
  app: RecruitmentApplication
  onClose: () => void
  onChange: (p: Partial<RecruitmentApplication>) => void
  onDelete: () => void
  toast: (t: string, tone?: 'info' | 'error' | 'success') => void
}) {
  const [notes, setNotes] = useState(app.review_notes ?? '')
  const [saving, setSaving] = useState(false)
  useEffect(() => setNotes(app.review_notes ?? ''), [app.id, app.review_notes])
  const portfolio = safeUrl(app.portfolio_url)

  const save = async (patch: { status?: ApplicationStatus; review_notes?: string | null }) => {
    setSaving(true)
    try {
      await updateApplication(app.id, patch)
      onChange(patch)
      toast('Saved.', 'success')
    } catch (e) {
      toast(errorMessage(e), 'error')
    } finally {
      setSaving(false)
    }
  }

  return (
    <Modal open onClose={onClose} title={app.full_name} className="max-w-3xl">
      <p className="text-sm text-ink/70">
        <a href={`mailto:${app.email}`} className="font-bold underline">
          {app.email}
        </a>{' '}
        · {app.branch} · {app.academic_year} · received {formatDateTime(app.created_at)} · cycle {app.cycle}
      </p>
      <div className="mt-4 flex flex-wrap gap-2">
        {app.preferred_teams.map((t) => (
          <Badge key={t} tone="acid">
            {t}
          </Badge>
        ))}
      </div>
      <dl className="mt-6 space-y-4">
        {(
          [
            ['Why join', app.motivation],
            ['Skills & interests', app.skills],
            ['Previous experience', app.previous_experience],
            ['Dream campus event', app.event_idea],
          ] as const
        ).map(([k, v]) => (
          <div key={k}>
            <dt className="display text-xs text-volt">{k}</dt>
            <dd className="mt-1 whitespace-pre-line">{v}</dd>
          </div>
        ))}
        {portfolio && (
          <div>
            <dt className="display text-xs text-volt">Portfolio</dt>
            <dd>
              <a href={portfolio} target="_blank" rel="noreferrer noopener" className="break-all underline">
                {portfolio}
              </a>
            </dd>
          </div>
        )}
      </dl>

      <div className="mt-8 grid gap-4 border-t-[3px] border-ink pt-6">
        <div>
          <label htmlFor="status" className="label">
            Status
          </label>
          <select id="status" className="field" value={app.status} disabled={saving} onChange={(e) => save({ status: e.target.value as ApplicationStatus })}>
            {APPLICATION_STATUSES.map((s) => (
              <option key={s} value={s}>
                {STATUS_LABEL[s]}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="notes" className="label">
            Private review notes
          </label>
          <textarea id="notes" rows={4} className="field" maxLength={5000} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Only admins can see these." />
          <Button tone="ink" size="sm" className="mt-2" disabled={saving || notes === (app.review_notes ?? '')} onClick={() => save({ review_notes: notes || null })}>
            Save notes
          </Button>
        </div>
        <div className="flex justify-end">
          <Button tone="flare" size="sm" onClick={onDelete}>
            <Trash className="size-4" aria-hidden /> Delete application
          </Button>
        </div>
      </div>
    </Modal>
  )
}
