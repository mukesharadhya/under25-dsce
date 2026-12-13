import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { ArrowDown, ArrowLeft, ArrowUp, Plus, Trash } from 'lucide-react'
import { useToast } from '../../hooks/contexts'
import { getFormById, saveForm, type FormInput } from '../../services/forms'
import type { FormCategory, FormField, FormFieldType } from '../../types'
import { FORM_CATEGORY_LABELS } from '../../config/site'
import { AdminHeader, Panel, Toggle } from '../../components/admin/AdminUI'
import { Button } from '../../components/ui/Button'
import { Modal } from '../../components/ui/Modal'
import { ErrorState, SkeletonGrid } from '../../components/ui/States'
import { DynamicFormFields, useDynamicForm } from '../../components/forms/DynamicForm'
import { errorMessage, slugify, uid } from '../../lib/utils'

const FIELD_TYPES: Record<FormFieldType, string> = {
  short_text: 'Short text',
  long_text: 'Long text',
  email: 'Email',
  dropdown: 'Dropdown',
  multiple_choice: 'Multiple choice',
  checkboxes: 'Checkboxes',
}
const HAS_OPTIONS: FormFieldType[] = ['dropdown', 'multiple_choice', 'checkboxes']

/** ISO ↔ <input type="datetime-local"> (local time) */
const toLocal = (iso: string | null) => {
  if (!iso) return ''
  const d = new Date(iso)
  return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16)
}
const fromLocal = (v: string) => (v ? new Date(v).toISOString() : null)

const EMPTY: FormInput = {
  title: '',
  slug: '',
  description: '',
  category: 'event_registration',
  form_type: 'internal',
  external_url: '',
  fields: [{ id: uid().slice(0, 8), type: 'short_text', label: 'Your name', required: true }],
  is_published: false,
  opens_at: null,
  closes_at: null,
}

export default function FormEditor() {
  const { id } = useParams()
  const navigate = useNavigate()
  const toast = useToast()
  const [v, setV] = useState<FormInput | null>(id ? null : EMPTY)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState<string | null>(null)
  const [preview, setPreview] = useState(false)

  useEffect(() => {
    if (!id) return
    getFormById(id)
      .then((f) => {
        if (!f) return setLoadError('Form not found.')
        const { id: _i, created_at: _c, response_count: _r, ...rest } = f
        void _i
        void _c
        void _r
        setV({ ...rest, external_url: rest.external_url ?? '' })
      })
      .catch((e) => setLoadError(errorMessage(e)))
  }, [id])

  if (loadError) return <ErrorState message={loadError} />
  if (!v) return <SkeletonGrid count={3} />

  const set = <K extends keyof FormInput>(k: K, val: FormInput[K]) => setV({ ...v, [k]: val })
  const setField = (i: number, patch: Partial<FormField>) => set('fields', v.fields.map((f, j) => (j === i ? { ...f, ...patch } : f)))
  const moveField = (i: number, d: number) => {
    const j = i + d
    if (j < 0 || j >= v.fields.length) return
    const list = [...v.fields]
    ;[list[i], list[j]] = [list[j], list[i]]
    set('fields', list)
  }

  const save = async (e: React.FormEvent) => {
    e.preventDefault()
    setErr(null)
    const bad = v.fields.find((f) => !f.label.trim() || (HAS_OPTIONS.includes(f.type) && (f.options ?? []).filter(Boolean).length < 2))
    if (v.form_type === 'internal' && bad) return setErr(`Question "${bad.label || 'untitled'}" needs a label${HAS_OPTIONS.includes(bad.type) ? ' and at least 2 options' : ''}.`)
    setBusy(true)
    try {
      const cleaned: FormInput = {
        ...v,
        title: v.title.trim(),
        external_url: v.form_type === 'external' ? v.external_url?.trim() || null : null,
        fields: v.fields.map((f) => ({ ...f, label: f.label.trim(), options: HAS_OPTIONS.includes(f.type) ? (f.options ?? []).map((o) => o.trim()).filter(Boolean) : undefined })),
      }
      const saved = await saveForm(cleaned, id)
      toast('Form saved.', 'success')
      if (!id) navigate(`/admin/forms/${saved.id}`, { replace: true })
    } catch (e2) {
      setErr(errorMessage(e2))
    } finally {
      setBusy(false)
    }
  }

  return (
    <form onSubmit={save}>
      <Link to="/admin/forms" className="mb-4 inline-flex items-center gap-2 font-bold hover:text-volt">
        <ArrowLeft className="size-5" aria-hidden /> All forms
      </Link>
      <AdminHeader
        title={id ? 'Edit form' : 'New form'}
        actions={
          <>
            {v.form_type === 'internal' && (
              <Button tone="paper" onClick={() => setPreview(true)}>
                Preview
              </Button>
            )}
            <Button type="submit" tone="acid" disabled={busy}>
              {busy ? 'Saving…' : 'Save form'}
            </Button>
          </>
        }
      />

      <div className="grid gap-6 lg:grid-cols-[1fr_1.5fr]">
        <Panel title="Settings">
          <div className="grid gap-4">
            <div>
              <label htmlFor="f-title" className="label">
                Title
              </label>
              <input id="f-title" className="field" required maxLength={120} value={v.title} onChange={(e) => set('title', e.target.value)} />
            </div>
            <div>
              <label htmlFor="f-slug" className="label">
                URL slug
              </label>
              <input id="f-slug" className="field" placeholder={slugify(v.title) || 'auto-from-title'} value={v.slug} onChange={(e) => set('slug', e.target.value)} />
              <p className="mt-1 text-xs text-ink/60">/forms/{slugify(v.slug || v.title) || '…'}</p>
            </div>
            <div>
              <label htmlFor="f-desc" className="label">
                Short description
              </label>
              <textarea id="f-desc" rows={3} maxLength={1000} className="field" value={v.description} onChange={(e) => set('description', e.target.value)} />
            </div>
            <div>
              <label htmlFor="f-cat" className="label">
                Category
              </label>
              <select id="f-cat" className="field" value={v.category} onChange={(e) => set('category', e.target.value as FormCategory)}>
                {Object.entries(FORM_CATEGORY_LABELS).map(([k, l]) => (
                  <option key={k} value={k}>
                    {l}
                  </option>
                ))}
              </select>
            </div>
            <fieldset>
              <legend className="label">Form type</legend>
              <div className="flex gap-4">
                {(['internal', 'external'] as const).map((t) => (
                  <label key={t} className="flex items-center gap-2 font-bold">
                    <input type="radio" name="ftype" checked={v.form_type === t} onChange={() => set('form_type', t)} className="size-4 accent-volt" />
                    {t === 'internal' ? 'Built here' : 'Google Forms link'}
                  </label>
                ))}
              </div>
            </fieldset>
            {v.form_type === 'external' && (
              <div>
                <label htmlFor="f-url" className="label">
                  Google Form URL
                </label>
                <input id="f-url" type="url" className="field" placeholder="https://forms.gle/…" value={v.external_url ?? ''} onChange={(e) => set('external_url', e.target.value)} />
              </div>
            )}
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="f-open" className="label">
                  Opens
                </label>
                <input id="f-open" type="datetime-local" className="field" value={toLocal(v.opens_at)} onChange={(e) => set('opens_at', fromLocal(e.target.value))} />
              </div>
              <div>
                <label htmlFor="f-close" className="label">
                  Closes
                </label>
                <input id="f-close" type="datetime-local" className="field" value={toLocal(v.closes_at)} onChange={(e) => set('closes_at', fromLocal(e.target.value))} />
              </div>
            </div>
            <p className="-mt-2 text-xs text-ink/60">Leave blank for "open now" / "no deadline". Forms close automatically at the deadline.</p>
            <Toggle label="Published (visible on the Forms page)" checked={v.is_published} onChange={(c) => set('is_published', c)} />
          </div>
        </Panel>

        {v.form_type === 'internal' ? (
          <Panel title="Questions">
            <ol className="space-y-4">
              {v.fields.map((f, i) => (
                <li key={f.id} className="border-[3px] border-ink bg-paper p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="display text-sm">Q{i + 1}</span>
                    <div className="flex gap-1">
                      <button type="button" className="grid size-8 place-items-center border-2 border-ink bg-white disabled:opacity-30" onClick={() => moveField(i, -1)} disabled={i === 0} aria-label="Move question up">
                        <ArrowUp className="size-4" />
                      </button>
                      <button type="button" className="grid size-8 place-items-center border-2 border-ink bg-white disabled:opacity-30" onClick={() => moveField(i, 1)} disabled={i === v.fields.length - 1} aria-label="Move question down">
                        <ArrowDown className="size-4" />
                      </button>
                      <button type="button" className="grid size-8 place-items-center border-2 border-ink bg-white hover:bg-flare" onClick={() => set('fields', v.fields.filter((_, j) => j !== i))} aria-label="Remove question">
                        <Trash className="size-4" />
                      </button>
                    </div>
                  </div>
                  <div className="mt-3 grid gap-3 sm:grid-cols-[2fr_1fr]">
                    <label className="text-xs font-bold uppercase">
                      Question
                      <input className="field mt-1 !py-2" value={f.label} maxLength={200} onChange={(e) => setField(i, { label: e.target.value })} />
                    </label>
                    <label className="text-xs font-bold uppercase">
                      Type
                      <select className="field mt-1 !py-2" value={f.type} onChange={(e) => setField(i, { type: e.target.value as FormFieldType })}>
                        {Object.entries(FIELD_TYPES).map(([k, l]) => (
                          <option key={k} value={k}>
                            {l}
                          </option>
                        ))}
                      </select>
                    </label>
                  </div>
                  <label className="mt-3 block text-xs font-bold uppercase">
                    Help text (optional)
                    <input className="field mt-1 !py-2" value={f.help ?? ''} maxLength={200} onChange={(e) => setField(i, { help: e.target.value || undefined })} />
                  </label>
                  {HAS_OPTIONS.includes(f.type) && (
                    <label className="mt-3 block text-xs font-bold uppercase">
                      Options (one per line)
                      <textarea className="field mt-1 !py-2" rows={4} value={(f.options ?? []).join('\n')} onChange={(e) => setField(i, { options: e.target.value.split('\n') })} />
                    </label>
                  )}
                  <div className="mt-3">
                    <Toggle label="Required" checked={f.required} onChange={(c) => setField(i, { required: c })} />
                  </div>
                </li>
              ))}
            </ol>
            <Button tone="paper" className="mt-4" onClick={() => set('fields', [...v.fields, { id: uid().slice(0, 8), type: 'short_text', label: '', required: false }])}>
              <Plus className="size-5" aria-hidden /> Add question
            </Button>
          </Panel>
        ) : (
          <Panel title="External form">
            <p>Visitors will see this listing on the Forms page and be sent to your Google Form. Responses are collected in Google Forms.</p>
          </Panel>
        )}
      </div>

      {err && (
        <p role="alert" className="mt-6 border-[3px] border-ink bg-flare p-3 font-bold">
          {err}
        </p>
      )}

      <Modal open={preview} onClose={() => setPreview(false)} title={`Preview: ${v.title || 'Untitled form'}`} className="max-w-2xl">
        <PreviewForm fields={v.fields.filter((f) => f.label.trim())} />
      </Modal>
    </form>
  )
}

function PreviewForm({ fields }: { fields: FormField[] }) {
  const { answers, setAnswers, errors, validate } = useDynamicForm(fields)
  return (
    <div>
      <DynamicFormFields fields={fields.map((f) => ({ ...f, options: f.options?.filter(Boolean) }))} answers={answers} setAnswers={setAnswers} errors={errors} />
      <Button tone="acid" className="mt-6" onClick={() => validate()}>
        Test validation
      </Button>
    </div>
  )
}
