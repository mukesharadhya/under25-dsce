// These run against DEMO MODE (no Supabase env vars in tests), exercising
// the same service functions the UI calls. They do NOT test the real backend.
import { describe, expect, it } from 'vitest'
import { IS_DEMO } from '../src/lib/supabase'
import { demoDb } from '../src/lib/demoData'
import { submitApplication, listApplications, updateApplication, deleteApplication } from '../src/services/recruitment'
import { listAlbums, getAlbumBySlug, listImages, createAlbum, deleteAlbum } from '../src/services/gallery'
import { listPublicForms, submitFormResponse, saveForm } from '../src/services/forms'
import { saveSetting } from '../src/services/content'
import { ApiError } from '../src/services/base'

const app = {
  full_name: 'Demo Tester',
  email: 'demo.tester@example.com',
  branch: 'Civil Engineering',
  academic_year: '1st year',
  preferred_teams: ['Social Media'],
  motivation: 'Long enough motivation text for the test.',
  skills: 'Long enough skills text for the test case.',
  previous_experience: 'None',
  event_idea: 'Campus film night',
  portfolio_url: '',
  consent: true,
  website: '',
}

describe('demo mode services', () => {
  it('runs in demo mode without env vars', () => {
    expect(IS_DEMO).toBe(true)
  })

  it('submits an application, flags it as demo, and blocks duplicates', async () => {
    const res = await submitApplication(app)
    expect(res.demo).toBe(true)
    await expect(submitApplication(app)).rejects.toMatchObject({ code: 'duplicate' })
    const list = await listApplications()
    const mine = list.find((a) => a.email === app.email)!
    expect(mine.status).toBe('new')
    await updateApplication(mine.id, { status: 'shortlisted', review_notes: 'great energy' })
    expect((await listApplications()).find((a) => a.id === mine.id)?.status).toBe('shortlisted')
    await deleteApplication(mine.id)
    expect((await listApplications()).some((a) => a.id === mine.id)).toBe(false)
  })

  it('refuses applications when recruitment is closed', async () => {
    await saveSetting('recruitment_open', false)
    await expect(submitApplication({ ...app, email: 'other@example.com' })).rejects.toBeInstanceOf(ApiError)
    await saveSetting('recruitment_open', true)
  })

  it('hides unpublished albums publicly', async () => {
    const pub = await listAlbums()
    const all = await listAlbums({ includeUnpublished: true })
    expect(all.length).toBeGreaterThan(pub.length)
    expect(pub.every((a) => a.is_published)).toBe(true)
    expect(await getAlbumBySlug('sample-draft-album')).toBeNull()
  })

  it('paginates album images', async () => {
    const [first] = await listAlbums()
    const page = await listImages(first.id, 0, 3)
    expect(page.images).toHaveLength(3)
    expect(page.total).toBeGreaterThan(3)
  })

  it('creates and deletes an album with a unique slug', async () => {
    const a = await createAlbum({ title: 'Test Album', description: '', category: 'Other', event_date: '2026-01-01', is_published: false, is_featured: false })
    expect(a.slug).toBe('test-album')
    await expect(createAlbum({ title: 'Test Album', description: '', category: 'Other', event_date: '2026-01-01', is_published: false, is_featured: false })).rejects.toBeInstanceOf(ApiError)
    await deleteAlbum(a.id)
    expect(demoDb.events.some((e) => e.id === a.id)).toBe(false)
  })

  it('rejects responses to closed forms and accepts open ones', async () => {
    const forms = await listPublicForms()
    const closed = forms.find((f) => f.slug === 'open-mic-feedback')!
    await expect(submitFormResponse(closed, { f1: 'Iconic' })).rejects.toMatchObject({ code: 'closed' })
    const open = forms.find((f) => f.slug === 'event-idea-drop-box')!
    await expect(submitFormResponse(open, { f1: '' })).rejects.toMatchObject({ code: 'invalid' })
    const res = await submitFormResponse(open, { f1: 'Silent disco', f2: 'Headphones everywhere', f3: 'Loud' })
    expect(res.demo).toBe(true)
  })

  it('form builder validates external links and date order', async () => {
    const base = { title: 'X', slug: '', description: '', category: 'survey' as const, fields: [], is_published: false, opens_at: null, closes_at: null }
    await expect(saveForm({ ...base, form_type: 'external', external_url: 'http://insecure.example' })).rejects.toBeInstanceOf(ApiError)
    await expect(saveForm({ ...base, form_type: 'internal', external_url: null })).rejects.toThrow(/at least one question/)
    await expect(
      saveForm({ ...base, form_type: 'external', external_url: 'https://forms.gle/x', opens_at: '2026-02-01T00:00:00Z', closes_at: '2026-01-01T00:00:00Z' }),
    ).rejects.toThrow(/closing date/)
  })
})
