import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router'
import { AnimatePresence, motion } from 'motion/react'
import { Menu, X } from 'lucide-react'
import { NAV_LINKS } from '../../config/site'
import { Logo } from './Logo'
import { buttonClass } from '../ui/Button'
import { useFocusTrap } from '../ui/Modal'
import { useToast } from '../../hooks/contexts'
import { burst } from '../../lib/confetti'
import { cn } from '../../lib/utils'

const LOGO_SECRETS = ['ok you found something.', 'stop poking the logo.', 'fine. here is confetti.']

export function Nav() {
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const location = useLocation()
  const menuRef = useRef<HTMLDivElement>(null)
  const toast = useToast()
  const clicks = useRef<number[]>([])
  const secretIdx = useRef(0)

  useFocusTrap(open, menuRef, () => setOpen(false))
  useEffect(() => setOpen(false), [location.pathname])
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 12)
    on()
    window.addEventListener('scroll', on, { passive: true })
    return () => window.removeEventListener('scroll', on)
  }, [])

  // Easter egg: click the logo 5 times within 2 seconds.
  const onLogoClick = () => {
    const now = Date.now()
    clicks.current = [...clicks.current.filter((t) => now - t < 2000), now]
    if (clicks.current.length >= 5) {
      clicks.current = []
      const msg = LOGO_SECRETS[secretIdx.current % LOGO_SECRETS.length]
      secretIdx.current++
      toast(msg, 'success')
      if (msg.includes('confetti')) burst({ x: 0.1, y: 0.1 })
    }
  }

  return (
    <header className={cn('sticky top-0 z-50 border-b-[3px] border-ink bg-paper transition-shadow', scrolled && 'shadow-[0_4px_0_0_var(--color-ink)]')}>
      <nav aria-label="Main" className="mx-auto flex h-[72px] max-w-7xl items-center justify-between gap-4 px-4 md:h-24 md:px-6">
        <Link to="/" onClick={onLogoClick} aria-label="Under25 DSCE home">
          <Logo />
        </Link>

        <ul className="hidden items-center gap-1 lg:flex">
          {NAV_LINKS.map((l) => (
            <li key={l.to}>
              <NavLink
                to={l.to}
                end={l.to === '/'}
                className={({ isActive }) =>
                  cn('relative px-3 py-2 font-bold uppercase tracking-wide transition-colors hover:text-volt', isActive && 'marker')
                }
              >
                {l.label}
              </NavLink>
            </li>
          ))}
          <li className="ml-3">
            <NavLink to="/join" className={buttonClass('acid', 'sm', '-rotate-2 hover:rotate-0')}>
              Join the crew ✳
            </NavLink>
          </li>
        </ul>

        <button
          type="button"
          className="grid size-12 place-items-center border-[3px] border-ink bg-acid lg:hidden"
          aria-label="Open menu"
          aria-expanded={open}
          aria-controls="mobile-menu"
          onClick={() => setOpen(true)}
        >
          <Menu />
        </button>
      </nav>

      <AnimatePresence>
        {open && (
          <motion.div
            ref={menuRef}
            id="mobile-menu"
            role="dialog"
            aria-modal="true"
            aria-label="Menu"
            className="fixed inset-0 z-[80] flex flex-col overflow-y-auto bg-volt text-paper"
            initial={{ clipPath: 'circle(0% at 92% 4%)' }}
            animate={{ clipPath: 'circle(150% at 92% 4%)' }}
            exit={{ clipPath: 'circle(0% at 92% 4%)' }}
            transition={{ duration: 0.45, ease: [0.7, 0, 0.2, 1] }}
          >
            <div className="flex h-[72px] items-center justify-between px-4">
              <Logo inverted />
              <button type="button" className="grid size-12 place-items-center border-[3px] border-ink bg-acid text-ink" aria-label="Close menu" onClick={() => setOpen(false)}>
                <X />
              </button>
            </div>
            <ul className="flex flex-1 flex-col justify-center gap-2 px-6 py-8">
              {[...NAV_LINKS, { to: '/join', label: 'Join the crew' }].map((l, i) => (
                <motion.li key={l.to} initial={{ x: -40, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ delay: 0.12 + i * 0.06 }}>
                  <NavLink
                    to={l.to}
                    end={l.to === '/'}
                    className={({ isActive }) => cn('display block py-1 text-[13vw] leading-none sm:text-7xl', isActive ? 'text-acid' : 'text-paper', l.to === '/join' && 'text-outline-paper')}
                    style={{ rotate: `${i % 2 ? 1.5 : -1.5}deg` }}
                  >
                    {l.label}
                  </NavLink>
                </motion.li>
              ))}
            </ul>
            <p className="hand px-6 pb-8 text-3xl text-acid">psst, college has a side quest.</p>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  )
}
