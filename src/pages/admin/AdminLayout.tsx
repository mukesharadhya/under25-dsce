import { Suspense, useState } from 'react'
import { Navigate, NavLink, Outlet, useNavigate } from 'react-router'
import { ClipboardList, ExternalLink, FileText, Images, LayoutDashboard, LogOut, Menu, Settings, X } from 'lucide-react'
import { useAuth } from '../../hooks/contexts'
import { signOut } from '../../services/auth'
import { Logo } from '../../components/layout/Logo'
import { Button } from '../../components/ui/Button'
import { PageLoader } from '../../layouts/PageLoader'
import { IS_DEMO } from '../../lib/supabase'
import { cn } from '../../lib/utils'

const LINKS = [
  { to: '/admin', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/admin/applications', label: 'Applications', icon: ClipboardList },
  { to: '/admin/gallery', label: 'Gallery', icon: Images },
  { to: '/admin/forms', label: 'Forms', icon: FileText },
  { to: '/admin/content', label: 'Site content', icon: Settings },
]

/**
 * Route guard + shell for the admin area.
 * NOTE: this guard is only for UX. The real protection is Row Level Security
 * in the database. Non-admins can't read or write admin data even via the API.
 */
export default function AdminLayout() {
  const { auth, refresh } = useAuth()
  const navigate = useNavigate()
  const [menu, setMenu] = useState(false)

  if (auth.status === 'loading') return <PageLoader />
  if (auth.status === 'signed_out') return <Navigate to="/admin/login" replace />

  const doSignOut = async () => {
    await signOut()
    await refresh()
    navigate('/admin/login')
  }

  if (!auth.isAdmin) {
    return (
      <div className="grid min-h-screen place-items-center bg-paper p-6 text-center">
        <div className="brut-lg max-w-md bg-white p-8">
          <h1 className="display text-3xl">No admin access</h1>
          <p className="mt-3">
            You're signed in as <strong>{auth.email}</strong>, but this account isn't an admin. Ask an existing admin to grant access (see README → "Creating the first admin").
          </p>
          <Button tone="ink" className="mt-6" onClick={doSignOut}>
            Sign out
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-paper-dark/40 md:grid md:grid-cols-[250px_1fr]">
      <a href="#admin-main" className="sr-only z-[100] bg-acid px-4 py-2 font-bold focus:not-sr-only focus:fixed focus:top-2 focus:left-2">
        Skip to content
      </a>
      <aside className={cn('fixed inset-y-0 left-0 z-40 flex w-[250px] flex-col border-r-[3px] border-ink bg-ink text-paper transition-transform md:sticky md:top-0 md:h-screen md:translate-x-0', menu ? 'translate-x-0' : '-translate-x-full')}>
        <div className="flex items-center justify-between p-5">
          <Logo inverted />
          <button type="button" className="md:hidden" onClick={() => setMenu(false)} aria-label="Close menu">
            <X />
          </button>
        </div>
        <p className="display px-5 text-xs text-acid">Admin dashboard</p>
        <nav aria-label="Admin" className="mt-4 flex-1">
          <ul>
            {LINKS.map((l) => (
              <li key={l.to}>
                <NavLink
                  to={l.to}
                  end={l.end}
                  onClick={() => setMenu(false)}
                  className={({ isActive }) => cn('flex items-center gap-3 px-5 py-3 font-bold transition-colors', isActive ? 'bg-acid text-ink' : 'hover:bg-paper/10')}
                >
                  <l.icon className="size-5" aria-hidden /> {l.label}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
        <div className="space-y-2 border-t-2 border-paper/20 p-5 text-sm">
          <a href="/" target="_blank" rel="noreferrer" className="flex items-center gap-2 font-bold hover:text-acid">
            <ExternalLink className="size-4" aria-hidden /> View site
          </a>
          <p className="truncate text-paper/60">{auth.email}</p>
          <button type="button" onClick={doSignOut} className="flex items-center gap-2 font-bold hover:text-acid">
            <LogOut className="size-4" aria-hidden /> Sign out
          </button>
        </div>
      </aside>
      {menu && <div className="fixed inset-0 z-30 bg-ink/50 md:hidden" onClick={() => setMenu(false)} aria-hidden />}

      <div className="min-w-0">
        <header className="sticky top-0 z-20 flex items-center gap-3 border-b-[3px] border-ink bg-paper px-4 py-3 md:hidden">
          <button type="button" onClick={() => setMenu(true)} className="grid size-11 place-items-center border-[3px] border-ink bg-acid" aria-label="Open admin menu">
            <Menu />
          </button>
          <span className="display">Admin</span>
        </header>
        {IS_DEMO && (
          <div className="border-b-[3px] border-ink bg-flare px-4 py-2 text-sm font-bold">
            DEMO DASHBOARD: changes live in this browser tab only and vanish on refresh. Uploads are NOT stored. Connect Supabase for the real thing.
          </div>
        )}
        <main id="admin-main" className="mx-auto max-w-6xl p-4 md:p-8">
          <Suspense fallback={<PageLoader />}>
            <Outlet />
          </Suspense>
        </main>
      </div>
    </div>
  )
}
