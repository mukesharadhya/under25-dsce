import { DEFAULT_SETTINGS } from '../config/site'
import { IS_DEMO, supabase } from '../lib/supabase'
import { demoDb } from '../lib/demoData'
import { uid } from '../lib/utils'
import type { Milestone, SiteSettings, TeamMember } from '../types'
import { demoDelay, unwrap } from './base'
import { removeStoredImage } from './gallery'

// ── Site settings (key/value) ────────────────────────────────

/** Merges stored settings over the defaults, so missing keys never break the UI. */
export async function getSettings(): Promise<SiteSettings> {
  if (IS_DEMO) {
    await demoDelay(100)
    return structuredClone(demoDb.settings)
  }
  const rows = unwrap(await supabase.from('site_settings').select('key, value')) as { key: string; value: unknown }[]
  const merged = structuredClone(DEFAULT_SETTINGS) as Record<string, unknown>
  for (const r of rows) {
    const def = merged[r.key]
    // Merge objects one level deep so new default sub-keys still appear.
    merged[r.key] = def && typeof def === 'object' && !Array.isArray(def) && r.value && typeof r.value === 'object' ? { ...def, ...(r.value as object) } : r.value
  }
  return merged as SiteSettings
}

export async function saveSetting<K extends keyof SiteSettings>(key: K, value: SiteSettings[K]) {
  if (IS_DEMO) {
    await demoDelay(200)
    demoDb.settings[key] = structuredClone(value)
    return
  }
  unwrap(await supabase.from('site_settings').upsert({ key, value }))
}

// ── Team ─────────────────────────────────────────────────────

export async function listTeam(opts: { all?: boolean } = {}): Promise<TeamMember[]> {
  if (IS_DEMO) {
    await demoDelay()
    return demoDb.team.filter((t) => opts.all || t.is_published).sort((a, b) => a.display_order - b.display_order)
  }
  let q = supabase.from('team_members').select('*').order('display_order')
  if (!opts.all) q = q.eq('is_published', true)
  return unwrap(await q) as TeamMember[]
}

export async function saveTeamMember(m: Omit<TeamMember, 'id'>, id?: string): Promise<void> {
  const row = { ...m, social_link: m.social_link || null, fun_fact: m.fun_fact || null, favourite_song: m.favourite_song || null }
  if (IS_DEMO) {
    await demoDelay()
    if (id) Object.assign(demoDb.team.find((t) => t.id === id)!, row)
    else demoDb.team.push({ ...row, id: uid() })
    return
  }
  unwrap(id ? await supabase.from('team_members').update(row).eq('id', id) : await supabase.from('team_members').insert(row))
}

export async function deleteTeamMember(m: TeamMember) {
  if (IS_DEMO) {
    demoDb.team = demoDb.team.filter((t) => t.id !== m.id)
    return
  }
  unwrap(await supabase.from('team_members').delete().eq('id', m.id))
  await removeStoredImage(m.photograph)
}

// ── Milestones ───────────────────────────────────────────────

export async function listMilestones(opts: { all?: boolean } = {}): Promise<Milestone[]> {
  if (IS_DEMO) {
    await demoDelay()
    return demoDb.milestones.filter((m) => opts.all || m.is_published).sort((a, b) => a.milestone_date.localeCompare(b.milestone_date))
  }
  let q = supabase.from('milestones').select('*').order('milestone_date')
  if (!opts.all) q = q.eq('is_published', true)
  return unwrap(await q) as Milestone[]
}

export async function saveMilestone(m: Omit<Milestone, 'id'>, id?: string) {
  if (IS_DEMO) {
    await demoDelay()
    if (id) Object.assign(demoDb.milestones.find((x) => x.id === id)!, m)
    else demoDb.milestones.push({ ...m, id: uid() })
    return
  }
  unwrap(id ? await supabase.from('milestones').update(m).eq('id', id) : await supabase.from('milestones').insert(m))
}

export async function deleteMilestone(m: Milestone) {
  if (IS_DEMO) {
    demoDb.milestones = demoDb.milestones.filter((x) => x.id !== m.id)
    return
  }
  unwrap(await supabase.from('milestones').delete().eq('id', m.id))
  await removeStoredImage(m.photograph)
}
