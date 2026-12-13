import { IS_DEMO, supabase } from '../lib/supabase'
import { demoDb } from '../lib/demoData'
import { getFormStatus, slugify, uid } from '../lib/utils'
import { cleanAnswers, validateFormAnswers, type FormAnswers } from '../features/forms/validate'
import type { FormResponse, HubForm } from '../types'
import { ApiError, demoDelay, unwrap } from './base'

/** Published forms only (RLS also enforces this). */
export async function listPublicForms(): Promise<HubForm[]> {
  if (IS_DEMO) {
    await demoDelay()
    return demoDb.forms.filter((f) => f.is_published)
  }
  return unwrap(await supabase.from('forms').select('*').eq('is_published', true).order('created_at', { ascending: false })) as HubForm[]
}

export async function getFormBySlug(slug: string): Promise<HubForm | null> {
  if (IS_DEMO) {
    await demoDelay(200)
    return demoDb.forms.find((f) => f.slug === slug && f.is_published) ?? null
  }
  return unwrap(await supabase.from('forms').select('*').eq('slug', slug).eq('is_published', true).maybeSingle()) as HubForm | null
}

export async function submitFormResponse(form: HubForm, answers: FormAnswers): Promise<{ demo: boolean }> {
  const errors = validateFormAnswers(form.fields, answers)
  if (Object.keys(errors).length) throw new ApiError('Some answers need fixing.', 'invalid')
  const status = getFormStatus(form)
  if (status !== 'open') throw new ApiError(status === 'upcoming' ? "This form hasn't opened yet." : 'This form is closed.', status)
  const cleaned = cleanAnswers(form.fields, answers)
  if (IS_DEMO) {
    await demoDelay(700)
    demoDb.formResponses.unshift({ id: uid(), form_id: form.id, responses: cleaned, created_at: new Date().toISOString() })
    return { demo: true }
  }
  unwrap(await supabase.rpc('submit_form_response', { p_form_id: form.id, p_answers: cleaned }))
  return { demo: false }
}

// ── Admin ────────────────────────────────────────────────────

export async function listAllForms(): Promise<HubForm[]> {
  if (IS_DEMO) {
    await demoDelay()
    return demoDb.forms.map((f) => ({ ...f, response_count: demoDb.formResponses.filter((r) => r.form_id === f.id).length }))
  }
  const rows = unwrap(await supabase.from('forms').select('*, form_responses(count)').order('created_at', { ascending: false })) as (HubForm & {
    form_responses: { count: number }[]
  })[]
  return rows.map(({ form_responses, ...f }) => ({ ...f, response_count: form_responses?.[0]?.count ?? 0 }))
}

export async function getFormById(id: string): Promise<HubForm | null> {
  if (IS_DEMO) return demoDb.forms.find((f) => f.id === id) ?? null
  return unwrap(await supabase.from('forms').select('*').eq('id', id).maybeSingle()) as HubForm | null
}

export type FormInput = Omit<HubForm, 'id' | 'created_at' | 'response_count'>

export async function saveForm(input: FormInput, id?: string): Promise<HubForm> {
  const row = { ...input, slug: slugify(input.slug || input.title) }
  if (!row.slug) throw new ApiError('The form needs a title.')
  if (row.form_type === 'external' && !/^https:\/\//.test(row.external_url ?? '')) throw new ApiError('External forms need an https:// link.')
  if (row.form_type === 'internal' && row.fields.length === 0) throw new ApiError('Add at least one question.')
  if (row.opens_at && row.closes_at && new Date(row.opens_at) >= new Date(row.closes_at)) throw new ApiError('The closing date must be after the opening date.')
  if (row.form_type === 'internal') row.external_url = null
  if (IS_DEMO) {
    await demoDelay()
    if (demoDb.forms.some((f) => f.slug === row.slug && f.id !== id)) throw new ApiError('Another form already uses this URL slug.')
    if (id) {
      const f = demoDb.forms.find((x) => x.id === id)!
      Object.assign(f, row)
      return f
    }
    const f: HubForm = { ...row, id: uid(), created_at: new Date().toISOString() }
    demoDb.forms.unshift(f)
    return f
  }
  const res = id ? await supabase.from('forms').update(row).eq('id', id).select().single() : await supabase.from('forms').insert(row).select().single()
  if (res.error?.code === '23505') throw new ApiError('Another form already uses this URL slug.')
  return unwrap(res) as HubForm
}

export async function setFormPublished(id: string, is_published: boolean) {
  if (IS_DEMO) {
    const f = demoDb.forms.find((x) => x.id === id)
    if (f) f.is_published = is_published
    return
  }
  unwrap(await supabase.from('forms').update({ is_published }).eq('id', id))
}

/** Close a form now by setting its closing date to the current time. */
export async function closeFormNow(id: string) {
  const closes_at = new Date().toISOString()
  if (IS_DEMO) {
    const f = demoDb.forms.find((x) => x.id === id)
    if (f) {
      f.closes_at = closes_at
      if (f.opens_at && new Date(f.opens_at) >= new Date(closes_at)) f.opens_at = null
    }
    return
  }
  const form = await getFormById(id)
  const patch: Partial<HubForm> = { closes_at }
  if (form?.opens_at && new Date(form.opens_at) >= new Date(closes_at)) patch.opens_at = null
  unwrap(await supabase.from('forms').update(patch).eq('id', id))
}

export async function deleteForm(id: string) {
  if (IS_DEMO) {
    demoDb.forms = demoDb.forms.filter((f) => f.id !== id)
    demoDb.formResponses = demoDb.formResponses.filter((r) => r.form_id !== id)
    return
  }
  unwrap(await supabase.from('forms').delete().eq('id', id))
}

export async function listResponses(formId: string): Promise<FormResponse[]> {
  if (IS_DEMO) {
    await demoDelay()
    return demoDb.formResponses.filter((r) => r.form_id === formId)
  }
  return unwrap(await supabase.from('form_responses').select('*').eq('form_id', formId).order('created_at', { ascending: false })) as FormResponse[]
}

export async function deleteResponse(id: string) {
  if (IS_DEMO) {
    demoDb.formResponses = demoDb.formResponses.filter((r) => r.id !== id)
    return
  }
  unwrap(await supabase.from('form_responses').delete().eq('id', id))
}
