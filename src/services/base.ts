import type { PostgrestError } from '@supabase/supabase-js'

/** An error with a machine-readable code (from the SQL `hint`), e.g. 'duplicate', 'rate_limited'. */
export class ApiError extends Error {
  code: string
  constructor(message: string, code = 'error') {
    super(message)
    this.code = code
  }
}

/** Throws a friendly ApiError when a Supabase call fails, otherwise returns data. */
export function unwrap<T>(res: { data: T; error: PostgrestError | null } | { data: T; error: Error | null }): T {
  if (res.error) {
    const e = res.error as PostgrestError
    const code = e.hint || e.code || 'error'
    // Network failures surface as TypeError: Failed to fetch
    if (/fetch/i.test(e.message)) throw new ApiError("Couldn't reach the server. Check your connection and try again.", 'network')
    if (e.code === '42501') throw new ApiError("You don't have permission to do that.", 'forbidden')
    throw new ApiError(e.message, code)
  }
  return res.data
}

/** Small artificial delay so demo mode shows the same loading states as the real thing. */
export const demoDelay = (ms = 350) => new Promise((r) => setTimeout(r, ms))
