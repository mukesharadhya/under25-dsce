import { useEffect, useRef, useState } from 'react'
import { Link, useParams } from 'react-router'
import { ArrowLeft, ArrowUpRight } from 'lucide-react'
import { useAsync } from '../hooks/useAsync'
import { getFormBySlug, submitFormResponse } from '../services/forms'
import { DynamicFormFields, useDynamicForm } from '../components/forms/DynamicForm'
import { Button, ButtonLink, buttonClass } from '../components/ui/Button'
import { EmptyState, ErrorState, SkeletonGrid } from '../components/ui/States'
import { FORM_CATEGORY_LABELS } from '../config/site'
import { errorMessage, formatDateTime, getFormStatus, safeUrl } from '../lib/utils'
import { burst } from '../lib/confetti'
import type { HubForm } from '../types'

export default function FormPage() {
  const { slug = '' } = useParams()
  const { data: form, loading, error, reload } = useAsync(() => getFormBySlug(slug), [slug])

  if (loading)
    return (
      <div className="mx-auto max-w-3xl px-4 py-16">
        <SkeletonGrid count={2} />
      </div>
    )
  if (error)
    return (
      <div className="px-4 py-24">
        <ErrorState message={error} onRetry={reload} />
      </div>
    )
  if (!form)
    return (
      <div className="px-4 py-24">
        <EmptyState title="Form not found" action={<ButtonLink to="/forms">Back to forms</ButtonLink>}>
          This form doesn't exist or isn't published.
        </EmptyState>
      </div>
    )
  return <FormView form={form} />
}

function FormView({ form }: { form: HubForm }) {
  const status = getFormStatus(form)
  const { answers, setAnswers, errors, validate } = useDynamicForm(form.fields)
  const [busy, setBusy] = useState(false)
  const [done, setDone] = useState<{ demo: boolean } | null>(null)
  const [serverError, setServerError] = useState<string | null>(null)
  const doneRef = useRef<HTMLHeadingElement>(null)
  const external = safeUrl(form.external_url)

  useEffect(() => {
    if (done) doneRef.current?.focus()
  }, [done])

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (busy || done) return
    setServerError(null)
    if (!validate()) {
      requestAnimationFrame(() => document.querySelector<HTMLElement>('[aria-invalid="true"] input, [aria-invalid="true"]')?.focus())
      return
    }
    setBusy(true)
    try {
      setDone(await submitFormResponse(form, answers))
      burst()
    } catch (err) {
      setServerError(errorMessage(err))
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="px-4 pt-8 pb-24 md:px-6 md:pt-12">
      <div className="mx-auto max-w-3xl">
        <Link to="/forms" className="inline-flex items-center gap-2 font-bold hover:text-volt">
          <ArrowLeft className="size-5" aria-hidden /> All forms
        </Link>
        <header className="mt-6 mb-10">
          <p className="display text-sm">
            <span className="bg-volt px-2 py-1 text-paper">{FORM_CATEGORY_LABELS[form.category]}</span>
          </p>
          <h1 className="display mt-4 text-5xl md:text-7xl">{form.title}</h1>
          {form.description && <p className="mt-4 text-lg">{form.description}</p>}
          {form.closes_at && status === 'open' && <p className="hand mt-3 text-2xl text-flare">closes {formatDateTime(form.closes_at)}</p>}
        </header>

        {status === 'upcoming' && (
          <EmptyState title="Not open yet">This form opens {formatDateTime(form.opens_at)}. Set a reminder!</EmptyState>
        )}
        {status === 'closed' && (
          <EmptyState title="This one's closed" action={<ButtonLink to="/forms">See other forms</ButtonLink>}>
            The deadline passed on {formatDateTime(form.closes_at)}.
          </EmptyState>
        )}

        {status === 'open' && form.form_type === 'external' && external && (
          <div className="brut bg-acid p-8 text-center">
            <p className="text-lg">This form is hosted on Google Forms.</p>
            <a href={external} target="_blank" rel="noreferrer" className={buttonClass('ink', 'lg', 'mt-6')}>
              Open the form <ArrowUpRight className="size-5" aria-hidden />
            </a>
          </div>
        )}

        {status === 'open' && form.form_type === 'internal' && (
          <>
            {done ? (
              <div className="brut-lg bg-acid p-8 text-center md:p-12">
                {done.demo && <p className="mb-4 bg-flare p-2 font-bold">DEMO MODE: your answers were NOT stored anywhere permanent.</p>}
                <h2 ref={doneRef} tabIndex={-1} className="display text-5xl outline-none">
                  Got it. Thank you!
                </h2>
                <p className="mt-4 text-lg">Your response has been recorded.</p>
                <ButtonLink to="/forms" tone="ink" className="mt-8">
                  Back to forms
                </ButtonLink>
              </div>
            ) : (
              <form onSubmit={submit} noValidate className="brut-lg bg-paper p-5 md:p-10">
                <DynamicFormFields fields={form.fields} answers={answers} setAnswers={setAnswers} errors={errors} />
                {serverError && (
                  <p role="alert" className="mt-6 border-[3px] border-ink bg-flare p-3 font-bold">
                    {serverError}
                  </p>
                )}
                <p className="mt-8 text-sm text-ink/65">Responses are only visible to authorised Under25 DSCE team members.</p>
                <Button type="submit" tone="acid" size="lg" className="mt-4" disabled={busy} aria-busy={busy}>
                  {busy ? 'Sending…' : 'Submit'}
                </Button>
              </form>
            )}
          </>
        )}
      </div>
    </div>
  )
}
