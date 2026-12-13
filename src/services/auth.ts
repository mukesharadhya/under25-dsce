import { IS_DEMO, supabase } from '../lib/supabase'
import { ApiError, unwrap } from './base'

export type AuthState = { status: 'loading' } | { status: 'signed_out' } | { status: 'signed_in'; email: string; isAdmin: boolean; demo: boolean }

const DEMO_KEY = 'u25-demo-admin' // session flag only (no credentials, no personal data)

export async function getAuthState(): Promise<AuthState> {
  if (IS_DEMO) {
    return sessionStorage.getItem(DEMO_KEY) ? { status: 'signed_in', email: 'demo-admin', isAdmin: true, demo: true } : { status: 'signed_out' }
  }
  const { data } = await supabase.auth.getSession()
  const session = data.session
  if (!session) return { status: 'signed_out' }
  // Ask the DATABASE whether this user is an admin. The UI never decides this on its own.
  const isAdmin = (unwrap(await supabase.rpc('is_admin')) as boolean) === true
  return { status: 'signed_in', email: session.user.email ?? '', isAdmin, demo: false }
}

export async function signIn(email: string, password: string) {
  if (IS_DEMO) throw new ApiError('Demo mode has no real accounts. Use “Enter demo dashboard”.')
  const { error } = await supabase.auth.signInWithPassword({ email, password })
  if (error) throw new ApiError(error.message === 'Invalid login credentials' ? 'Wrong email or password.' : error.message)
}

export function enterDemoAdmin() {
  sessionStorage.setItem(DEMO_KEY, '1')
}

export async function signOut() {
  if (IS_DEMO) {
    sessionStorage.removeItem(DEMO_KEY)
    return
  }
  await supabase.auth.signOut()
}

export function onAuthChange(cb: () => void): () => void {
  if (IS_DEMO) return () => {}
  const { data } = supabase.auth.onAuthStateChange(() => {
    // Defer: calling Supabase inside this callback directly can deadlock.
    setTimeout(cb, 0)
  })
  return () => data.subscription.unsubscribe()
}
