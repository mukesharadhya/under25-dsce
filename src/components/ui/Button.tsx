import { Link, type LinkProps } from 'react-router'
import type { ButtonHTMLAttributes, ReactNode } from 'react'
import { cn } from '../../lib/utils'

export type Tone = 'acid' | 'ink' | 'paper' | 'volt' | 'pop' | 'flare'
type Size = 'sm' | 'md' | 'lg'

const tones: Record<Tone, string> = {
  acid: 'bg-acid text-ink',
  ink: 'bg-ink text-paper',
  paper: 'bg-paper text-ink',
  volt: 'bg-volt text-paper',
  pop: 'bg-pop text-ink',
  flare: 'bg-flare text-ink',
}
const sizes: Record<Size, string> = {
  sm: 'px-3 py-2 text-sm',
  md: 'px-5 py-3 text-base',
  lg: 'px-7 py-4 text-lg md:text-xl',
}

/** Shared look: chunky outline, hard shadow, "press down" on click. */
export function buttonClass(tone: Tone = 'acid', size: Size = 'md', extra?: string) {
  return cn(
    'inline-flex min-h-11 select-none items-center justify-center gap-2 border-[3px] border-ink font-display uppercase tracking-wide',
    'shadow-[4px_4px_0_0_var(--color-ink)] transition-[transform,box-shadow] duration-100',
    'hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-[6px_6px_0_0_var(--color-ink)]',
    'active:translate-x-1 active:translate-y-1 active:shadow-none',
    'disabled:pointer-events-none disabled:opacity-50',
    tones[tone],
    sizes[size],
    extra,
  )
}

type BtnProps = ButtonHTMLAttributes<HTMLButtonElement> & { tone?: Tone; size?: Size; children: ReactNode }
export function Button({ tone, size, className, type = 'button', ...rest }: BtnProps) {
  return <button type={type} className={buttonClass(tone, size, className)} {...rest} />
}

type LinkBtnProps = LinkProps & { tone?: Tone; size?: Size }
export function ButtonLink({ tone, size, className, ...rest }: LinkBtnProps) {
  return <Link className={buttonClass(tone, size, typeof className === 'string' ? className : undefined)} {...rest} />
}
