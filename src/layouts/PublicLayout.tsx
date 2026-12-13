import { Suspense, useEffect } from 'react'
import { Outlet, useLocation, Link } from 'react-router'
import { motion } from 'motion/react'
import { X } from 'lucide-react'
import { useState } from 'react'
import { Nav } from '../components/layout/Nav'
import { Footer } from '../components/layout/Footer'
import { Cursor } from '../components/fun/Cursor'
import { useSettings } from '../hooks/contexts'
import { IS_DEMO } from '../lib/supabase'
import { safeUrl } from '../lib/utils'
import { PageLoader } from './PageLoader'

function DemoBanner() {
  if (!IS_DEMO) return null
  return (
    <div className="bg-ink px-4 py-2 text-center text-xs font-bold text-acid md:text-sm">
      DEMO MODE · fictional sample data · nothing you submit or upload is stored. Connect Supabase to go live (see README).
    </div>
  )
}

function AnnouncementBanner() {
  const { settings } = useSettings()
  const a = settings.announcement
  const [hidden, setHidden] = useState(false)
  if (!a.active || !a.text || hidden) return null
  const link = a.link?.startsWith('/') ? a.link : safeUrl(a.link)
  const body = <span className="font-bold">{a.text}</span>
  return (
    <div className="relative flex items-center justify-center gap-3 border-b-[3px] border-ink bg-flare px-12 py-2 text-center text-ink">
      {link ? (
        link.startsWith('/') ? (
          <Link to={link} className="underline decoration-2 underline-offset-4">
            {body}
          </Link>
        ) : (
          <a href={link} target="_blank" rel="noreferrer" className="underline decoration-2 underline-offset-4">
            {body}
          </a>
        )
      ) : (
        body
      )}
      <button type="button" onClick={() => setHidden(true)} className="absolute right-2 grid size-9 place-items-center" aria-label="Dismiss announcement">
        <X className="size-4" />
      </button>
    </div>
  )
}

export function PublicLayout() {
  const { pathname } = useLocation()
  // Scroll to top on page change (but let #hash links work)
  useEffect(() => {
    if (!window.location.hash) window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior })
  }, [pathname])

  return (
    <div className="flex min-h-screen flex-col">
      <a href="#main" className="sr-only z-[100] bg-acid px-4 py-2 font-bold focus:not-sr-only focus:fixed focus:top-2 focus:left-2">
        Skip to content
      </a>
      <DemoBanner />
      <AnnouncementBanner />
      <Nav />
      <main id="main" tabIndex={-1} className="flex-1 outline-none">
        <Suspense fallback={<PageLoader />}>
          <motion.div key={pathname} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35, ease: 'easeOut' }}>
            <Outlet />
          </motion.div>
        </Suspense>
      </main>
      <Footer />
      <Cursor />
    </div>
  )
}
