import { Link } from 'react-router'
import { useAsync } from '../../hooks/useAsync'
import { listApplications } from '../../services/recruitment'
import { listAlbums } from '../../services/gallery'
import { listAllForms } from '../../services/forms'
import { useSettings } from '../../hooks/contexts'
import { AdminHeader, Badge, Panel } from '../../components/admin/AdminUI'
import { ErrorState, SkeletonGrid } from '../../components/ui/States'
import { formatDateTime, getFormStatus } from '../../lib/utils'

export default function Overview() {
  const { settings } = useSettings()
  const { data, loading, error, reload } = useAsync(async () => {
    const [apps, albums, forms] = await Promise.all([listApplications(), listAlbums({ includeUnpublished: true }), listAllForms()])
    return { apps, albums, forms }
  }, [])

  if (loading) return <SkeletonGrid count={6} />
  if (error || !data) return <ErrorState message={error ?? 'Could not load.'} onRetry={reload} />

  const { apps, albums, forms } = data
  const statuses = forms.map((f) => getFormStatus(f))
  const stats = [
    { label: 'Applications', value: apps.length, to: '/admin/applications', tone: 'bg-acid' },
    { label: 'New applications', value: apps.filter((a) => a.status === 'new').length, to: '/admin/applications?status=new', tone: 'bg-pop' },
    { label: 'Event albums', value: albums.length, to: '/admin/gallery', tone: 'bg-paper' },
    { label: 'Photos uploaded', value: albums.reduce((n, a) => n + (a.image_count ?? 0), 0), to: '/admin/gallery', tone: 'bg-paper' },
    { label: 'Active forms', value: statuses.filter((s) => s === 'open').length, to: '/admin/forms', tone: 'bg-flare' },
    { label: 'Closed forms', value: statuses.filter((s) => s === 'closed').length, to: '/admin/forms', tone: 'bg-paper' },
  ]

  return (
    <>
      <AdminHeader
        title="Overview"
        sub={
          <>
            Recruitment is{' '}
            <Badge tone={settings.recruitment_open ? 'acid' : 'paper'}>{settings.recruitment_open ? 'open' : 'closed'}</Badge> for cycle {settings.recruitment_cycle}.{' '}
            <Link to="/admin/content" className="underline">
              Change
            </Link>
          </>
        }
      />
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-3">
        {stats.map((s) => (
          <Link key={s.label} to={s.to} className={`brut block p-5 transition-transform hover:-translate-y-1 ${s.tone}`}>
            <p className="display text-5xl">{s.value}</p>
            <p className="mt-1 font-bold">{s.label}</p>
          </Link>
        ))}
      </div>

      <Panel title="Recent submissions" className="mt-8">
        {apps.length === 0 ? (
          <p className="text-ink/60">No applications yet.</p>
        ) : (
          <ul className="divide-y-2 divide-ink/10">
            {apps.slice(0, 6).map((a) => (
              <li key={a.id} className="flex flex-wrap items-center justify-between gap-2 py-3">
                <div>
                  <Link to={`/admin/applications?open=${a.id}`} className="font-bold underline-offset-4 hover:underline">
                    {a.full_name}
                  </Link>
                  <p className="text-sm text-ink/60">
                    {a.branch} · {a.academic_year} · {a.preferred_teams.join(', ')}
                  </p>
                </div>
                <div className="flex items-center gap-3 text-sm">
                  <Badge tone={a.status === 'new' ? 'pop' : 'paper'}>{a.status.replace('_', ' ')}</Badge>
                  <span className="text-ink/60">{formatDateTime(a.created_at)}</span>
                </div>
              </li>
            ))}
          </ul>
        )}
      </Panel>
    </>
  )
}
