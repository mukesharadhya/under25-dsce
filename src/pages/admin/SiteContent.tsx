import { useEffect, useState, type ReactNode } from 'react'
import { Plus, Trash, Pencil } from 'lucide-react'
import { useSettings, useToast } from '../../hooks/contexts'
import { useAsync } from '../../hooks/useAsync'
import { deleteMilestone, deleteTeamMember, listMilestones, listTeam, saveMilestone, saveSetting, saveTeamMember } from '../../services/content'
import { removeStoredImage, storeImageFile } from '../../services/gallery'
import type { Milestone, SiteSettings, TeamMember } from '../../types'
import { AdminHeader, AdminTable, Badge, Panel, Toggle } from '../../components/admin/AdminUI'
import { Button } from '../../components/ui/Button'
import { ConfirmDialog, Modal } from '../../components/ui/Modal'
import { Img } from '../../components/ui/Img'
import { ErrorState, SkeletonGrid } from '../../components/ui/States'
import { cn, errorMessage, formatDate, safeUrl } from '../../lib/utils'
import { UPLOAD_RULES } from '../../config/site'

const TABS = ['General', 'Banner & countdown', 'About copy', 'Team', 'Timeline'] as const
type Tab = (typeof TABS)[number]

export default function SiteContent() {
  const [tab, setTab] = useState<Tab>('General')
  return (
    <>
      <AdminHeader title="Site content" sub="Everything here updates the public website immediately after saving." />
      <div role="tablist" aria-label="Content sections" className="mb-6 flex flex-wrap gap-2">
        {TABS.map((t) => (
          <button
            key={t}
            type="button"
            role="tab"
            id={`tab-${t}`}
            aria-selected={tab === t}
            aria-controls="tab-panel"
            onClick={() => setTab(t)}
            className={cn('min-h-11 border-[3px] border-ink px-4 font-bold', tab === t ? 'bg-ink text-acid' : 'bg-white hover:bg-acid')}
          >
            {t}
          </button>
        ))}
      </div>
      <div role="tabpanel" id="tab-panel" aria-labelledby={`tab-${tab}`}>
        {tab === 'General' && <GeneralSettings />}
        {tab === 'Banner & countdown' && <BannerSettings />}
        {tab === 'About copy' && <AboutSettings />}
        {tab === 'Team' && <TeamManager />}
        {tab === 'Timeline' && <TimelineManager />}
      </div>
    </>
  )
}

/** Shared draft/save logic for settings forms. */
function useSettingsDraft() {
  const { settings, refresh } = useSettings()
  const toast = useToast()
  const [draft, setDraft] = useState<SiteSettings>(settings)
  const [busy, setBusy] = useState(false)
  useEffect(() => setDraft(settings), [settings])
  const save = async (keys: (keyof SiteSettings)[], override: Partial<SiteSettings> = {}) => {
    setBusy(true)
    const values = { ...draft, ...override }
    try {
      for (const k of keys) await saveSetting(k, values[k])
      await refresh()
      toast('Saved. The site is updated.', 'success')
    } catch (e) {
      toast(errorMessage(e), 'error')
    } finally {
      setBusy(false)
    }
  }
  return { draft, setDraft, busy, save }
}

function Input({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="block">
      <span className="label">{label}</span>
      {children}
    </label>
  )
}

function GeneralSettings() {
  const { draft, setDraft, busy, save } = useSettingsDraft()
  const [teamsText, setTeamsText] = useState(draft.recruitment_teams.join('\n'))
  useEffect(() => setTeamsText(draft.recruitment_teams.join('\n')), [draft.recruitment_teams])
  const set = <K extends keyof SiteSettings>(k: K, v: SiteSettings[K]) => setDraft((d) => ({ ...d, [k]: v }))

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <Panel title="Recruitment">
        <div className="grid gap-4">
          <Toggle label={draft.recruitment_open ? 'Recruitment is OPEN' : 'Recruitment is CLOSED'} checked={draft.recruitment_open} onChange={(c) => set('recruitment_open', c)} />
          <Input label="Recruitment cycle label">
            <input className="field" value={draft.recruitment_cycle} maxLength={20} onChange={(e) => set('recruitment_cycle', e.target.value)} />
          </Input>
          <p className="-mt-2 text-xs text-ink/60">Each email can apply once per cycle. Change it (e.g. 2027-28) to start a new round.</p>
          <Input label="Teams applicants can choose (one per line)">
            <textarea className="field" rows={9} value={teamsText} onChange={(e) => setTeamsText(e.target.value)} />
          </Input>
          <Button
            tone="ink"
            disabled={busy}
            onClick={() => {
              const teams = teamsText.split('\n').map((t) => t.trim()).filter(Boolean)
              if (!teams.length) return
              setDraft((d) => ({ ...d, recruitment_teams: teams }))
              void save(['recruitment_open', 'recruitment_cycle', 'recruitment_teams'], { recruitment_teams: teams })
            }}
          >
            Save recruitment settings
          </Button>
        </div>
      </Panel>
      <Panel title="Contact & socials">
        <div className="grid gap-4">
          <Input label="Contact email">
            <input type="email" className="field" value={draft.contact_email} onChange={(e) => set('contact_email', e.target.value)} />
          </Input>
          <Input label="Instagram URL">
            <input type="url" className="field" placeholder="https://instagram.com/…" value={draft.instagram_url} onChange={(e) => set('instagram_url', e.target.value)} />
          </Input>
          <Input label="LinkedIn URL (optional)">
            <input type="url" className="field" value={draft.linkedin_url} onChange={(e) => set('linkedin_url', e.target.value)} />
          </Input>
          <Button tone="ink" disabled={busy} onClick={() => save(['contact_email', 'instagram_url', 'linkedin_url'])}>
            Save contact details
          </Button>
        </div>
      </Panel>
    </div>
  )
}

function BannerSettings() {
  const { draft, setDraft, busy, save } = useSettingsDraft()
  const a = draft.announcement
  const ev = draft.upcoming_event
  const toLocal = (iso: string) => (iso ? new Date(new Date(iso).getTime() - new Date(iso).getTimezoneOffset() * 60000).toISOString().slice(0, 16) : '')
  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <Panel title="Announcement banner">
        <div className="grid gap-4">
          <Toggle label="Show banner" checked={a.active} onChange={(c) => setDraft((d) => ({ ...d, announcement: { ...a, active: c } }))} />
          <Input label="Text">
            <input className="field" maxLength={160} value={a.text} onChange={(e) => setDraft((d) => ({ ...d, announcement: { ...a, text: e.target.value } }))} />
          </Input>
          <Input label="Link (optional, e.g. /join or https://…)">
            <input className="field" value={a.link} onChange={(e) => setDraft((d) => ({ ...d, announcement: { ...a, link: e.target.value } }))} />
          </Input>
          <Button tone="ink" disabled={busy} onClick={() => save(['announcement'])}>
            Save banner
          </Button>
        </div>
      </Panel>
      <Panel title="Upcoming event countdown">
        <div className="grid gap-4">
          <p className="text-sm text-ink/65">Shows a live countdown on the homepage. Only add confirmed events.</p>
          <Toggle label="Show countdown" checked={ev.active} onChange={(c) => setDraft((d) => ({ ...d, upcoming_event: { ...ev, active: c } }))} />
          <Input label="Event title">
            <input className="field" maxLength={80} value={ev.title} onChange={(e) => setDraft((d) => ({ ...d, upcoming_event: { ...ev, title: e.target.value } }))} />
          </Input>
          <Input label="Starts at">
            <input
              type="datetime-local"
              className="field"
              value={toLocal(ev.starts_at)}
              onChange={(e) => setDraft((d) => ({ ...d, upcoming_event: { ...ev, starts_at: e.target.value ? new Date(e.target.value).toISOString() : '' } }))}
            />
          </Input>
          <Input label="Details link (optional)">
            <input className="field" value={ev.link} onChange={(e) => setDraft((d) => ({ ...d, upcoming_event: { ...ev, link: e.target.value } }))} />
          </Input>
          <Button tone="ink" disabled={busy} onClick={() => save(['upcoming_event'])}>
            Save countdown
          </Button>
        </div>
      </Panel>
    </div>
  )
}

function AboutSettings() {
  const { draft, setDraft, busy, save } = useSettingsDraft()
  const ab = draft.about
  return (
    <Panel title="About page copy">
      <p className="mb-4 text-sm text-ink/65">Proposed copy. Edit and approve as a team before publishing.</p>
      <div className="grid gap-4">
        {ab.who_we_are.map((p, i) => (
          <Input key={i} label={`"Who are we" paragraph ${i + 1}`}>
            <textarea className="field" rows={3} value={p} onChange={(e) => setDraft((d) => ({ ...d, about: { ...ab, who_we_are: ab.who_we_are.map((x, j) => (j === i ? e.target.value : x)) } }))} />
          </Input>
        ))}
        <Input label="Vision">
          <textarea className="field" rows={3} value={ab.vision} onChange={(e) => setDraft((d) => ({ ...d, about: { ...ab, vision: e.target.value } }))} />
        </Input>
        <Input label="Mission">
          <textarea className="field" rows={3} value={ab.mission} onChange={(e) => setDraft((d) => ({ ...d, about: { ...ab, mission: e.target.value } }))} />
        </Input>
        <div>
          <Button tone="ink" disabled={busy} onClick={() => save(['about'])}>
            Save About copy
          </Button>
        </div>
      </div>
    </Panel>
  )
}

/** Photo picker that uploads straight to storage and returns the path. */
function PhotoField({ value, onChange, folder }: { value: string | null; onChange: (p: string | null) => void; folder: string }) {
  const [busy, setBusy] = useState(false)
  const [progress, setProgress] = useState(0)
  const [err, setErr] = useState<string | null>(null)
  return (
    <div>
      <span className="label">Photo (optional)</span>
      <div className="flex items-center gap-4">
        <div className="size-24 shrink-0 overflow-hidden border-[3px] border-ink">
          <Img path={value} alt="" variant="thumb" className="size-full object-cover" />
        </div>
        <div className="space-y-2">
          <input
            type="file"
            accept={UPLOAD_RULES.acceptExt}
            aria-label="Upload photo"
            className="block text-sm"
            disabled={busy}
            onChange={async (e) => {
              const f = e.target.files?.[0]
              e.target.value = ''
              if (!f) return
              setBusy(true)
              setErr(null)
              try {
                const path = await storeImageFile(f, folder, setProgress)
                onChange(path)
              } catch (e2) {
                setErr(errorMessage(e2))
              } finally {
                setBusy(false)
              }
            }}
          />
          {busy && <p className="text-sm">Uploading… {Math.round(progress * 100)}%</p>}
          {value && !busy && (
            <button type="button" className="text-sm font-bold underline" onClick={() => onChange(null)}>
              Remove photo
            </button>
          )}
          {err && <p className="text-sm font-bold text-[#c4001d]">{err}</p>}
        </div>
      </div>
    </div>
  )
}

const EMPTY_MEMBER: Omit<TeamMember, 'id'> = { name: '', position: '', photograph: null, bio: '', fun_fact: '', favourite_song: '', social_link: '', display_order: 0, is_published: false }

function TeamManager() {
  const { data, loading, error, reload } = useAsync(() => listTeam({ all: true }), [])
  const [editing, setEditing] = useState<{ id?: string; v: Omit<TeamMember, 'id'>; originalPhoto: string | null } | null>(null)
  const [toDelete, setToDelete] = useState<TeamMember | null>(null)
  const [busy, setBusy] = useState(false)
  const toast = useToast()
  if (loading) return <SkeletonGrid count={3} />
  if (error) return <ErrorState message={error} onRetry={reload} />
  const v = editing?.v
  const set = <K extends keyof Omit<TeamMember, 'id'>>(k: K, val: TeamMember[K]) => editing && setEditing({ ...editing, v: { ...editing.v, [k]: val } })

  return (
    <>
      <div className="mb-4 flex justify-between gap-4">
        <p className="text-ink/65">Only add real crew members, with their permission to appear on the site.</p>
        <Button tone="acid" onClick={() => setEditing({ v: { ...EMPTY_MEMBER, display_order: data?.length ?? 0 }, originalPhoto: null })}>
          <Plus className="size-5" aria-hidden /> Add member
        </Button>
      </div>
      <AdminTable
        caption="Team members"
        rows={data ?? []}
        empty="No team members yet."
        columns={[
          { key: 'photo', header: '', render: (m) => <div className="size-12 overflow-hidden border-2 border-ink"><Img path={m.photograph} alt="" variant="thumb" className="size-full object-cover" /></div> },
          { key: 'name', header: 'Name', render: (m) => <><strong>{m.name}</strong><span className="block text-ink/60">{m.position}</span></> },
          { key: 'order', header: 'Order', render: (m) => m.display_order },
          { key: 'pub', header: 'Status', render: (m) => <Badge tone={m.is_published ? 'acid' : 'paper'}>{m.is_published ? 'Published' : 'Hidden'}</Badge> },
          {
            key: 'act',
            header: '',
            render: (m) => (
              <div className="flex gap-2">
                <button type="button" className="border-2 border-ink bg-paper px-2 py-1.5 hover:bg-acid" aria-label={`Edit ${m.name}`} onClick={() => { const { id, ...rest } = m; setEditing({ id, v: rest, originalPhoto: m.photograph }) }}>
                  <Pencil className="size-4" />
                </button>
                <button type="button" className="border-2 border-ink bg-paper px-2 py-1.5 hover:bg-flare" aria-label={`Delete ${m.name}`} onClick={() => setToDelete(m)}>
                  <Trash className="size-4" />
                </button>
              </div>
            ),
          },
        ]}
      />
      <Modal open={!!editing} onClose={() => !busy && setEditing(null)} title={editing?.id ? 'Edit member' : 'Add member'} className="max-w-2xl">
        {v && (
          <form
            className="grid gap-4"
            onSubmit={async (e) => {
              e.preventDefault()
              if (v.social_link && !safeUrl(v.social_link)?.startsWith('https://')) return toast('Social link must start with https://', 'error')
              setBusy(true)
              try {
                await saveTeamMember(v, editing!.id)
                // Clean up a replaced photo
                if (editing!.originalPhoto && editing!.originalPhoto !== v.photograph) await removeStoredImage(editing!.originalPhoto)
                setEditing(null)
                await reload()
                toast('Saved.', 'success')
              } catch (e2) {
                toast(errorMessage(e2), 'error')
              } finally {
                setBusy(false)
              }
            }}
          >
            <div className="grid gap-4 sm:grid-cols-2">
              <Input label="Name"><input className="field" required maxLength={100} value={v.name} onChange={(e) => set('name', e.target.value)} /></Input>
              <Input label="Position"><input className="field" required maxLength={100} value={v.position} onChange={(e) => set('position', e.target.value)} /></Input>
            </div>
            <PhotoField value={v.photograph} onChange={(p) => set('photograph', p)} folder="team" />
            <Input label="Short introduction"><textarea className="field" rows={3} maxLength={500} value={v.bio} onChange={(e) => set('bio', e.target.value)} /></Input>
            <Input label="Fun fact"><input className="field" maxLength={200} value={v.fun_fact ?? ''} onChange={(e) => set('fun_fact', e.target.value)} /></Input>
            <div className="grid gap-4 sm:grid-cols-2">
              <Input label="Favourite song (optional)"><input className="field" maxLength={150} value={v.favourite_song ?? ''} onChange={(e) => set('favourite_song', e.target.value)} /></Input>
              <Input label="Approved social link (optional)"><input type="url" className="field" placeholder="https://" value={v.social_link ?? ''} onChange={(e) => set('social_link', e.target.value)} /></Input>
            </div>
            <div className="flex flex-wrap items-end gap-6">
              <Input label="Display order"><input type="number" className="field w-28" value={v.display_order} onChange={(e) => set('display_order', Number(e.target.value) || 0)} /></Input>
              <Toggle label="Published" checked={v.is_published} onChange={(c) => set('is_published', c)} />
            </div>
            <div><Button type="submit" tone="ink" disabled={busy}>{busy ? 'Saving…' : 'Save member'}</Button></div>
          </form>
        )}
      </Modal>
      <ConfirmDialog
        open={!!toDelete}
        title="Remove this member?"
        body={<>Remove <strong>{toDelete?.name}</strong> from the site?</>}
        onClose={() => setToDelete(null)}
        onConfirm={async () => {
          if (!toDelete) return
          try {
            await deleteTeamMember(toDelete)
            await reload()
            toast('Removed.', 'success')
          } catch (e) {
            toast(errorMessage(e), 'error')
          }
        }}
      />
    </>
  )
}

const EMPTY_MILESTONE: Omit<Milestone, 'id'> = { title: '', description: '', milestone_date: new Date().toISOString().slice(0, 10), kind: 'milestone', photograph: null, is_published: false }
const KINDS: Milestone['kind'][] = ['founding', 'milestone', 'event', 'achievement', 'collaboration', 'summit']

function TimelineManager() {
  const { data, loading, error, reload } = useAsync(() => listMilestones({ all: true }), [])
  const [editing, setEditing] = useState<{ id?: string; v: Omit<Milestone, 'id'>; originalPhoto: string | null } | null>(null)
  const [toDelete, setToDelete] = useState<Milestone | null>(null)
  const [busy, setBusy] = useState(false)
  const toast = useToast()
  if (loading) return <SkeletonGrid count={3} />
  if (error) return <ErrorState message={error} onRetry={reload} />
  const v = editing?.v
  const set = <K extends keyof Omit<Milestone, 'id'>>(k: K, val: Milestone[K]) => editing && setEditing({ ...editing, v: { ...editing.v, [k]: val } })

  return (
    <>
      <div className="mb-4 flex justify-between gap-4">
        <p className="text-ink/65">Only add verified dates and facts: founding, milestones, past events, achievements, collabs, summits.</p>
        <Button tone="acid" onClick={() => setEditing({ v: { ...EMPTY_MILESTONE }, originalPhoto: null })}>
          <Plus className="size-5" aria-hidden /> Add entry
        </Button>
      </div>
      <AdminTable
        caption="Timeline entries"
        rows={data ?? []}
        empty="No timeline entries yet. The About page shows a 'coming soon' state."
        columns={[
          { key: 'date', header: 'Date', render: (m) => formatDate(m.milestone_date) },
          { key: 'title', header: 'Entry', render: (m) => <><strong>{m.title}</strong><span className="block text-ink/60">{m.kind}</span></> },
          { key: 'pub', header: 'Status', render: (m) => <Badge tone={m.is_published ? 'acid' : 'paper'}>{m.is_published ? 'Published' : 'Hidden'}</Badge> },
          {
            key: 'act',
            header: '',
            render: (m) => (
              <div className="flex gap-2">
                <button type="button" className="border-2 border-ink bg-paper px-2 py-1.5 hover:bg-acid" aria-label={`Edit ${m.title}`} onClick={() => { const { id, ...rest } = m; setEditing({ id, v: rest, originalPhoto: m.photograph }) }}>
                  <Pencil className="size-4" />
                </button>
                <button type="button" className="border-2 border-ink bg-paper px-2 py-1.5 hover:bg-flare" aria-label={`Delete ${m.title}`} onClick={() => setToDelete(m)}>
                  <Trash className="size-4" />
                </button>
              </div>
            ),
          },
        ]}
      />
      <Modal open={!!editing} onClose={() => !busy && setEditing(null)} title={editing?.id ? 'Edit entry' : 'Add timeline entry'} className="max-w-2xl">
        {v && (
          <form
            className="grid gap-4"
            onSubmit={async (e) => {
              e.preventDefault()
              setBusy(true)
              try {
                await saveMilestone(v, editing!.id)
                if (editing!.originalPhoto && editing!.originalPhoto !== v.photograph) await removeStoredImage(editing!.originalPhoto)
                setEditing(null)
                await reload()
                toast('Saved.', 'success')
              } catch (e2) {
                toast(errorMessage(e2), 'error')
              } finally {
                setBusy(false)
              }
            }}
          >
            <Input label="Title"><input className="field" required maxLength={120} value={v.title} onChange={(e) => set('title', e.target.value)} /></Input>
            <div className="grid gap-4 sm:grid-cols-2">
              <Input label="Date"><input type="date" className="field" required value={v.milestone_date} onChange={(e) => set('milestone_date', e.target.value)} /></Input>
              <Input label="Type">
                <select className="field" value={v.kind} onChange={(e) => set('kind', e.target.value as Milestone['kind'])}>
                  {KINDS.map((k) => <option key={k} value={k}>{k}</option>)}
                </select>
              </Input>
            </div>
            <Input label="Description"><textarea className="field" rows={3} maxLength={1000} value={v.description} onChange={(e) => set('description', e.target.value)} /></Input>
            <PhotoField value={v.photograph} onChange={(p) => set('photograph', p)} folder="timeline" />
            <Toggle label="Published" checked={v.is_published} onChange={(c) => set('is_published', c)} />
            <div><Button type="submit" tone="ink" disabled={busy}>{busy ? 'Saving…' : 'Save entry'}</Button></div>
          </form>
        )}
      </Modal>
      <ConfirmDialog
        open={!!toDelete}
        title="Delete this entry?"
        body={<>Delete <strong>{toDelete?.title}</strong> from the timeline?</>}
        onClose={() => setToDelete(null)}
        onConfirm={async () => {
          if (!toDelete) return
          try {
            await deleteMilestone(toDelete)
            await reload()
            toast('Deleted.', 'success')
          } catch (e) {
            toast(errorMessage(e), 'error')
          }
        }}
      />
    </>
  )
}
