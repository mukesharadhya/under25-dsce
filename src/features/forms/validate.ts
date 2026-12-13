import type { FormField } from '../../types'

export type FormAnswers = Record<string, string | string[]>

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

/**
 * Validates answers for a hub form built with the form builder.
 * Mirrors the server-side checks in `submit_form_response` (SQL).
 * Returns a map of fieldId → error message.
 */
export function validateFormAnswers(fields: FormField[], answers: FormAnswers): Record<string, string> {
  const errors: Record<string, string> = {}
  for (const f of fields) {
    const raw = answers[f.id]
    const isEmpty = raw == null || (Array.isArray(raw) ? raw.length === 0 : raw.trim() === '')
    if (isEmpty) {
      if (f.required) errors[f.id] = f.type === 'checkboxes' ? 'Pick at least one option.' : 'This one is required.'
      continue
    }
    if (f.type === 'email' && typeof raw === 'string' && !EMAIL_RE.test(raw.trim())) {
      errors[f.id] = "That email doesn't look right."
    }
    if ((f.type === 'short_text' || f.type === 'email') && typeof raw === 'string' && raw.length > 300) {
      errors[f.id] = 'Keep it under 300 characters.'
    }
    if (f.type === 'long_text' && typeof raw === 'string' && raw.length > 3000) {
      errors[f.id] = 'Keep it under 3,000 characters.'
    }
    if ((f.type === 'dropdown' || f.type === 'multiple_choice') && typeof raw === 'string' && !f.options?.includes(raw)) {
      errors[f.id] = 'Pick one of the options.'
    }
    if (f.type === 'checkboxes' && Array.isArray(raw) && raw.some((v) => !f.options?.includes(v))) {
      errors[f.id] = 'Pick from the listed options.'
    }
  }
  return errors
}

/** Strip answers down to known fields only and trim strings. */
export function cleanAnswers(fields: FormField[], answers: FormAnswers): FormAnswers {
  const out: FormAnswers = {}
  for (const f of fields) {
    const v = answers[f.id]
    if (v == null) continue
    out[f.id] = Array.isArray(v) ? v : v.trim()
  }
  return out
}
