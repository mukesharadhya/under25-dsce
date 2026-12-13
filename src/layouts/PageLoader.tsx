/** Shown while a lazily-loaded page chunk downloads. */
export function PageLoader() {
  return (
    <div role="status" className="grid min-h-[60vh] place-items-center">
      <div className="text-center">
        <div className="display inline-block animate-bounce border-[3px] border-ink bg-acid px-4 py-2 text-2xl shadow-[4px_4px_0_0_var(--color-ink)]">U25</div>
        <p className="hand mt-4 text-2xl">loading the good stuff…</p>
      </div>
    </div>
  )
}
