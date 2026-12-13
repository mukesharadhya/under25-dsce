import type { ReactNode } from 'react'
import { LoaderCircle } from 'lucide-react'
import { cn } from '../../lib/utils'
import { Smiley } from './Doodles'
import { Button } from './Button'

export function Spinner({ label = 'Loading', className }: { label?: string; className?: string }) {
  return (
    <span role="status" className={cn('inline-flex items-center gap-2', className)}>
      <LoaderCircle className="size-5 animate-spin" aria-hidden />
      <span className="sr-only">{label}</span>
    </span>
  )
}

export function Skeleton({ className }: { className?: string }) {
  return <div aria-hidden className={cn('animate-pulse border-[3px] border-ink/15 bg-ink/10', className)} />
}

/** Loading placeholder for a whole page section. */
export function SkeletonGrid({ count = 6, className }: { count?: number; className?: string }) {
  return (
    <div role="status" aria-label="Loading" className={cn('grid grid-cols-2 gap-4 md:grid-cols-3', className)}>
      {Array.from({ length: count }).map((_, i) => (
        <Skeleton key={i} className={i % 3 === 0 ? 'h-64' : 'h-48'} />
      ))}
    </div>
  )
}

export function EmptyState({ title, children, action, className }: { title: string; children?: ReactNode; action?: ReactNode; className?: string }) {
  return (
    <div className={cn('notebook relative mx-auto max-w-xl border-[3px] border-dashed border-ink p-8 text-center', className)}>
      <Smiley className="mx-auto mb-3 size-14 -rotate-12 text-volt" />
      <h3 className="display text-2xl md:text-3xl">{title}</h3>
      {children && <div className="mt-3 text-ink/80">{children}</div>}
      {action && <div className="mt-6">{action}</div>}
    </div>
  )
}

export function ErrorState({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <div role="alert" className="brut mx-auto max-w-xl bg-flare p-6 text-ink">
      <p className="display text-2xl">Well, that didn't go to plan.</p>
      <p className="mt-2 font-medium">{message}</p>
      {onRetry && (
        <Button tone="paper" size="sm" className="mt-4" onClick={onRetry}>
          Try again
        </Button>
      )}
    </div>
  )
}
