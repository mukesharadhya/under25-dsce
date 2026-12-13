import { cn } from '../../lib/utils'

/**
 * Temporary wordmark, laid out in one row: [U25] UNDER25 [DSCE].
 * When the official Under25 DSCE logo is supplied, drop it in /src/assets
 * and render an <img> here instead. Every page uses this component.
 */
export function Logo({ className, inverted }: { className?: string; inverted?: boolean }) {
  return (
    <span className={cn('inline-flex items-center gap-2 leading-none whitespace-nowrap', className)}>
      <span className={cn('display inline-block -rotate-3 border-[3px] border-ink px-1.5 py-1 text-lg md:text-2xl', inverted ? 'bg-acid text-ink' : 'bg-ink text-acid')}>U25</span>
      <span className="display text-xl md:text-3xl">UNDER25</span>
      <span className={cn('display inline-block rotate-2 border-[3px] border-ink px-2 py-1 text-lg tracking-wider md:text-2xl', inverted ? 'bg-acid text-ink' : 'bg-volt text-paper')}>DSCE</span>
    </span>
  )
}
