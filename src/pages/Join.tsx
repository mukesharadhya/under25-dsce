import { useEffect, useRef, useState } from 'react'
import { useForm, Controller } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { AnimatePresence, motion } from 'motion/react'
import { ArrowLeft, ArrowRight, Pencil } from 'lucide-react'
import { Link } from 'react-router'
import { ACADEMIC_YEARS, BRANCHES } from '../config/site'
import { recruitmentSchema, STEP_FIELDS, type RecruitmentInput, type RecruitmentValues } from '../features/recruitment/schema'
import { useSettings } from '../hooks/contexts'
import { submitApplication } from '../services/recruitment'
import { ApiError } from '../services/base'
import { Field, ChoiceGroup, StepProgress } from '../components/forms/Field'
import { Button, ButtonLink, buttonClass } from '../components/ui/Button'
import { Sticker } from '../components/ui/Sticker'
import { ArrowDoodle, Burst, Smiley, StarDoodle } from '../components/ui/Doodles'
import { PageLoader } from '../layouts/PageLoader'
import { celebrate } from '../lib/confetti'
import { errorMessage, safeUrl } from '../lib/utils'

const STEPS = ["Let's get to know you", 'Find your thing', 'Tell us your story', 'The final stretch']

export default function Join() {
  const { settings, loaded } = useSettings()
  const [result, setResult] = useState<{ demo: boolean } | null>(null)

  if (!loaded) return <PageLoader />

  return (
    <div className="relative overflow-hidden px-4 pt-10 pb-24 md:px-6 md:pt-16">
      <Burst className="pointer-events-none absolute -top-16 -left-16 size-48 text-pop opacity-80" />
      <div className="relative mx-auto max-w-6xl">
        {result ? <Success demo={result.demo} /> : settings.recruitment_open ? <Intro /> : <Closed />}
        {!result && settings.recruitment_open && <RecruitmentForm teams={settings.recruitment_teams} onDone={setResult} />}
      </div>
    </div>
  )
}

function Intro() {
  return (
    <header className="mb-14 grid gap-8 md:grid-cols-[1.6fr_1fr] md:items-end">
      <div>
        <p className="hand text-3xl text-volt">oh hey, you made it →</p>
        <h1 className="display mt-2 text-[13vw] md:text-[7.5vw] xl:text-[7.5rem]">
          You look like
          <br />
          you <span className="marker [--marker:var(--color-pop)]">belong</span> here.
        </h1>
      </div>
      <div className="space-y-4 text-lg">
        <p>We're looking for curious minds, creative thinkers, enthusiastic organisers and people who simply want to make college life a little more interesting.</p>
        <p className="font-bold">You don't need to have everything figured out. Bring your ideas, your energy and yourself.</p>
        <p className="text-sm text-ink/65">Takes about 8 minutes. Nothing is saved until you hit submit at the end.</p>
      </div>
    </header>
  )
}

function Closed() {
  const { settings } = useSettings()
  const insta = safeUrl(settings.instagram_url)
  return (
    <section className="py-10 text-center md:py-20">
      <Smiley className="mx-auto size-24 -rotate-12 text-volt" />
      <h1 className="display mt-6 text-[12vw] md:text-[6.5vw]">
        The crew isn't
        <br />
        recruiting <span className="text-outline">right now.</span>
      </h1>
      <p className="mx-auto mt-6 max-w-lg text-xl">Follow our official social channels to stay updated about future opportunities.</p>
      <div className="mt-10 flex flex-wrap justify-center gap-4">
        {insta && (
          <a href={insta} target="_blank" rel="noreferrer" className={buttonClass('acid', 'lg')}>
            Follow on Instagram
          </a>
        )}
        <ButtonLink to="/forms" tone="paper" size="lg">
          See open forms
        </ButtonLink>
      </div>
    </section>
  )
}

function Success({ demo }: { demo: boolean }) {
  const ref = useRef<HTMLHeadingElement>(null)
  useEffect(() => {
    ref.current?.focus()
    celebrate()
  }, [])
  return (
    <section className="py-10 text-center md:py-20">
      {demo && (
        <p className="mx-auto mb-8 max-w-xl border-[3px] border-ink bg-flare p-3 font-bold">
          DEMO MODE: this application was NOT sent or stored anywhere permanent. Connect Supabase to accept real applications.
        </p>
      )}
      <motion.div initial={{ scale: 0, rotate: -30 }} animate={{ scale: 1, rotate: -8 }} transition={{ type: 'spring', stiffness: 200, damping: 12 }} className="inline-block">
        <Sticker text="APPLICATION RECEIVED" tone="acid" rotate={-8} shape="rect" className="!text-lg" />
      </motion.div>
      <h1 ref={ref} tabIndex={-1} className="display mt-8 text-[12vw] outline-none md:text-[6.5vw]">
        You're officially
        <br />
        on our <span className="inline-block rotate-2 bg-volt px-3 text-paper">radar.</span>
      </h1>
      <p className="mx-auto mt-6 max-w-lg text-xl">Your application has been received! Keep an eye on your email for updates from the team.</p>
      <p className="mx-auto mt-3 max-w-lg text-sm text-ink/65">Every application is read by real humans on the crew. Applying doesn't guarantee a spot, but it definitely gets you noticed.</p>
      <div className="mt-10">
        <ButtonLink to="/" tone="ink" size="lg">
          Back to the homepage
        </ButtonLink>
      </div>
    </section>
  )
}

function RecruitmentForm({ teams, onDone }: { teams: string[]; onDone: (r: { demo: boolean }) => void }) {
  const [step, setStep] = useState(0)
  const [submitting, setSubmitting] = useState(false)
  const [serverError, setServerError] = useState<string | null>(null)
  const submittedRef = useRef(false) // extra guard against double-submits
  const topRef = useRef<HTMLDivElement>(null)

  const {
    register,
    control,
    handleSubmit,
    trigger,
    getValues,
    formState: { errors },
  } = useForm<RecruitmentInput, unknown, RecruitmentValues>({
    resolver: zodResolver(recruitmentSchema),
    mode: 'onTouched',
    defaultValues: {
      full_name: '',
      email: '',
      branch: '',
      academic_year: '',
      preferred_teams: [],
      motivation: '',
      skills: '',
      previous_experience: '',
      event_idea: '',
      portfolio_url: '',
      consent: false,
      website: '',
    },
  })

  const goTo = (n: number) => {
    setStep(n)
    setServerError(null)
    requestAnimationFrame(() => topRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }))
  }

  const next = async () => {
    const ok = await trigger(STEP_FIELDS[step])
    if (ok) goTo(step + 1)
    else {
      // Move focus to the first invalid field
      requestAnimationFrame(() => document.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus())
    }
  }

  const onSubmit = async (values: RecruitmentValues) => {
    if (submittedRef.current || submitting) return
    setSubmitting(true)
    setServerError(null)
    try {
      const res = await submitApplication(values)
      submittedRef.current = true
      onDone(res)
    } catch (e) {
      setServerError(e instanceof ApiError && e.code === 'duplicate' ? e.message : errorMessage(e))
    } finally {
      setSubmitting(false)
    }
  }

  const v = getValues()

  return (
    <div ref={topRef} className="relative scroll-mt-28">
      <StarDoodle className="absolute -top-8 -right-2 size-12 text-volt md:-right-10" />
      <div className="brut-lg bg-paper p-5 md:p-10">
        <StepProgress steps={STEPS} current={step} />
        <form
          noValidate
          onSubmit={
            step < STEPS.length - 1
              ? (e) => {
                  // Enter on an early step = "Next", not submit
                  e.preventDefault()
                  void next()
                }
              : handleSubmit(onSubmit)
          }
        >
          {/* Honeypot: hidden from humans and screen readers */}
          <div aria-hidden className="absolute -left-[9999px] h-px w-px overflow-hidden">
            <label>
              Website <input tabIndex={-1} autoComplete="off" {...register('website')} />
            </label>
          </div>

          <AnimatePresence mode="wait">
            <motion.div key={step} initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -40 }} transition={{ duration: 0.25 }}>
              <h2 className="display mb-2 text-4xl md:text-5xl">{STEPS[step]}</h2>
              <p className="hand mb-8 text-2xl text-volt">{['the basics, nothing scary', 'pick as many as you like', 'no wrong answers, promise', 'check it, then send it'][step]}</p>

              {step === 0 && (
                <div className="grid gap-6 md:grid-cols-2">
                  <Field label="Full name" required error={errors.full_name?.message}>
                    {({ id, describedBy, invalid }) => <input id={id} className="field" autoComplete="name" aria-describedby={describedBy} aria-invalid={invalid} {...register('full_name')} />}
                  </Field>
                  <Field label="College email address" required error={errors.email?.message} help="We'll only use this to contact you about your application.">
                    {({ id, describedBy, invalid }) => <input id={id} type="email" inputMode="email" className="field" autoComplete="email" aria-describedby={describedBy} aria-invalid={invalid} {...register('email')} />}
                  </Field>
                  <Field label="Engineering branch" required error={errors.branch?.message}>
                    {({ id, describedBy, invalid }) => (
                      <select id={id} className="field" aria-describedby={describedBy} aria-invalid={invalid} {...register('branch')}>
                        <option value="">Choose your branch…</option>
                        {BRANCHES.map((b) => (
                          <option key={b}>{b}</option>
                        ))}
                      </select>
                    )}
                  </Field>
                  <Controller
                    control={control}
                    name="academic_year"
                    render={({ field }) => (
                      <ChoiceGroup legend="Current year" required options={ACADEMIC_YEARS} value={field.value} onChange={(val) => field.onChange(val)} error={errors.academic_year?.message} />
                    )}
                  />
                </div>
              )}

              {step === 1 && (
                <Controller
                  control={control}
                  name="preferred_teams"
                  render={({ field }) => (
                    <ChoiceGroup
                      legend="Which teams are you interested in?"
                      required
                      multiple
                      help="Not sure? Pick whatever sounds fun. You can explore once you're in."
                      options={teams}
                      value={field.value}
                      onChange={(val) => field.onChange(val)}
                      error={errors.preferred_teams?.message}
                    />
                  )}
                />
              )}

              {step === 2 && (
                <div className="grid gap-6">
                  {(
                    [
                      ['motivation', 'Why do you want to join Under25 DSCE?'],
                      ['skills', 'What skills or interests would you bring to the community?'],
                      ['previous_experience', 'Have you participated in any clubs, events or creative projects before?'],
                      ['event_idea', 'If you could organise any campus event, what would it be?'],
                    ] as const
                  ).map(([name, label]) => (
                    <Field key={name} label={label} required error={errors[name]?.message} help={name === 'previous_experience' ? "First time? Totally fine. Just say so." : undefined}>
                      {({ id, describedBy, invalid }) => <textarea id={id} rows={4} className="field resize-y" aria-describedby={describedBy} aria-invalid={invalid} {...register(name)} />}
                    </Field>
                  ))}
                  <Field label="Portfolio or project link" error={errors.portfolio_url?.message} help="Instagram, Behance, GitHub, Drive… anything that shows your stuff.">
                    {({ id, describedBy, invalid }) => <input id={id} type="url" inputMode="url" placeholder="https://" className="field" aria-describedby={describedBy} aria-invalid={invalid} {...register('portfolio_url')} />}
                  </Field>
                </div>
              )}

              {step === 3 && (
                <div className="space-y-8">
                  <dl className="grid gap-px border-[3px] border-ink bg-ink md:grid-cols-2">
                    {(
                      [
                        ['Name', v.full_name, 0],
                        ['Email', v.email, 0],
                        ['Branch', v.branch, 0],
                        ['Year', v.academic_year, 0],
                        ['Teams', v.preferred_teams.join(', '), 1],
                        ['Why join', v.motivation, 2],
                        ['Skills & interests', v.skills, 2],
                        ['Previous experience', v.previous_experience, 2],
                        ['Dream event', v.event_idea, 2],
                        ['Portfolio', v.portfolio_url || 'n/a', 2],
                      ] as const
                    ).map(([k, val, s]) => (
                      <div key={k} className="group relative bg-white p-4">
                        <dt className="display text-xs text-volt">{k}</dt>
                        <dd className="mt-1 break-words whitespace-pre-line">{val}</dd>
                        <button type="button" onClick={() => goTo(s)} className="absolute top-3 right-3 inline-flex items-center gap-1 text-xs font-bold underline" aria-label={`Edit ${k}`}>
                          <Pencil className="size-3" aria-hidden /> Edit
                        </button>
                      </div>
                    ))}
                  </dl>
                  <Controller
                    control={control}
                    name="consent"
                    render={({ field }) => (
                      <div>
                        <label className="flex cursor-pointer items-start gap-3 border-[3px] border-ink bg-acid/40 p-4">
                          <input type="checkbox" className="mt-1 size-5 shrink-0 accent-volt" checked={field.value} onChange={(e) => field.onChange(e.target.checked)} onBlur={field.onBlur} aria-invalid={Boolean(errors.consent)} />
                          <span>
                            I agree that the information I've submitted will only be used by authorised Under25 DSCE team members for recruitment purposes. It won't be shared publicly, and I can ask for it to be deleted at any time (see{' '}
                            <Link to="/privacy" className="font-bold underline" target="_blank">
                              privacy
                            </Link>
                            ).
                          </span>
                        </label>
                        {errors.consent && (
                          <p role="alert" className="mt-2 inline-block bg-flare px-2 py-1 text-sm font-bold">
                            ✗ {errors.consent.message}
                          </p>
                        )}
                      </div>
                    )}
                  />
                </div>
              )}
            </motion.div>
          </AnimatePresence>

          {serverError && (
            <div role="alert" className="mt-8 border-[3px] border-ink bg-flare p-4 font-bold">
              {serverError}
            </div>
          )}

          <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t-[3px] border-dashed border-ink/30 pt-6">
            {step > 0 ? (
              <Button tone="paper" onClick={() => goTo(step - 1)} disabled={submitting}>
                <ArrowLeft className="size-5" aria-hidden /> Back
              </Button>
            ) : (
              <span />
            )}
            {step < STEPS.length - 1 ? (
              <Button tone="ink" onClick={next}>
                Next <ArrowRight className="size-5" aria-hidden />
              </Button>
            ) : (
              <div className="relative">
                <ArrowDoodle className="absolute -top-14 -left-24 hidden w-24 text-volt md:block" />
                <Button type="submit" tone="acid" size="lg" disabled={submitting} aria-busy={submitting}>
                  {submitting ? 'Sending it…' : "Let's make it happen."}
                </Button>
              </div>
            )}
          </div>
        </form>
      </div>
    </div>
  )
}
