import { useState } from 'react'
import { Navigate, useNavigate, Link } from 'react-router'
import { Lock } from 'lucide-react'
import { useAuth } from '../../hooks/contexts'
import { enterDemoAdmin, signIn } from '../../services/auth'
import { Button } from '../../components/ui/Button'
import { Logo } from '../../components/layout/Logo'
import { IS_DEMO } from '../../lib/supabase'
import { errorMessage } from '../../lib/utils'

/**
 * Admin sign-in (Supabase email + password). There is deliberately no public
 * sign-up: admin accounts are created by an existing admin (see README).
 */
export default function AdminLogin() {
  const { auth, refresh } = useAuth()
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  if (auth.status === 'signed_in') return <Navigate to="/admin" replace />

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    setBusy(true)
    setError(null)
    try {
      await signIn(email.trim(), password)
      await refresh()
      navigate('/admin')
    } catch (err) {
      setError(errorMessage(err))
    } finally {
      setBusy(false)
    }
  }

  return (
    <main className="grid min-h-screen place-items-center bg-volt p-4">
      <div className="brut-lg w-full max-w-md bg-paper p-6 md:p-10">
        <Link to="/" aria-label="Back to the website">
          <Logo />
        </Link>
        <h1 className="display mt-8 flex items-center gap-3 text-4xl">
          <Lock className="size-8" aria-hidden /> Crew only
        </h1>
        <p className="mt-2 text-ink/70">Sign in with your admin account.</p>

        {IS_DEMO ? (
          <div className="mt-8 space-y-4">
            <p className="border-[3px] border-ink bg-acid p-3 text-sm font-bold">
              Demo mode: Supabase isn't configured, so there are no real accounts. You can explore the dashboard with fictional data. Nothing is saved.
            </p>
            <Button
              tone="ink"
              size="lg"
              className="w-full"
              onClick={async () => {
                enterDemoAdmin()
                await refresh()
                navigate('/admin')
              }}
            >
              Enter demo dashboard
            </Button>
          </div>
        ) : (
          <form onSubmit={submit} className="mt-8 space-y-5">
            <div>
              <label htmlFor="email" className="label">
                Email
              </label>
              <input id="email" type="email" autoComplete="username" required className="field" value={email} onChange={(e) => setEmail(e.target.value)} />
            </div>
            <div>
              <label htmlFor="password" className="label">
                Password
              </label>
              <input id="password" type="password" autoComplete="current-password" required className="field" value={password} onChange={(e) => setPassword(e.target.value)} />
            </div>
            {error && (
              <p role="alert" className="border-[3px] border-ink bg-flare p-3 font-bold">
                {error}
              </p>
            )}
            <Button type="submit" tone="ink" size="lg" className="w-full" disabled={busy}>
              {busy ? 'Signing in…' : 'Sign in'}
            </Button>
          </form>
        )}
      </div>
    </main>
  )
}
