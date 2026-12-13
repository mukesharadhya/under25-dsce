// ─────────────────────────────────────────────────────────────
// DEMO MODE DATA. Used only when Supabase is NOT configured.
// Everything here is FICTIONAL sample content, clearly labelled
// so it's never mistaken for real Under25 DSCE events or people.
// Photos are generated graphics, not photographs of anyone.
// ─────────────────────────────────────────────────────────────
import { DEFAULT_SETTINGS } from '../config/site'
import type { EventAlbum, EventImage, FormResponse, HubForm, Milestone, Poll, RecruitmentApplication, SiteSettings, TeamMember } from '../types'

const PALETTES = [
  ['#6515F5', '#DFFF45'],
  ['#FF6233', '#151515'],
  ['#FF70B7', '#6515F5'],
  ['#DFFF45', '#FF6233'],
  ['#151515', '#FF70B7'],
  ['#F5F2E9', '#6515F5'],
]

/** A labelled placeholder graphic (SVG data URI) in a given aspect ratio. */
export function demoPhoto(seed: number, w: number, h: number, label = 'DEMO PHOTO') {
  const [bg, fg] = PALETTES[seed % PALETTES.length]
  const shape =
    seed % 3 === 0
      ? `<circle cx="${w * 0.62}" cy="${h * 0.42}" r="${Math.min(w, h) * 0.3}" fill="${fg}"/>`
      : seed % 3 === 1
        ? `<rect x="${w * 0.18}" y="${h * 0.22}" width="${w * 0.5}" height="${h * 0.45}" fill="${fg}" transform="rotate(-8 ${w / 2} ${h / 2})"/>`
        : `<path d="M0 ${h * 0.8} Q ${w * 0.3} ${h * 0.35} ${w * 0.55} ${h * 0.62} T ${w} ${h * 0.3} V ${h} H 0Z" fill="${fg}"/>`
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
<defs><pattern id="d" width="12" height="12" patternUnits="userSpaceOnUse"><circle cx="3" cy="3" r="1.6" fill="#151515" opacity=".25"/></pattern></defs>
<rect width="100%" height="100%" fill="${bg}"/>${shape}<rect width="100%" height="100%" fill="url(#d)"/>
<rect x="16" y="${h - 50}" width="${label.length * 11 + 24}" height="34" fill="#151515"/>
<text x="28" y="${h - 27}" font-family="Arial Black,Arial,sans-serif" font-size="15" fill="#F5F2E9">${label}</text></svg>`
  return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg)
}

const RATIOS: [number, number][] = [
  [1200, 800],
  [800, 1100],
  [1000, 1000],
  [1200, 700],
  [800, 1000],
  [1100, 850],
]

const now = Date.now()
const iso = (daysAgo: number) => new Date(now - daysAgo * 86400000).toISOString().slice(0, 10)

const demoEventSeeds = [
  { title: 'Sample: Open Mic Night', category: 'Open Mic', days: 40, featured: true, desc: 'Fictional sample album. Poetry, stand-up, a guitar with five strings. This is how an album will look once the team uploads real photos.' },
  { title: 'Sample: Zine-Making Workshop', category: 'Workshop', days: 95, featured: true, desc: 'Fictional sample album showing a workshop recap with captions.' },
  { title: 'Sample: Courtyard Jam', category: 'Music', days: 160, featured: true, desc: 'Fictional sample album. Replace with a real event from the Admin dashboard.' },
  { title: 'Sample: Freshers Meetup', category: 'Meetup', days: 260, featured: false, desc: 'Fictional sample album for the demo.' },
  { title: 'Sample: Poster Jam', category: 'Creative', days: 400, featured: false, desc: 'Fictional sample album for the demo.' },
]

const CAPTIONS = [
  'the moment the mic stopped squeaking',
  'front row energy',
  'someone get this person a record deal',
  null,
  'organised chaos, as promised',
  'post-event chai debrief',
  null,
  'nobody planned this pose',
]

export function buildDemoData() {
  const events: EventAlbum[] = []
  const images: EventImage[] = []
  demoEventSeeds.forEach((s, i) => {
    const id = `demo-event-${i + 1}`
    const count = 8 + (i % 3) * 4
    for (let j = 0; j < count; j++) {
      const [w, h] = RATIOS[(i + j) % RATIOS.length]
      images.push({
        id: `${id}-img-${j + 1}`,
        event_id: id,
        storage_path: demoPhoto(i * 7 + j, w, h, `DEMO PHOTO ${j + 1}`),
        caption: CAPTIONS[(i + j) % CAPTIONS.length],
        alt_text: `Placeholder graphic ${j + 1} for the fictional "${s.title}" album`,
        display_order: j,
        created_at: new Date().toISOString(),
      })
    }
    events.push({
      id,
      title: s.title,
      slug: s.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''),
      description: s.desc,
      category: s.category,
      event_date: iso(s.days),
      cover_image: images.find((im) => im.event_id === id)!.storage_path,
      is_published: true,
      is_featured: s.featured,
      created_at: new Date().toISOString(),
    })
  })
  // An unpublished draft album, visible only in the admin dashboard.
  events.push({
    id: 'demo-event-draft',
    title: 'Sample: Draft Album (unpublished)',
    slug: 'sample-draft-album',
    description: 'Draft albums are only visible in the admin dashboard.',
    category: 'Other',
    event_date: iso(5),
    cover_image: null,
    is_published: false,
    is_featured: false,
    created_at: new Date().toISOString(),
  })

  const forms: HubForm[] = [
    {
      id: 'demo-form-1',
      title: 'Sample: Event Idea Drop Box',
      slug: 'event-idea-drop-box',
      description: 'Got an idea for a campus event? Drop it here. (Demo form: answers are not sent anywhere.)',
      category: 'suggestion',
      form_type: 'internal',
      external_url: null,
      fields: [
        { id: 'f1', type: 'short_text', label: 'Name your event idea', required: true },
        { id: 'f2', type: 'long_text', label: 'Describe it like you are hyping it to a friend', required: true },
        { id: 'f3', type: 'dropdown', label: 'Vibe', required: true, options: ['Chill', 'Loud', 'Nerdy', 'Artsy'] },
        { id: 'f4', type: 'checkboxes', label: 'Would you help run it?', required: false, options: ['Planning', 'Design', 'On the day'] },
        { id: 'f5', type: 'email', label: 'Email (optional, if you want us to reach out)', required: false },
      ],
      is_published: true,
      opens_at: null,
      closes_at: new Date(now + 20 * 86400000).toISOString(),
      created_at: new Date().toISOString(),
    },
    {
      id: 'demo-form-2',
      title: 'Sample: Workshop Waitlist (External)',
      slug: 'workshop-waitlist',
      description: 'Example of an external Google Forms link in the hub.',
      category: 'workshop',
      form_type: 'external',
      external_url: 'https://forms.google.com/',
      fields: [],
      is_published: true,
      opens_at: null,
      closes_at: null,
      created_at: new Date().toISOString(),
    },
    {
      id: 'demo-form-3',
      title: 'Sample: Open Mic Feedback',
      slug: 'open-mic-feedback',
      description: 'Example of a form whose deadline has passed. It closes automatically.',
      category: 'feedback',
      form_type: 'internal',
      external_url: null,
      fields: [{ id: 'f1', type: 'multiple_choice', label: 'Rate the night', required: true, options: ['Iconic', 'Pretty good', 'Meh'] }],
      is_published: true,
      opens_at: null,
      closes_at: new Date(now - 3 * 86400000).toISOString(),
      created_at: new Date().toISOString(),
    },
    {
      id: 'demo-form-4',
      title: 'Sample: Volunteer Sign-up',
      slug: 'volunteer-sign-up',
      description: 'Example of a form that opens in the future.',
      category: 'volunteer',
      form_type: 'internal',
      external_url: null,
      fields: [{ id: 'f1', type: 'short_text', label: 'Your name', required: true }],
      is_published: true,
      opens_at: new Date(now + 6 * 86400000).toISOString(),
      closes_at: new Date(now + 30 * 86400000).toISOString(),
      created_at: new Date().toISOString(),
    },
  ]

  const team: TeamMember[] = [
    { id: 'demo-team-1', name: 'Sample Person A', position: 'Placeholder role', photograph: demoPhoto(2, 600, 750, 'DEMO'), bio: 'Fictional profile. Real crew members are added from the admin dashboard.', fun_fact: 'Has never been a real person.', favourite_song: 'Any song, really', social_link: null, display_order: 0, is_published: true },
    { id: 'demo-team-2', name: 'Sample Person B', position: 'Placeholder role', photograph: demoPhoto(9, 600, 750, 'DEMO'), bio: 'Fictional profile used to preview the layout.', fun_fact: 'Exists only in demo mode.', favourite_song: null, social_link: null, display_order: 1, is_published: true },
    { id: 'demo-team-3', name: 'Sample Person C', position: 'Placeholder role', photograph: null, bio: 'Profiles without a photo get a doodle frame instead.', fun_fact: 'Is a placeholder. Hi.', favourite_song: null, social_link: null, display_order: 2, is_published: true },
  ]

  const milestones: Milestone[] = [] // intentionally empty: shows the "lore loading" empty state

  const poll: Poll = {
    id: 'demo-poll',
    question: "What's your campus vibe today?",
    options: ['Running on caffeine', 'Actually being productive', 'Here for the people', 'Mentally on vacation'],
    is_active: true,
  }

  const applications: RecruitmentApplication[] = [
    {
      id: 'demo-app-1',
      full_name: 'Sample Applicant',
      email: 'sample.applicant@example.com',
      branch: 'Information Science & Engineering',
      academic_year: '2nd year',
      preferred_teams: ['Graphic Design', 'Social Media'],
      motivation: 'Fictional application used to demonstrate the admin dashboard.',
      skills: 'Poster design, chaotic energy, colour theory.',
      previous_experience: 'Department fest design team (fictional).',
      event_idea: 'A silent-disco study session.',
      portfolio_url: null,
      consent: true,
      status: 'new',
      review_notes: null,
      cycle: DEFAULT_SETTINGS.recruitment_cycle,
      created_at: new Date(now - 86400000).toISOString(),
    },
  ]

  const formResponses: FormResponse[] = [
    { id: 'demo-resp-1', form_id: 'demo-form-1', responses: { f1: 'Rooftop poetry', f2: 'Sunset, mics, chai.', f3: 'Chill', f4: ['Planning'] }, created_at: new Date().toISOString() },
  ]

  const settings: SiteSettings = structuredClone(DEFAULT_SETTINGS)
  const votes: Record<string, number> = { 'Running on caffeine': 14, 'Actually being productive': 4, 'Here for the people': 11, 'Mentally on vacation': 9 }

  return { events, images, forms, team, milestones, poll, applications, formResponses, settings, votes }
}

/** The in-memory demo "database". Resets on every page refresh. */
export const demoDb = buildDemoData()
