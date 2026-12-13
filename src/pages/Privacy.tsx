import { useSettings } from '../hooks/contexts'
import { buttonClass } from '../components/ui/Button'

/** Plain-language privacy notice + a way to request data deletion. */
export default function Privacy() {
  const { settings } = useSettings()
  const mail = settings.contact_email
  const deletionMail = `mailto:${mail}?subject=${encodeURIComponent('Data deletion request')}&body=${encodeURIComponent(
    'Hi Under25 DSCE team,\n\nPlease delete the information I submitted.\n\nEmail I used: \nForm (recruitment / other): \n\nThanks!',
  )}`
  return (
    <div className="px-4 pt-10 pb-24 md:px-6 md:pt-16">
      <article className="mx-auto max-w-3xl">
        <h1 className="display text-6xl md:text-8xl">
          Privacy,
          <br />
          <span className="text-volt">no fine print.</span>
        </h1>
        <p className="hand mt-4 text-3xl">the short, honest version</p>

        <div className="mt-12 space-y-10 text-lg leading-relaxed">
          <section>
            <h2 className="display mb-3 text-2xl">What we collect</h2>
            <ul className="list-disc space-y-2 pl-6">
              <li>
                <strong>Recruitment applications:</strong> your name, college email, branch, year, team preferences, your answers and an optional portfolio link.
              </li>
              <li>
                <strong>Forms Hub responses:</strong> whatever the specific form asks for. Each form says what it's for.
              </li>
              <li>
                <strong>Vibe Check poll:</strong> just the option you chose. It's anonymous: your browser keeps a random token so you can't vote twice, and that's it.
              </li>
              <li>
                <strong>Abuse protection:</strong> a one-way hash of your network address is stored for up to 24 hours to stop spam. We never store the address itself.
              </li>
            </ul>
          </section>
          <section>
            <h2 className="display mb-3 text-2xl">Who can see it</h2>
            <p>
              Only authorised Under25 DSCE team members with admin access. Applications and form responses are never shown publicly, and the database blocks everyone else from reading them. We don't sell or share your data, and we
              don't use automated scoring. Real people read every application.
            </p>
          </section>
          <section>
            <h2 className="display mb-3 text-2xl">What we use it for</h2>
            <p>Recruitment and running our events. That's all. Your application information is not saved in your browser.</p>
          </section>
          <section>
            <h2 className="display mb-3 text-2xl">Photos</h2>
            <p>
              We only publish event photos the team has permission to share. Location data is stripped from photos when they're uploaded. Spotted yourself and want a photo taken down? Email us and we'll remove it.
            </p>
          </section>
          <section className="brut bg-acid p-6">
            <h2 className="display mb-3 text-2xl">Delete my data</h2>
            <p>You can ask us to delete anything you've submitted, any time. Send us an email from the address you used and we'll take care of it.</p>
            <a href={deletionMail} className={buttonClass('ink', 'md', 'mt-5')}>
              Request deletion
            </a>
            <p className="mt-3 text-sm break-all">Or write to {mail}</p>
          </section>
        </div>
      </article>
    </div>
  )
}
