import { useState } from 'react'
import type { FormField } from '../../types'
import { validateFormAnswers, type FormAnswers } from '../../features/forms/validate'
import { ChoiceGroup, Field } from './Field'

/**
 * Renders a form-builder form (short text, long text, email, dropdown,
 * multiple choice, checkboxes). Controlled; validation shared with the server rules.
 */
export function DynamicFormFields({ fields, answers, setAnswers, errors }: { fields: FormField[]; answers: FormAnswers; setAnswers: (a: FormAnswers) => void; errors: Record<string, string> }) {
  const set = (id: string, v: string | string[]) => setAnswers({ ...answers, [id]: v })
  return (
    <div className="grid gap-7">
      {fields.map((f) => {
        const err = errors[f.id]
        if (f.type === 'multiple_choice' || f.type === 'checkboxes') {
          return (
            <ChoiceGroup
              key={f.id}
              legend={f.label}
              help={f.help}
              required={f.required}
              multiple={f.type === 'checkboxes'}
              options={f.options ?? []}
              value={answers[f.id] ?? (f.type === 'checkboxes' ? [] : '')}
              onChange={(v) => set(f.id, v)}
              error={err}
            />
          )
        }
        return (
          <Field key={f.id} label={f.label} required={f.required} help={f.help} error={err}>
            {({ id, describedBy, invalid }) => {
              const common = { id, 'aria-describedby': describedBy, 'aria-invalid': invalid, className: 'field', value: (answers[f.id] as string) ?? '' }
              if (f.type === 'long_text') return <textarea {...common} rows={5} maxLength={3000} onChange={(e) => set(f.id, e.target.value)} />
              if (f.type === 'dropdown')
                return (
                  <select {...common} onChange={(e) => set(f.id, e.target.value)}>
                    <option value="">Choose…</option>
                    {(f.options ?? []).map((o) => (
                      <option key={o}>{o}</option>
                    ))}
                  </select>
                )
              return <input {...common} type={f.type === 'email' ? 'email' : 'text'} maxLength={300} autoComplete={f.type === 'email' ? 'email' : undefined} onChange={(e) => set(f.id, e.target.value)} />
            }}
          </Field>
        )
      })}
    </div>
  )
}

export function useDynamicForm(fields: FormField[]) {
  const [answers, setAnswers] = useState<FormAnswers>({})
  const [errors, setErrors] = useState<Record<string, string>>({})
  const validate = () => {
    const e = validateFormAnswers(fields, answers)
    setErrors(e)
    return Object.keys(e).length === 0
  }
  return { answers, setAnswers, errors, validate }
}
