import { describe, expect, it } from 'vitest'
import { getFormStatus, safeUrl, slugify, toCSV } from '../src/lib/utils'
import { recruitmentSchema, STEP_FIELDS } from '../src/features/recruitment/schema'
import { validateFormAnswers, cleanAnswers } from '../src/features/forms/validate'
import type { FormField } from '../src/types'

const validApplication = {
  full_name: 'Test Student',
  email: 'Test.Student@Example.com',
  branch: 'Civil Engineering',
  academic_year: '2nd year',
  preferred_teams: ['Graphic Design'],
  motivation: 'I want to help make campus life more fun and creative.',
  skills: 'Design, photography and organising small events.',
  previous_experience: 'None yet',
  event_idea: 'A rooftop open mic night',
  portfolio_url: '',
  consent: true,
  website: '',
}

describe('recruitment schema', () => {
  it('accepts a valid application and normalises the email', () => {
    const r = recruitmentSchema.safeParse(validApplication)
    expect(r.success).toBe(true)
    if (r.success) expect(r.data.email).toBe('test.student@example.com')
  })

  it('rejects a bad email with a friendly message', () => {
    const r = recruitmentSchema.safeParse({ ...validApplication, email: 'not-an-email' })
    expect(r.success).toBe(false)
    expect(r.error?.issues[0].message).toMatch(/doesn't look right/)
  })

  it('requires at least one team', () => {
    const r = recruitmentSchema.safeParse({ ...validApplication, preferred_teams: [] })
    expect(r.success).toBe(false)
    expect(r.error?.issues[0].path).toEqual(['preferred_teams'])
  })

  it('requires consent', () => {
    expect(recruitmentSchema.safeParse({ ...validApplication, consent: false }).success).toBe(false)
  })

  it('rejects non-http portfolio links', () => {
    expect(recruitmentSchema.safeParse({ ...validApplication, portfolio_url: 'javascript:alert(1)' }).success).toBe(false)
    expect(recruitmentSchema.safeParse({ ...validApplication, portfolio_url: 'https://behance.net/me' }).success).toBe(true)
  })

  it('rejects filled honeypot', () => {
    expect(recruitmentSchema.safeParse({ ...validApplication, website: 'spam.biz' }).success).toBe(false)
  })

  it('covers every field in exactly one step', () => {
    const stepped = STEP_FIELDS.flat().sort()
    const all = Object.keys(recruitmentSchema.shape).filter((k) => k !== 'website').sort()
    expect(stepped).toEqual(all)
  })
})

describe('form builder validation', () => {
  const fields: FormField[] = [
    { id: 'a', type: 'short_text', label: 'Name', required: true },
    { id: 'b', type: 'email', label: 'Email', required: false },
    { id: 'c', type: 'dropdown', label: 'Vibe', required: true, options: ['Chill', 'Loud'] },
    { id: 'd', type: 'checkboxes', label: 'Help', required: true, options: ['X', 'Y'] },
  ]
  it('flags missing required fields and bad values', () => {
    const e = validateFormAnswers(fields, { a: '  ', b: 'nope', c: 'Other', d: [] })
    expect(Object.keys(e).sort()).toEqual(['a', 'b', 'c', 'd'])
  })
  it('passes valid answers and skips empty optional ones', () => {
    expect(validateFormAnswers(fields, { a: 'Sam', c: 'Chill', d: ['Y'] })).toEqual({})
  })
  it('rejects checkbox values that are not options', () => {
    expect(validateFormAnswers(fields, { a: 'Sam', c: 'Chill', d: ['Z'] })).toHaveProperty('d')
  })
  it('cleanAnswers drops unknown keys and trims', () => {
    expect(cleanAnswers(fields, { a: ' Sam ', zzz: 'evil' })).toEqual({ a: 'Sam' })
  })
})

describe('form open/close dates', () => {
  const now = new Date('2026-06-15T12:00:00Z')
  it('draft when unpublished', () => {
    expect(getFormStatus({ is_published: false, opens_at: null, closes_at: null }, now)).toBe('draft')
  })
  it('upcoming before opens_at', () => {
    expect(getFormStatus({ is_published: true, opens_at: '2026-06-20T00:00:00Z', closes_at: null }, now)).toBe('upcoming')
  })
  it('closes automatically after the deadline', () => {
    expect(getFormStatus({ is_published: true, opens_at: null, closes_at: '2026-06-15T11:59:59Z' }, now)).toBe('closed')
  })
  it('open in between', () => {
    expect(getFormStatus({ is_published: true, opens_at: '2026-06-01T00:00:00Z', closes_at: '2026-07-01T00:00:00Z' }, now)).toBe('open')
  })
})

describe('utils', () => {
  it('toCSV escapes quotes, commas, newlines and blocks formula injection', () => {
    const csv = toCSV([{ a: 'He said "hi", ok', b: '=HYPERLINK("x")', c: ['one', 'two'], d: 'line1\nline2' }])
    const [header, row] = csv.split('\r\n')
    expect(header).toBe('a,b,c,d')
    expect(row).toContain('"He said ""hi"", ok"')
    expect(row).toContain(`"'=HYPERLINK(""x"")"`)
    expect(row).toContain('one; two')
    expect(csv).toContain('"line1\nline2"')
  })
  it('slugify', () => {
    expect(slugify('  Open Mic Night — Vol. 2!! ')).toBe('open-mic-night-vol-2')
  })
  it('safeUrl only allows http(s)', () => {
    expect(safeUrl('javascript:alert(1)')).toBeNull()
    expect(safeUrl('https://instagram.com/x')).toBe('https://instagram.com/x')
    expect(safeUrl('not a url')).toBeNull()
  })
})
