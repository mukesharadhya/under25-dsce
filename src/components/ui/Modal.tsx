import { useEffect, useId, useRef, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { X } from 'lucide-react'
import { Button } from './Button'
import { cn } from '../../lib/utils'

const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'

/** Keeps keyboard focus inside `ref` while open, restores focus on close, closes on Escape. */
export function useFocusTrap(open: boolean, ref: React.RefObject<HTMLElement | null>, onClose: () => void) {
  const onCloseRef = useRef(onClose)
  useEffect(() => {
    onCloseRef.current = onClose
  })
  useEffect(() => {
    if (!open) return
    const prev = document.activeElement as HTMLElement | null
    const el = ref.current
    const first = el?.querySelector<HTMLElement>('[data-autofocus]') ?? el?.querySelector<HTMLElement>(FOCUSABLE)
    first?.focus()
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation()
        onCloseRef.current()
      }
      if (e.key === 'Tab' && el) {
        const nodes = Array.from(el.querySelectorAll<HTMLElement>(FOCUSABLE)).filter((n) => n.offsetParent !== null)
        if (!nodes.length) return
        const [f, l] = [nodes[0], nodes[nodes.length - 1]]
        if (e.shiftKey && document.activeElement === f) {
          e.preventDefault()
          l.focus()
        } else if (!e.shiftKey && document.activeElement === l) {
          e.preventDefault()
          f.focus()
        }
      }
    }
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = prevOverflow
      prev?.focus?.()
    }
  }, [open, ref])
}

export function Modal({ open, onClose, title, children, className }: { open: boolean; onClose: () => void; title: string; children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null)
  const titleId = useId()
  useFocusTrap(open, ref, onClose)
  if (!open) return null
  return createPortal(
    <div className="fixed inset-0 z-[90] grid place-items-center bg-ink/70 p-4" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div ref={ref} role="dialog" aria-modal="true" aria-labelledby={titleId} className={cn('brut-lg relative max-h-[90vh] w-full max-w-lg overflow-y-auto bg-paper p-6', className)}>
        <button type="button" onClick={onClose} className="absolute top-3 right-3 grid size-10 place-items-center border-[3px] border-ink bg-paper hover:bg-acid" aria-label="Close dialog">
          <X className="size-5" />
        </button>
        <h2 id={titleId} className="display pr-12 text-2xl">
          {title}
        </h2>
        <div className="mt-4">{children}</div>
      </div>
    </div>,
    document.body,
  )
}

/**
 * Confirmation step for destructive actions. Pass `confirmWord` to make
 * the user type a word (e.g. DELETE) for extra-dangerous operations.
 */
export function ConfirmDialog({
  open,
  title,
  body,
  confirmLabel = 'Delete',
  confirmWord,
  onConfirm,
  onClose,
}: {
  open: boolean
  title: string
  body: ReactNode
  confirmLabel?: string
  confirmWord?: string
  onConfirm: () => Promise<void> | void
  onClose: () => void
}) {
  const [typed, setTyped] = useState('')
  const [busy, setBusy] = useState(false)
  const inputId = useId()
  const ok = !confirmWord || typed.trim().toUpperCase() === confirmWord
  return (
    <Modal
      open={open}
      onClose={() => {
        if (!busy) {
          setTyped('')
          onClose()
        }
      }}
      title={title}
    >
      <div className="text-ink/85">{body}</div>
      {confirmWord && (
        <div className="mt-4">
          <label htmlFor={inputId} className="label">
            Type {confirmWord} to confirm
          </label>
          <input id={inputId} className="field" value={typed} onChange={(e) => setTyped(e.target.value)} autoComplete="off" data-autofocus />
        </div>
      )}
      <div className="mt-6 flex flex-wrap justify-end gap-3">
        <Button tone="paper" onClick={onClose} disabled={busy}>
          Cancel
        </Button>
        <Button
          tone="flare"
          disabled={!ok || busy}
          onClick={async () => {
            setBusy(true)
            try {
              await onConfirm()
              setTyped('')
              onClose()
            } finally {
              setBusy(false)
            }
          }}
        >
          {busy ? 'Working…' : confirmLabel}
        </Button>
      </div>
    </Modal>
  )
}
