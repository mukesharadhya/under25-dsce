import type { ReactNode } from 'react'
import { cn } from '../../lib/utils'

/** Page heading used across the admin dashboard. */
export function AdminHeader({ title, sub, actions }: { title: string; sub?: ReactNode; actions?: ReactNode }) {
  return (
    <div className="mb-8 flex flex-col justify-between gap-4 border-b-[3px] border-ink pb-6 md:flex-row md:items-end">
      <div>
        <h1 className="display text-4xl md:text-5xl">{title}</h1>
        {sub && <p className="mt-2 text-ink/70">{sub}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-3">{actions}</div>}
    </div>
  )
}

export function Panel({ children, className, title }: { children: ReactNode; className?: string; title?: string }) {
  return (
    <section className={cn('brut bg-white p-5 md:p-6', className)}>
      {title && <h2 className="display mb-4 text-xl">{title}</h2>}
      {children}
    </section>
  )
}

export type Column<T> = { key: string; header: string; render: (row: T) => ReactNode; className?: string }

/** Simple, readable, responsive admin table (scrolls horizontally on small screens). */
export function AdminTable<T extends { id: string }>({ rows, columns, onRowClick, empty = 'Nothing here yet.', caption }: { rows: T[]; columns: Column<T>[]; onRowClick?: (row: T) => void; empty?: string; caption: string }) {
  return (
    <div className="overflow-x-auto border-[3px] border-ink bg-white">
      <table className="w-full min-w-[640px] border-collapse text-left text-sm">
        <caption className="sr-only">{caption}</caption>
        <thead className="bg-ink text-paper">
          <tr>
            {columns.map((c) => (
              <th key={c.key} scope="col" className={cn('px-4 py-3 font-bold tracking-wide uppercase', c.className)}>
                {c.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.length === 0 && (
            <tr>
              <td colSpan={columns.length} className="px-4 py-10 text-center text-ink/60">
                {empty}
              </td>
            </tr>
          )}
          {rows.map((r) => (
            <tr key={r.id} className={cn('border-t-2 border-ink/10 align-top', onRowClick && 'cursor-pointer hover:bg-acid/30')} onClick={onRowClick ? () => onRowClick(r) : undefined}>
              {columns.map((c) => (
                <td key={c.key} className={cn('px-4 py-3', c.className)}>
                  {c.render(r)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export function Toggle({ checked, onChange, label, disabled }: { checked: boolean; onChange: (v: boolean) => void; label: string; disabled?: boolean }) {
  return (
    <label className="inline-flex cursor-pointer items-center gap-3 font-bold select-none">
      <input type="checkbox" role="switch" className="peer sr-only" checked={checked} disabled={disabled} onChange={(e) => onChange(e.target.checked)} />
      <span className="relative h-7 w-12 border-[3px] border-ink bg-paper-dark transition-colors peer-checked:bg-acid peer-focus-visible:outline-3 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-volt peer-disabled:opacity-50 after:absolute after:top-0.5 after:left-0.5 after:size-4 after:bg-ink after:transition-transform peer-checked:after:translate-x-5" />
      {label}
    </label>
  )
}

export function Badge({ children, tone = 'paper' }: { children: ReactNode; tone?: 'acid' | 'pop' | 'flare' | 'paper' | 'ink' | 'volt' }) {
  const t = { acid: 'bg-acid', pop: 'bg-pop', flare: 'bg-flare', paper: 'bg-paper', ink: 'bg-ink text-paper', volt: 'bg-volt text-paper' }[tone]
  return <span className={cn('inline-block border-2 border-ink px-2 py-0.5 text-xs font-bold whitespace-nowrap uppercase', t)}>{children}</span>
}
