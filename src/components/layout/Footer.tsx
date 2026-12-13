import { Link } from 'react-router'
import { Mail, ArrowUpRight } from 'lucide-react'
import { NAV_LINKS, SITE } from '../../config/site'
import { useSettings } from '../../hooks/contexts'
import { Logo } from './Logo'
import { TornEdge, StarDoodle } from '../ui/Doodles'
import { celebrate } from '../../lib/confetti'
import { safeUrl } from '../../lib/utils'
import { IS_DEMO } from '../../lib/supabase'

export function InstagramIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className} aria-hidden>
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.5" cy="6.5" r="1" fill="currentColor" />
    </svg>
  )
}

export function Footer() {
  const { settings } = useSettings()
  const insta = safeUrl(settings.instagram_url)
  const linkedin = safeUrl(settings.linkedin_url)
  const isPlaceholder = settings.contact_email.endsWith('@example.com')
  return (
    <footer className="relative mt-auto text-paper">
      <TornEdge color="var(--color-ink)" />
      <div className="bg-ink px-4 pt-10 pb-8 md:px-6">
        <div className="mx-auto grid max-w-7xl gap-10 md:grid-cols-[1.3fr_1fr_1fr]">
          <div>
            <Logo inverted />
            <p className="mt-4 max-w-sm text-paper/80">
              A student-driven youth community at {SITE.college}, {SITE.city}. Part of the nationwide{' '}
              <a href={SITE.officialUnder25Url} target="_blank" rel="noreferrer" className="underline decoration-acid decoration-2 underline-offset-4 hover:text-acid">
                Under25
              </a>{' '}
              community.
            </p>
          </div>

          <nav aria-label="Footer">
            <h2 className="display mb-3 text-sm text-acid">Explore</h2>
            <ul className="space-y-2">
              {[...NAV_LINKS, { to: '/join', label: 'Join the Crew' }, { to: '/privacy', label: 'Privacy' }].map((l) => (
                <li key={l.to}>
                  <Link to={l.to} className="font-bold hover:text-acid">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div>
            <h2 className="display mb-3 text-sm text-acid">Say hi</h2>
            <ul className="space-y-3">
              {insta && (
                <li>
                  <a href={insta} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 font-bold hover:text-acid">
                    <InstagramIcon className="size-5" /> Instagram <ArrowUpRight className="size-4" aria-hidden />
                  </a>
                </li>
              )}
              {linkedin && (
                <li>
                  <a href={linkedin} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 font-bold hover:text-acid">
                    LinkedIn <ArrowUpRight className="size-4" aria-hidden />
                  </a>
                </li>
              )}
              <li>
                <a href={`mailto:${settings.contact_email}`} className="inline-flex items-center gap-2 font-bold break-all hover:text-acid">
                  <Mail className="size-5 shrink-0" aria-hidden /> {settings.contact_email}
                </a>
                {isPlaceholder && <span className="mt-1 block text-xs text-paper/50">(placeholder contact. The team will update it soon.)</span>}
              </li>
              <li className="text-paper/70">
                {SITE.college}
                <br />
                {SITE.city}, Karnataka, India
              </li>
            </ul>
          </div>
        </div>

        <div className="mx-auto mt-12 max-w-7xl border-t-2 border-paper/20 pt-6">
          <p className="display text-[11vw] leading-[0.85] text-paper md:text-[7.5vw]">
            Made by students.
            <br />
            <span className="text-acid">For students.</span>{' '}
            {/* Easter egg: a tiny star that throws a party */}
            <button type="button" onClick={celebrate} className="inline-block align-middle text-pop transition-transform hover:rotate-90" aria-label="Secret button: throw confetti">
              <StarDoodle className="size-[0.6em]" />
            </button>
          </p>
          <div className="mt-6 flex flex-col justify-between gap-2 text-sm text-paper/60 md:flex-row">
            <p>
              © {new Date().getFullYear()} Under25 DSCE. Run by students at {SITE.college}.{IS_DEMO && ' · Demo mode with fictional sample data.'}
            </p>
            <p>
              <Link to="/privacy" className="underline hover:text-acid">
                Privacy & your data
              </Link>
            </p>
          </div>
        </div>
      </div>
    </footer>
  )
}
