import { motion } from 'motion/react'
import { useSettings } from '../../hooks/contexts'
import { ButtonLink, buttonClass } from '../ui/Button'
import { CurlyArrow, TornEdge } from '../ui/Doodles'
import { Sticker } from '../ui/Sticker'
import { safeUrl } from '../../lib/utils'

/** Recruitment CTA block. Copy changes automatically when admins close recruitment. */
export function RecruitmentCTA() {
  const { settings, loaded } = useSettings()
  const open = settings.recruitment_open
  const insta = safeUrl(settings.instagram_url)
  return (
    <section className="relative text-paper" aria-labelledby="plot-twist">
      <TornEdge color="var(--color-volt)" />
      <div className="relative overflow-hidden bg-volt px-4 py-20 md:px-6 md:py-28">
        <div className="halftone pointer-events-none absolute inset-0 text-paper/10" aria-hidden />
        <div className="relative mx-auto max-w-6xl">
          <div className="mb-6 flex flex-wrap items-center gap-3">
            <span className={`display inline-flex items-center gap-2 border-[3px] border-ink px-3 py-1 text-sm ${open ? 'bg-acid text-ink' : 'bg-paper text-ink'}`} aria-live="polite">
              <span className={`size-3 rounded-full border-2 border-ink ${open ? 'animate-pulse bg-volt' : 'bg-ink/30'}`} aria-hidden />
              {!loaded ? 'Checking…' : open ? `Recruitment open · ${settings.recruitment_cycle}` : 'Recruitment closed for now'}
            </span>
          </div>
          <motion.h2
            id="plot-twist"
            className="display text-[13vw] md:text-[8.5vw]"
            initial={{ opacity: 0, scale: 0.94 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ type: 'spring', stiffness: 200, damping: 18 }}
          >
            Your college life
            <br />
            deserves a <span className="inline-block -rotate-2 bg-acid px-2 text-ink">plot twist.</span>
          </motion.h2>
          <div className="mt-8 grid items-end gap-8 md:grid-cols-[1.4fr_1fr]">
            <p className="max-w-xl text-lg md:text-2xl">
              Got ideas? Good energy? A creative side you've been waiting to explore? <strong>There's room for you here.</strong>
            </p>
            <div className="relative flex flex-wrap items-center gap-4">
              <CurlyArrow className="absolute -top-24 -left-6 hidden w-28 text-acid md:block" />
              {open ? (
                <ButtonLink to="/join" tone="acid" size="lg">
                  Join the crew
                </ButtonLink>
              ) : (
                <>
                  <ButtonLink to="/join" tone="paper" size="lg">
                    Get notified
                  </ButtonLink>
                  {insta && (
                    <a href={insta} target="_blank" rel="noreferrer" className={buttonClass('acid', 'lg')}>
                      Follow along
                    </a>
                  )}
                </>
              )}
            </div>
          </div>
        </div>
        <div className="absolute top-10 right-6 hidden lg:block">
          <Sticker text="PLOT TWIST" secret="you're the main character" tone="pop" rotate={12} shape="circle" />
        </div>
      </div>
      <TornEdge color="var(--color-volt)" flip />
    </section>
  )
}
