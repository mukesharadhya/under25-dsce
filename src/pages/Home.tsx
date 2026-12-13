import { Link } from 'react-router'
import { motion } from 'motion/react'
import { ArrowRight } from 'lucide-react'
import { MARQUEE_WORDS, STICKERS } from '../config/site'
import { useAsync } from '../hooks/useAsync'
import { getFeaturedAlbums } from '../services/gallery'
import { ButtonLink } from '../components/ui/Button'
import { Marquee } from '../components/ui/Marquee'
import { Sticker } from '../components/ui/Sticker'
import { Reveal, StaggerHeadline } from '../components/ui/Reveal'
import { ArrowDoodle, Burst, ScribbleCircle, Squiggle, StarDoodle, TornEdge } from '../components/ui/Doodles'
import { SkeletonGrid, EmptyState } from '../components/ui/States'
import { HeroCollage } from '../components/home/HeroCollage'
import { ActivityList } from '../components/home/ActivityList'
import { RecruitmentCTA } from '../components/home/RecruitmentCTA'
import { Polaroid } from '../components/gallery/Polaroid'
import { Countdown } from '../components/fun/Countdown'
import { MoodTicker } from '../components/fun/MoodTicker'
import { VibeCheck } from '../components/fun/VibeCheck'
import { formatDate, seeded } from '../lib/utils'
import { IS_DEMO } from '../lib/supabase'

const PLAYFUL_CAPTIONS = ['you had to be there', 'core memory', 'still talking about it', 'iconic behaviour', 'no notes', 'sequel when?']

export default function Home() {
  const featured = useAsync(() => getFeaturedAlbums(3), [])
  const heroImages = (featured.data ?? []).flatMap((a) => a.previews).slice(0, 3)

  return (
    <>
      {/* ── HERO ─────────────────────────────────────────── */}
      <section className="relative overflow-hidden px-4 pt-8 pb-16 md:px-6 md:pt-12 md:pb-24">
        <Burst className="pointer-events-none absolute -top-10 -right-10 size-40 animate-float text-acid md:size-64" style={{ ['--r' as string]: '12deg' }} />
        <StarDoodle className="pointer-events-none absolute bottom-16 left-[45%] hidden size-12 animate-float text-volt md:block" />
        <div className="relative mx-auto grid max-w-7xl items-center gap-12 lg:grid-cols-[1.25fr_1fr]">
          <div className="relative z-10 min-w-0">
            <motion.div className="mb-5 flex flex-wrap items-center gap-x-4 gap-y-2" initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}>
              <p className="display flex items-center gap-2 text-3xl md:text-5xl">
                UNDER25
                <span className="inline-block -rotate-2 border-[3px] border-ink bg-volt px-3 py-1 tracking-wider text-paper shadow-[4px_4px_0_0_var(--color-ink)]">DSCE</span>
              </p>
              <p className="hand text-2xl text-volt md:text-3xl">hey you, yes you →</p>
            </motion.div>
            <h1 className="display text-[11.5vw] sm:text-[10vw] lg:text-[6.1vw] xl:text-[5.4rem]">
              <span className="sr-only">College is more than a classroom.</span>
              <span aria-hidden>
                <motion.span className="block" initial={{ y: 60, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ type: 'spring', stiffness: 200, damping: 20 }}>
                  College is
                </motion.span>
                <motion.span
                  className="relative inline-block -rotate-2 bg-ink px-3 text-acid"
                  initial={{ y: 60, opacity: 0, rotate: -12 }}
                  animate={{ y: 0, opacity: 1, rotate: -2 }}
                  transition={{ type: 'spring', stiffness: 200, damping: 16, delay: 0.1 }}
                >
                  more
                </motion.span>{' '}
                <motion.span className="inline-block" initial={{ y: 60, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ type: 'spring', stiffness: 200, damping: 20, delay: 0.18 }}>
                  than a
                </motion.span>
                <motion.span className="relative block" initial={{ y: 60, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ type: 'spring', stiffness: 200, damping: 20, delay: 0.26 }}>
                  <span className="text-outline">classroom</span>
                  <span className="text-flare">.</span>
                  <ScribbleCircle className="pointer-events-none absolute -inset-x-4 -inset-y-3 h-[130%] w-[105%] text-flare" />
                </motion.span>
              </span>
            </h1>
            <div className="mt-8 max-w-xl space-y-3">
              <p className="display text-xl md:text-2xl">
                Meet people. <span className="marker">Make memories.</span> Do cool stuff.
              </p>
              <p className="text-lg text-ink/80">
                <strong className="font-bold text-ink">
                  Under25 <span className="marker [--marker:var(--color-pop)]">DSCE</span>
                </strong>{' '}
                is where creativity, community and campus culture come together.
              </p>
            </div>
            <div className="mt-8 flex flex-wrap gap-4">
              <ButtonLink to="/join" tone="acid" size="lg">
                Join the crew
              </ButtonLink>
              <ButtonLink to="/about" tone="paper" size="lg">
                Explore our world <ArrowRight className="size-5" aria-hidden />
              </ButtonLink>
            </div>
          </div>

          <div className="relative">
            <HeroCollage images={heroImages} />
            <div className="absolute -top-4 left-0 z-10 hidden md:block">
              <Sticker text="NOT ANOTHER LECTURE" secret="pinky promise" tone="pop" rotate={-10} />
            </div>
            <div className="absolute right-0 -bottom-2 z-10">
              <Sticker text="GOOD VIBES ONLY" secret="certified by the vibe committee" tone="acid" rotate={8} shape="circle" />
            </div>
          </div>
        </div>
      </section>

      {/* ── MARQUEE ──────────────────────────────────────── */}
      <div className="relative z-10 -my-2">
        <Marquee items={MARQUEE_WORDS} className="bg-ink text-acid" itemClassName="display text-3xl md:text-5xl" rotate={-1.5} />
      </div>

      {/* ── INTRO ────────────────────────────────────────── */}
      <section className="relative px-4 py-20 md:px-6 md:py-32" aria-labelledby="intro">
        <div className="mx-auto grid max-w-7xl gap-12 md:grid-cols-12">
          <div className="md:col-span-7">
            <StaggerHeadline
              lines={['Not your', 'average', 'college club.']}
              className="display text-[14vw] md:text-[8vw] xl:text-[8.5rem]"
              lineClassNames={['', 'md:pl-[12%] text-volt', '']}
            />
            <span id="intro" className="sr-only">
              Not your average college club
            </span>
          </div>
          <div className="relative md:col-span-5 md:pt-24">
            <ArrowDoodle className="absolute -top-4 -left-20 hidden w-32 rotate-12 text-flare md:block" />
            <Reveal>
              <div className="notebook brut relative -rotate-1 p-6 text-lg leading-8 md:p-8">
                <span aria-hidden className="tape -top-3 right-8 rotate-6" />
                <p>
                  We're a community of curious minds, creative people and students who believe college should be about more than{' '}
                  <s className="decoration-flare decoration-[3px]">lectures, assignments and attendance</s>.
                </p>
                <p className="mt-4">Under25 DSCE brings students together to create experiences, explore their interests and make meaningful connections.</p>
              </div>
            </Reveal>
            <Reveal delay={0.15} className="mt-8">
              <ButtonLink to="/about" tone="ink">
                Get to know us <ArrowRight className="size-5" aria-hidden />
              </ButtonLink>
            </Reveal>
          </div>
        </div>
      </section>

      <Countdown />

      {/* ── FEATURED EVENTS ──────────────────────────────── */}
      <section className="relative" aria-labelledby="had-to-be-there">
        <TornEdge color="var(--color-ink)" />
        <div className="bg-ink px-4 py-20 text-paper md:px-6 md:py-28">
          <div className="mx-auto max-w-7xl">
            <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
              <h2 id="had-to-be-there" className="display text-[13vw] md:text-[7vw]">
                You had to
                <br />
                <span className="text-pop">be there.</span>
              </h2>
              <p className="hand max-w-xs text-3xl text-acid md:text-right">receipts from the group chat, basically</p>
            </div>

            <div className="mt-16 space-y-24 md:space-y-32">
              {featured.loading && <SkeletonGrid count={3} className="opacity-40" />}
              {!featured.loading && !featured.data?.length && (
                <EmptyState title="The camera roll is loading…" className="text-ink">
                  No albums are published yet. The first one is coming soon.
                </EmptyState>
              )}
              {featured.data?.map((album, i) => (
                <FeaturedAlbum key={album.id} album={album} index={i} />
              ))}
            </div>

            <div className="mt-20 flex justify-center">
              <ButtonLink to="/gallery" tone="acid" size="lg">
                Explore the gallery
              </ButtonLink>
            </div>
          </div>
        </div>
        <TornEdge color="var(--color-ink)" flip />
      </section>

      {/* ── WHAT WE DO ───────────────────────────────────── */}
      <section className="px-4 py-20 md:px-6 md:py-28" aria-labelledby="what-we-do">
        <div className="mx-auto max-w-7xl">
          <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
            <h2 id="what-we-do" className="display text-[12vw] md:text-[6vw]">
              What we <span className="text-outline">get up to</span>
            </h2>
            <p className="hand text-2xl text-volt">(hover around. or tap. we don't judge.)</p>
          </div>
          <ActivityList />
          <p className="mt-4 text-sm text-ink/60">These are the kinds of things we do. Real events land in the gallery once they've happened.</p>
        </div>
      </section>

      {/* ── MOOD + VIBE CHECK + STICKERS ─────────────────── */}
      <MoodTicker />
      <section className="relative overflow-hidden px-4 py-20 md:px-6 md:py-28" aria-label="Vibe check">
        <div className="mx-auto grid max-w-7xl items-center gap-14 md:grid-cols-2">
          <Reveal>
            <VibeCheck />
          </Reveal>
          <div className="relative min-h-[320px]">
            <p className="hand mb-6 text-3xl">stickers! click them. they have secrets.</p>
            <div className="flex flex-wrap gap-4 md:gap-6">
              {STICKERS.map((s, i) => (
                <Sticker key={s.text} text={s.text} secret={s.secret} tone={(['acid', 'pop', 'flare', 'volt', 'ink', 'paper'] as const)[i % 6]} rotate={seeded(s.text, -12, 12)} shape={i === 3 ? 'circle' : i % 2 ? 'rect' : 'pill'} />
              ))}
            </div>
            <Squiggle className="mt-10 w-48 text-pop" />
          </div>
        </div>
      </section>

      <RecruitmentCTA />
      <div className="h-16" />
    </>
  )
}

/** One featured album: overlapping cover + previews + editorial caption. */
function FeaturedAlbum({ album, index }: { album: Awaited<ReturnType<typeof getFeaturedAlbums>>[number]; index: number }) {
  const flip = index % 2 === 1
  const previews = album.previews.filter((p) => p.storage_path !== album.cover_image).slice(0, 2)
  const cover = album.cover_image ?? album.previews[0]?.storage_path ?? null
  return (
    <Reveal>
      <Link to={`/gallery/${album.slug}`} className="group grid items-center gap-10 outline-offset-8 md:grid-cols-2" aria-label={`Open album: ${album.title}`}>
        <div className={`relative h-[380px] sm:h-[440px] ${flip ? 'md:order-2' : ''}`}>
          <div className="absolute top-0 left-[6%] w-[62%] transition-transform duration-300 group-hover:-rotate-2 group-hover:scale-[1.03]">
            <Polaroid path={cover} alt={`Cover photo of ${album.title}`} rotate={-4} tape variant="auto" sizes="(max-width:768px) 60vw, 360px" />
          </div>
          {previews[0] && (
            <div className="absolute top-[30%] right-[2%] w-[42%] transition-transform duration-300 group-hover:translate-x-3 group-hover:rotate-6">
              <Polaroid path={previews[0].storage_path} alt={previews[0].alt_text || ''} rotate={7} aspect="aspect-square" />
            </div>
          )}
          {previews[1] && (
            <div className="absolute bottom-0 left-[30%] hidden w-[36%] transition-transform duration-300 group-hover:-translate-y-3 sm:block">
              <Polaroid path={previews[1].storage_path} alt={previews[1].alt_text || ''} rotate={-2} aspect="aspect-[4/3]" />
            </div>
          )}
        </div>
        <div className={flip ? 'md:order-1 md:text-right' : ''}>
          <p className="display text-sm text-acid">
            {album.category} · {formatDate(album.event_date)}
          </p>
          <h3 className="display mt-3 text-5xl transition-colors group-hover:text-acid md:text-7xl">{album.title}</h3>
          <p className="hand mt-4 text-3xl text-pop">“{PLAYFUL_CAPTIONS[(index + album.title.length) % PLAYFUL_CAPTIONS.length]}”</p>
          {album.description && <p className="mt-4 max-w-md text-paper/75 md:inline-block">{album.description}</p>}
          <p className="mt-6 inline-flex items-center gap-2 font-bold underline decoration-acid decoration-[3px] underline-offset-8">
            See all {album.image_count} photos <ArrowRight className="size-5 transition-transform group-hover:translate-x-1" aria-hidden />
          </p>
          {IS_DEMO && <p className="mt-3 text-xs text-paper/50">Demo album: fictional.</p>}
        </div>
      </Link>
    </Reveal>
  )
}
