import { motion } from 'motion/react'
import { ArrowUpRight } from 'lucide-react'
import { NATIONWIDE_STATS, NATIONWIDE_STATS_SOURCE, SITE, WHY_JOIN } from '../config/site'
import { useSettings } from '../hooks/contexts'
import { useAsync } from '../hooks/useAsync'
import { getFeaturedAlbums } from '../services/gallery'
import { listMilestones, listTeam } from '../services/content'
import { ButtonLink } from '../components/ui/Button'
import { Counter, Reveal, StaggerHeadline } from '../components/ui/Reveal'
import { Sticker } from '../components/ui/Sticker'
import { ArrowDoodle, Burst, CurlyArrow, Smiley, Squiggle, StarDoodle, TornEdge } from '../components/ui/Doodles'
import { Marquee } from '../components/ui/Marquee'
import { EmptyState, SkeletonGrid } from '../components/ui/States'
import { Polaroid } from '../components/gallery/Polaroid'
import { ActivityList } from '../components/home/ActivityList'
import { CoreValues } from '../components/about/CoreValues'
import { CrewCard } from '../components/about/CrewCard'
import { Timeline } from '../components/about/Timeline'
import { burst } from '../lib/confetti'

export default function About() {
  const { settings } = useSettings()
  const photos = useAsync(async () => (await getFeaturedAlbums(3)).flatMap((a) => a.previews).slice(0, 4), [])
  const team = useAsync(() => listTeam(), [])
  const milestones = useAsync(() => listMilestones(), [])
  const stats = NATIONWIDE_STATS.filter((s) => s.verified)

  return (
    <>
      {/* 1 ── HERO ─────────────────────────────────────── */}
      <section className="relative overflow-hidden px-4 pt-10 pb-20 md:px-6 md:pt-16" aria-labelledby="about-hero">
        <div className="mx-auto max-w-7xl">
          <p className="hand text-3xl text-volt">about us, but make it interesting</p>
          <h1 id="about-hero" className="display mt-2 text-[14vw] md:text-[9vw] xl:text-[9rem]">
            We're here for
            <br />
            more than <span className="relative inline-block -rotate-1 bg-flare px-3">attendance.</span>
          </h1>
          <div className="mt-10 grid items-start gap-10 md:grid-cols-[1fr_1.3fr]">
            <p className="max-w-md text-xl md:text-2xl">A community built around creativity, connections, experiences and everything that makes college life worth remembering.</p>
            {/* Photographic collage */}
            <div className="relative h-[340px] md:h-[420px]">
              {(photos.data ?? [null, null, null, null]).slice(0, 4).map((p, i) => (
                <motion.div
                  key={p?.id ?? i}
                  className="absolute w-[46%] md:w-[38%]"
                  style={{ left: `${[0, 30, 56, 18][i]}%`, top: `${[6, 0, 14, 42][i]}%`, zIndex: i }}
                  initial={{ opacity: 0, y: 40, rotate: 0 }}
                  animate={{ opacity: 1, y: 0, rotate: [-8, 5, -3, 9][i] }}
                  transition={{ delay: 0.2 + i * 0.1, type: 'spring', stiffness: 140, damping: 15 }}
                  whileHover={{ scale: 1.06, zIndex: 10 }}
                >
                  {p ? (
                    <Polaroid path={p.storage_path} alt={p.alt_text || 'Event photo'} tape={i === 1} aspect={i % 2 ? 'aspect-square' : 'aspect-[4/5]'} />
                  ) : (
                    <div className={`halftone aspect-[4/5] border-[3px] border-ink ${['bg-acid', 'bg-pop', 'bg-flare', 'bg-volt'][i]} text-ink/15`} />
                  )}
                </motion.div>
              ))}
              <div className="absolute right-0 bottom-0 z-20">
                <Sticker text="CAMPUS CHAOS" secret="organised chaos, technically" tone="ink" rotate={-8} />
              </div>
            </div>
          </div>
        </div>
      </section>

      <Marquee items={['CREATE', 'CONNECT', 'EXPLORE', 'BELONG']} className="bg-acid text-ink" itemClassName="display text-2xl md:text-4xl" separator="●" rotate={1} speed={22} />

      {/* 2 ── WHAT IS UNDER25 ───────────────────────────── */}
      <section className="px-4 py-20 md:px-6 md:py-28" aria-labelledby="bigger-picture">
        <div className="mx-auto grid max-w-7xl gap-12 md:grid-cols-12">
          <div className="md:col-span-5">
            <p className="display text-sm text-volt">What is Under25?</p>
            <h2 id="bigger-picture" className="display mt-3 text-6xl md:text-8xl">
              The bigger <span className="text-outline">picture.</span>
            </h2>
            <ArrowDoodle className="mt-6 hidden w-32 rotate-[30deg] text-volt md:block" />
          </div>
          <Reveal className="space-y-5 text-lg md:col-span-7 md:pt-8 md:text-xl">
            <p>Under 25 is a nationwide youth community that brings students together through creative experiences, cultural events, learning opportunities and meaningful connections.</p>
            <p>
              Its journey began in <span className="marker font-bold">2013</span>, with the aim of creating opportunities for young people to explore life beyond the classroom.
            </p>
            <p>Through community initiatives, campus experiences and youth-focused opportunities, Under 25 encourages students to discover their interests, express themselves and build meaningful relationships.</p>
            <a href={SITE.officialUnder25Url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 border-b-[3px] border-ink pb-1 font-bold hover:border-volt hover:text-volt">
              Visit the official Under25 website <ArrowUpRight className="size-5" aria-hidden />
            </a>
          </Reveal>
        </div>
      </section>

      {/* 3 ── NUMBERS (nationwide, not DSCE) ─────────────── */}
      {stats.length > 0 && (
        <section className="relative" aria-labelledby="numbers">
          <TornEdge color="var(--color-ink)" />
          <div className="bg-ink px-4 py-20 text-paper md:px-6">
            <div className="mx-auto max-w-7xl">
              <div className="flex flex-wrap items-end justify-between gap-4">
                <h2 id="numbers" className="display text-5xl md:text-7xl">
                  Under25 <span className="text-acid">in numbers</span>
                </h2>
                <span className="display -rotate-2 border-[3px] border-paper px-3 py-1 text-sm text-pop">Nationwide · not just DSCE</span>
              </div>
              <dl className="mt-14 grid gap-10 sm:grid-cols-2 lg:grid-cols-3">
                {stats.map((s, i) => (
                  <motion.div key={s.label} initial={{ opacity: 0, y: 40 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.12 }} className={`flex flex-col-reverse ${i === 1 ? 'lg:mt-16' : i === 2 ? 'lg:mt-6' : ''}`}>
                    <dt className="hand mt-2 text-3xl">{s.label}</dt>
                    <dd className={`display text-[20vw] leading-none sm:text-7xl lg:text-[7.5rem] ${['text-acid', 'text-pop', 'text-flare'][i % 3]}`}>
                      <Counter to={s.value} suffix={s.suffix} />
                    </dd>
                  </motion.div>
                ))}
              </dl>
              <p className="mt-12 text-sm text-paper/60">
                Figures for the whole Under25 network, as listed on{' '}
                <a href={NATIONWIDE_STATS_SOURCE.url} className="underline" target="_blank" rel="noreferrer">
                  under25universe.com
                </a>{' '}
                (checked {NATIONWIDE_STATS_SOURCE.checkedOn}). Under25 DSCE is one campus chapter in that network.
              </p>
            </div>
          </div>
          <TornEdge color="var(--color-ink)" flip />
        </section>
      )}

      {/* 4 ── WHO ARE WE ─────────────────────────────────── */}
      <section className="relative overflow-hidden px-4 py-20 md:px-6 md:py-28" aria-labelledby="who">
        <Burst className="pointer-events-none absolute -right-16 top-10 size-52 animate-float text-pop" />
        <div className="mx-auto max-w-5xl">
          <StaggerHeadline lines={['Under25.', 'But make it DSCE.']} className="display text-[12vw] md:text-[7vw]" lineClassNames={['', 'text-volt']} />
          <span id="who" className="sr-only">
            Who are we
          </span>
          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {settings.about.who_we_are.map((p, i) => (
              <Reveal key={i} delay={i * 0.1}>
                <p className={`brut h-full p-6 text-lg ${['bg-paper', 'bg-acid', 'bg-ink text-paper'][i % 3]}`} style={{ rotate: `${[-1.5, 1, -0.5][i % 3]}deg` }}>
                  {p}
                </p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* 5 ── VISION / MISSION ───────────────────────────── */}
      <section className="grid md:grid-cols-2" aria-label="Vision and mission">
        <div className="relative overflow-hidden border-y-[3px] border-ink bg-volt px-6 py-16 text-paper md:border-r-[3px] md:px-12 md:py-24">
          <p className="display text-[18vw] leading-none text-paper/10 md:text-[10vw]" aria-hidden>
            SEE
          </p>
          <h2 className="display -mt-[0.6em] text-4xl text-acid md:text-6xl">Our vision</h2>
          <p className="mt-6 max-w-md text-2xl leading-snug md:text-3xl">{settings.about.vision}</p>
          <StarDoodle className="absolute top-8 right-8 size-14 text-acid" />
        </div>
        <div className="notebook relative border-y-[3px] border-ink px-6 py-16 md:px-12 md:py-24">
          <h2 className="display text-4xl md:text-6xl">
            Our <span className="marker [--marker:var(--color-pop)]">mission</span>
          </h2>
          <ol className="mt-6 space-y-2 text-lg">
            {settings.about.mission
              .replace(/^To /, '')
              .replace(/\.$/, '')
              .split(/,\s*(?:and\s+)?|\s+and\s+/)
              .map((part, i) => (
                <li key={i} className="hand flex items-baseline gap-3 text-3xl">
                  <span className="display text-base text-volt">0{i + 1}</span> {part.trim()}
                </li>
              ))}
          </ol>
          <p className="mt-6 text-sm text-ink/60">Full statement: {settings.about.mission}</p>
        </div>
      </section>

      {/* 6 ── WHAT WE DO ────────────────────────────────── */}
      <section className="px-4 py-20 md:px-6 md:py-28" aria-labelledby="good-vibes">
        <div className="mx-auto max-w-7xl">
          <h2 id="good-vibes" className="display mb-10 text-[12vw] md:text-[6.5vw]">
            Good vibes.
            <br />
            <span className="text-flare">Real experiences.</span>
          </h2>
          <ActivityList alwaysShow />
        </div>
      </section>

      {/* 7 ── CORE VALUES ───────────────────────────────── */}
      <section className="relative overflow-hidden bg-acid px-4 py-20 md:px-6 md:py-28" aria-labelledby="values">
        <div className="mx-auto max-w-7xl">
          <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
            <h2 id="values" className="display text-4xl md:text-6xl">
              What we're
              <br />
              all about.
            </h2>
            <p className="hand text-3xl">poke the words ↓</p>
          </div>
          <CoreValues />
        </div>
      </section>

      {/* 8 ── WHY JOIN ──────────────────────────────────── */}
      <section className="px-4 py-20 md:px-6 md:py-28" aria-labelledby="find-people">
        <div className="mx-auto grid max-w-7xl gap-12 md:grid-cols-[1fr_1.2fr]">
          <div>
            <h2 id="find-people" className="display text-6xl md:text-8xl">
              Find
              <br />
              your
              <br />
              <span className="text-pop [-webkit-text-stroke:3px_var(--color-ink)]">people.</span>
            </h2>
            <p className="mt-6 max-w-sm text-lg">No auditions for being yourself. Here's what tends to happen when you hang around:</p>
            <Smiley className="mt-6 size-20 -rotate-12 text-volt" />
          </div>
          <ul className="grid gap-3 sm:grid-cols-2">
            {WHY_JOIN.map((w, i) => (
              <motion.li
                key={w}
                initial={{ opacity: 0, scale: 0.9 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ delay: (i % 4) * 0.06 }}
                whileHover={{ rotate: i % 2 ? 2 : -2, y: -4 }}
                className={`flex items-start gap-3 border-[3px] border-ink p-4 text-lg font-bold ${i % 3 === 0 ? 'bg-paper' : i % 3 === 1 ? 'bg-pop' : 'bg-paper-dark'}`}
              >
                <span className="display text-volt" aria-hidden>
                  ✳
                </span>
                {w}
              </motion.li>
            ))}
          </ul>
        </div>
      </section>

      {/* 9 ── TIMELINE ──────────────────────────────────── */}
      <section className="relative" aria-labelledby="lore">
        <TornEdge color="var(--color-ink)" />
        <div className="bg-ink px-4 py-20 text-paper md:px-6 md:py-28">
          <div className="mx-auto max-w-7xl">
            <h2 id="lore" className="display mb-14 text-center text-[13vw] md:text-[7vw]">
              The lore <span className="text-acid">so far.</span>
            </h2>
            {milestones.loading ? <SkeletonGrid count={3} className="opacity-30" /> : <Timeline items={milestones.data ?? []} />}
          </div>
        </div>
        <TornEdge color="var(--color-ink)" flip />
      </section>

      {/* 10 ── CREW ─────────────────────────────────────── */}
      <section className="px-4 py-20 md:px-6 md:py-28" aria-labelledby="crew">
        <div className="mx-auto max-w-7xl">
          <div className="mb-14 flex flex-wrap items-end justify-between gap-6">
            <h2 id="crew" className="display text-[11vw] md:text-[6vw]">
              The people
              <br />
              behind the <span className="text-volt">chaos.</span>
            </h2>
            <button type="button" onClick={() => burst({ x: 0.8, y: 0.3 })} className="hand -rotate-6 text-3xl text-flare hover:rotate-0" aria-label="Wave at the crew (throws confetti)">
              *waves*
            </button>
          </div>
          {team.loading ? (
            <SkeletonGrid count={3} />
          ) : team.data?.length ? (
            <div className="grid gap-x-8 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
              {team.data.map((m, i) => (
                <CrewCard key={m.id} m={m} index={i} />
              ))}
            </div>
          ) : (
            <EmptyState title="Crew reveal coming soon">The team profiles are being prepared. Check back shortly!</EmptyState>
          )}
        </div>
      </section>

      {/* 11 ── FINAL CTA ────────────────────────────────── */}
      <section className="relative overflow-hidden border-t-[3px] border-ink bg-pop px-4 py-24 md:px-6 md:py-32" aria-labelledby="next-chapter">
        <CurlyArrow className="absolute top-10 left-6 hidden w-32 text-ink md:block" />
        <div className="mx-auto max-w-6xl text-center">
          <h2 id="next-chapter" className="display text-[11vw] md:text-[6.5vw]">
            The next chapter
            <br />
            could have <span className="inline-block rotate-2 bg-ink px-3 text-acid">you</span> in it.
          </h2>
          <p className="hand mt-6 text-4xl">Create. Connect. Explore. Belong.</p>
          <div className="mt-10">
            <ButtonLink to="/join" tone="acid" size="lg">
              Join the crew
            </ButtonLink>
          </div>
        </div>
        <Squiggle className="absolute right-6 bottom-8 w-40 text-ink" />
      </section>
    </>
  )
}
