import { ButtonLink } from '../components/ui/Button'
import { Sticker } from '../components/ui/Sticker'

export default function NotFound() {
  return (
    <section className="grid min-h-[70vh] place-items-center px-4 py-20 text-center">
      <div>
        <p className="display text-[34vw] leading-none text-outline md:text-[16rem]" aria-hidden>
          404
        </p>
        <h1 className="display -mt-6 text-4xl md:text-6xl">This page skipped class.</h1>
        <p className="mt-4 text-lg">We looked everywhere. Canteen, library, the bench behind the auditorium. Nothing.</p>
        <div className="mt-8 flex flex-wrap justify-center gap-4">
          <ButtonLink to="/" tone="acid" size="lg">
            Take me home
          </ButtonLink>
          <Sticker text="PLOT TWIST" secret="wrong turn, right vibes" tone="pop" rotate={8} />
        </div>
      </div>
    </section>
  )
}
