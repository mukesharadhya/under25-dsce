import { useId, type ReactNode } from 'react'
import { motion } from 'motion/react'
import { cn } from '../../lib/utils'

type FieldProps = {
  label: string
  error?: string
  help?: ReactNode
  required?: boolean
  children: (ids: { id: string; describedBy?: string; invalid: boolean }) => ReactNode
  className?: string
}

/** Label + control + help text + friendly error, wired up with aria attributes. */
export function Field({ label, error, help, required, children, className }: FieldProps) {
  const id = useId()
  const helpId = help ? `${id}-help` : undefined
  const errId = error ? `${id}-err` : undefined
  return (
    <div className={className}>
      <label htmlFor={id} className="label">
        {label} {required ? <span aria-hidden className="text-flare">*</span> : <span className="font-normal normal-case text-ink/60">(optional)</span>}
      </label>
      {children({ id, describedBy: [helpId, errId].filter(Boolean).join(' ') || undefined, invalid: Boolean(error) })}
      {help && (
        <p id={helpId} className="mt-1.5 text-sm text-ink/65">
          {help}
        </p>
      )}
      <FieldError id={errId} error={error} />
    </div>
  )
}

export function FieldError({ id, error }: { id?: string; error?: string }) {
  if (!error) return null
  return (
    <motion.p id={id} initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} className="mt-2 inline-flex items-center gap-1.5 bg-flare px-2 py-1 text-sm font-bold text-ink" role="alert">
      <span aria-hidden>✗</span> {error}
    </motion.p>
  )
}

/** A group of checkboxes/radios styled as chunky toggle chips. */
export function ChoiceGroup({
  legend,
  options,
  value,
  onChange,
  multiple,
  error,
  required,
  help,
}: {
  legend: string
  options: string[]
  value: string[] | string
  onChange: (v: string[] | string) => void
  multiple?: boolean
  error?: string
  required?: boolean
  help?: string
}) {
  const id = useId()
  const selected = Array.isArray(value) ? value : value ? [value] : []
  return (
    <fieldset aria-describedby={error ? `${id}-err` : undefined} aria-invalid={error ? true : undefined}>
      <legend className="label">
        {legend} {required ? <span aria-hidden className="text-flare">*</span> : <span className="font-normal normal-case text-ink/60">(optional)</span>}
      </legend>
      {help && <p className="-mt-1 mb-3 text-sm text-ink/65">{help}</p>}
      <div className="flex flex-wrap gap-2.5">
        {options.map((opt, i) => {
          const on = selected.includes(opt)
          return (
            <label
              key={opt}
              className={cn(
                'flex min-h-11 cursor-pointer items-center gap-2 border-[3px] border-ink px-3 py-2 font-bold transition-all select-none has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-volt',
                on ? 'bg-ink text-acid shadow-none' : 'bg-white shadow-[3px_3px_0_0_var(--color-ink)] hover:-translate-y-0.5',
              )}
              style={{ rotate: on ? `${i % 2 ? 1.5 : -1.5}deg` : undefined }}
            >
              <input
                type={multiple ? 'checkbox' : 'radio'}
                name={id}
                className="sr-only"
                checked={on}
                onChange={() => {
                  if (multiple) onChange(on ? selected.filter((s) => s !== opt) : [...selected, opt])
                  else onChange(opt)
                }}
              />
              <span aria-hidden className={cn('grid size-5 place-items-center border-2', on ? 'border-acid' : 'border-ink', multiple ? '' : 'rounded-full')}>
                {on && <span className={cn('size-2.5 bg-acid', multiple ? '' : 'rounded-full')} />}
              </span>
              {opt}
            </label>
          )
        })}
      </div>
      <FieldError id={`${id}-err`} error={error} />
    </fieldset>
  )
}

export function StepProgress({ steps, current }: { steps: string[]; current: number }) {
  return (
    <nav aria-label="Application progress" className="mb-10">
      <p className="sr-only" aria-live="polite">
        Step {current + 1} of {steps.length}: {steps[current]}
      </p>
      <ol className="flex items-center gap-1.5 md:gap-3">
        {steps.map((s, i) => {
          const done = i < current
          const active = i === current
          return (
            <li key={s} className="flex flex-1 flex-col gap-2" aria-current={active ? 'step' : undefined}>
              <div className="h-4 border-[3px] border-ink bg-white">
                <motion.div className="h-full bg-volt" initial={false} animate={{ width: done ? '100%' : active ? '50%' : '0%' }} transition={{ duration: 0.4 }} />
              </div>
              <span className={cn('hidden text-xs font-bold uppercase md:block', active ? 'text-volt' : done ? 'text-ink' : 'text-ink/45')}>
                {i + 1}. {s}
              </span>
            </li>
          )
        })}
      </ol>
    </nav>
  )
}
