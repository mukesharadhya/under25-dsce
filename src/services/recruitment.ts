import { IS_DEMO, supabase } from '../lib/supabase'
import { demoDb } from '../lib/demoData'
import type { ApplicationStatus, RecruitmentApplication } from '../types'
import type { RecruitmentValues } from '../features/recruitment/schema'
import { ApiError, demoDelay, unwrap } from './base'

/**
 * Submits an application through the `submit_application` database function,
 * which re-validates everything server-side, rate-limits and blocks duplicates.
 * Returns { demo: true } when running without a backend: NOTHING is sent.
 */
export async function submitApplication(values: RecruitmentValues): Promise<{ demo: boolean }> {
  const payload = { ...values, portfolio_url: values.portfolio_url || null }
  if (IS_DEMO) {
    await demoDelay(900)
    if (!demoDb.settings.recruitment_open) throw new ApiError('Recruitment is closed right now.', 'recruitment_closed')
    const dup = demoDb.applications.some((a) => a.email === values.email && a.cycle === demoDb.settings.recruitment_cycle)
    if (dup) throw new ApiError("Looks like you've already applied with this email this cycle. No need to apply twice!", 'duplicate')
    // Kept in memory only so the demo admin dashboard can show the flow.
    demoDb.applications.unshift({
      ...payload,
      preferred_teams: values.preferred_teams,
      id: crypto.randomUUID(),
      status: 'new',
      review_notes: null,
      cycle: demoDb.settings.recruitment_cycle,
      created_at: new Date().toISOString(),
    } as RecruitmentApplication)
    return { demo: true }
  }
  unwrap(await supabase.rpc('submit_application', { payload }))
  return { demo: false }
}

// ── Admin ────────────────────────────────────────────────────

export async function listApplications(): Promise<RecruitmentApplication[]> {
  if (IS_DEMO) {
    await demoDelay()
    return [...demoDb.applications]
  }
  return unwrap(await supabase.from('recruitment_applications').select('*').order('created_at', { ascending: false })) as RecruitmentApplication[]
}

export async function updateApplication(id: string, patch: { status?: ApplicationStatus; review_notes?: string | null }) {
  if (IS_DEMO) {
    await demoDelay(150)
    const a = demoDb.applications.find((x) => x.id === id)
    if (a) Object.assign(a, patch)
    return
  }
  unwrap(await supabase.from('recruitment_applications').update(patch).eq('id', id))
}

export async function deleteApplication(id: string) {
  if (IS_DEMO) {
    demoDb.applications = demoDb.applications.filter((a) => a.id !== id)
    return
  }
  unwrap(await supabase.from('recruitment_applications').delete().eq('id', id))
}
