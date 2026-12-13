import type { HubForm } from '../types'

/** Join class names, skipping falsy values. */
export function cn(...parts: (string | false | null | undefined)[]) {
  return parts.filter(Boolean).join(' ')
}

export function slugify(input: string) {
  return input
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80)
}

export function formatDate(iso: string | null | undefined, opts: Intl.DateTimeFormatOptions = { day: 'numeric', month: 'short', year: 'numeric' }) {
  if (!iso) return ''
  const d = new Date(iso.length === 10 ? iso + 'T00:00:00' : iso)
  if (Number.isNaN(d.getTime())) return ''
  return d.toLocaleDateString('en-IN', opts)
}

export function formatDateTime(iso: string | null | undefined) {
  if (!iso) return ''
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return ''
  return d.toLocaleString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit' })
}

/** A simple deterministic "random" number from a string, used for stable playful rotations. */
export function seeded(str: string, min = -4, max = 4) {
  let h = 0
  for (let i = 0; i < str.length; i++) h = (h * 31 + str.charCodeAt(i)) | 0
  const r = (Math.abs(h) % 1000) / 1000
  return min + r * (max - min)
}

export type FormStatus = 'draft' | 'upcoming' | 'open' | 'closed'

/** Works out whether a hub form is accepting responses right now. Deadlines close forms automatically. */
export function getFormStatus(form: Pick<HubForm, 'is_published' | 'opens_at' | 'closes_at'>, now = new Date()): FormStatus {
  if (!form.is_published) return 'draft'
  if (form.opens_at && new Date(form.opens_at) > now) return 'upcoming'
  if (form.closes_at && new Date(form.closes_at) <= now) return 'closed'
  return 'open'
}

/**
 * Converts rows into CSV text. Values that start with = + - @ are prefixed with a
 * quote so spreadsheet apps don't run them as formulas (CSV injection).
 */
export function toCSV(rows: Record<string, unknown>[], columns?: string[]) {
  const cols = columns ?? Array.from(new Set(rows.flatMap((r) => Object.keys(r))))
  const escape = (value: unknown) => {
    let s = Array.isArray(value) ? value.join('; ') : value == null ? '' : typeof value === 'object' ? JSON.stringify(value) : String(value)
    if (/^[=+\-@\t\r]/.test(s)) s = "'" + s
    return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s
  }
  return [cols.join(','), ...rows.map((r) => cols.map((c) => escape(r[c])).join(','))].join('\r\n')
}

export function downloadFile(filename: string, contents: string, type = 'text/csv;charset=utf-8') {
  // BOM so Excel opens UTF-8 correctly
  const blob = new Blob(['﻿' + contents], { type })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

/** Only allow http(s) links in user-provided URLs (blocks javascript: etc). */
export function safeUrl(url: string | null | undefined): string | null {
  if (!url) return null
  try {
    const u = new URL(url)
    return u.protocol === 'https:' || u.protocol === 'http:' ? u.toString() : null
  } catch {
    return null
  }
}

export function uid() {
  return crypto.randomUUID()
}

export function errorMessage(err: unknown): string {
  if (err instanceof Error) return err.message
  if (err && typeof err === 'object' && 'message' in err) return String((err as { message: unknown }).message)
  return 'Something went wrong.'
}
