import { useCallback, useEffect, useRef, useState } from 'react'
import { errorMessage } from '../lib/utils'

/**
 * Runs an async loader and tracks loading / error / data.
 * `reload()` runs it again (e.g. after an admin edit).
 */
export function useAsync<T>(loader: () => Promise<T>, deps: unknown[] = []) {
  const [data, setData] = useState<T | undefined>(undefined)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const callId = useRef(0)

  // eslint-disable-next-line react-hooks/exhaustive-deps
  const run = useCallback(loader, deps)

  const reload = useCallback(async () => {
    const id = ++callId.current
    setLoading(true)
    setError(null)
    try {
      const result = await run()
      if (id === callId.current) setData(result)
    } catch (e) {
      if (id === callId.current) setError(errorMessage(e))
    } finally {
      if (id === callId.current) setLoading(false)
    }
  }, [run])

  useEffect(() => {
    void reload()
  }, [reload])

  return { data, error, loading, reload, setData }
}
