// ─────────────────────────────────────────────────────────────
// EDITABLE SITE CONFIGURATION
// Static copy and defaults live here. Anything the team needs to
// change without a developer (recruitment open/closed, contact
// details, team, timeline…) is managed in the Admin Dashboard and
// stored in Supabase. The values below are only fallbacks.
// ─────────────────────────────────────────────────────────────
import type { SiteSettings } from '../types'

export const SITE = {
  name: 'Under25 DSCE',
  college: 'Dayananda Sagar College of Engineering',
  city: 'Bengaluru',
  officialUnder25Url: 'https://under25universe.com/',
}

export const NAV_LINKS = [
  { to: '/', label: 'Home' },
  { to: '/about', label: 'About Us' },
  { to: '/gallery', label: 'Gallery' },
  { to: '/forms', label: 'Forms' },
] as const

/**
 * Nationwide Under25 figures (NOT Under25 DSCE figures).
 *
 * Verified against https://under25universe.com/ on 2026-12-06. The homepage
 * listed "2 Mil+ Students", "1500+ Colleges Network" and "600+ Live Experiences".
 *
 * The brief also mentioned "265+ cities" and "325+ brands". Those figures were
 * NOT visible on the official site, so they are kept here with verified:false
 * and are hidden from the page until someone confirms them.
 */
export const NATIONWIDE_STATS: {
  value: number
  suffix: string
  label: string
  verified: boolean
}[] = [
  { value: 2, suffix: 'M+', label: 'Students', verified: true },
  { value: 1500, suffix: '+', label: 'Colleges in the network', verified: true },
  { value: 600, suffix: '+', label: 'Live experiences', verified: true },
  { value: 265, suffix: '+', label: 'Cities', verified: false },
  { value: 325, suffix: '+', label: 'Brands', verified: false },
]
export const NATIONWIDE_STATS_SOURCE = {
  url: 'https://under25universe.com/',
  checkedOn: '6 Dec 2026',
}

export const MARQUEE_WORDS = ['CREATE', 'CONNECT', 'EXPRESS', 'EXPLORE', 'EXPERIENCE', 'REPEAT']

export const MOOD_LINES = [
  'Attendance is temporary. Memories are forever.',
  'Your people are probably here.',
  'College has a side quest.',
  'Good ideas deserve good company.',
  'Less scrolling. More living.',
  "The syllabus didn't cover this.",
]

export const STICKERS = [
  { text: 'GOOD VIBES ONLY', secret: 'certified by the vibe committee' },
  { text: 'MADE BY STUDENTS', secret: 'and a worrying amount of chai' },
  { text: 'NOT ANOTHER LECTURE', secret: 'pinky promise' },
  { text: 'PLOT TWIST', secret: "you're the main character" },
  { text: 'CAMPUS CHAOS', secret: 'organised chaos, technically' },
  { text: 'MAIN CHARACTER ENERGY', secret: 'side quests included' },
]

/** Activity types. These are kinds of things the community does, not a list of verified past DSCE events. */
export const ACTIVITIES = [
  { title: 'Open Mics', blurb: 'A stage for student talent and self-expression.', icon: 'mic' },
  { title: 'Music & Performances', blurb: 'Celebrating art, music and entertainment.', icon: 'music' },
  { title: 'Workshops', blurb: 'Learning new things beyond textbooks.', icon: 'pencil' },
  { title: 'Community Meetups', blurb: 'Finding your people and building meaningful connections.', icon: 'users' },
  { title: 'Speaker Sessions', blurb: 'Discovering new ideas and fresh perspectives.', icon: 'megaphone' },
  { title: 'Campus Experiences', blurb: 'Making college life memorable.', icon: 'map' },
  { title: 'Creative Activities', blurb: 'A space for imagination and self-expression.', icon: 'sparkles' },
  { title: 'Leadership', blurb: 'Developing skills through real-world experiences.', icon: 'star' },
] as const

export const CORE_VALUES = ['CREATIVITY', 'COMMUNITY', 'INDIVIDUALITY', 'EXPRESSION', 'GROWTH', 'COLLABORATION', 'GOOD VIBES']

export const WHY_JOIN = [
  'Meet like-minded students.',
  'Build leadership and communication skills.',
  'Explore creative interests.',
  'Gain event management experience.',
  'Expand your network.',
  'Discover new opportunities.',
  'Make memories beyond the classroom.',
  'Become part of a larger youth community.',
]

export const EVENT_CATEGORIES = [
  'Open Mic',
  'Music',
  'Workshop',
  'Meetup',
  'Speaker Session',
  'Campus Experience',
  'Creative',
  'Summit',
  'Other',
]

export const BRANCHES = [
  'Computer Science & Engineering',
  'CSE (AI & ML)',
  'CSE (Data Science)',
  'CSE (Cyber Security)',
  'Information Science & Engineering',
  'Artificial Intelligence & Machine Learning',
  'Electronics & Communication Engineering',
  'Electrical & Electronics Engineering',
  'Electronics & Instrumentation Engineering',
  'Mechanical Engineering',
  'Civil Engineering',
  'Chemical Engineering',
  'Aeronautical Engineering',
  'Automobile Engineering',
  'Biotechnology',
  'Medical Electronics',
  'Telecommunication Engineering',
  'Other',
]

export const ACADEMIC_YEARS = ['1st year', '2nd year', '3rd year', '4th year']

/**
 * Optional: restrict recruitment to college email domains, e.g. ['dsce.edu.in'].
 * Left empty because the official domain has not been confirmed. The same rule
 * must also be set in the `submit_application` SQL function (allowed_domains).
 */
export const ALLOWED_EMAIL_DOMAINS: string[] = []

export const FORM_CATEGORY_LABELS: Record<string, string> = {
  recruitment: 'Recruitment',
  event_registration: 'Event registration',
  feedback: 'Event feedback',
  volunteer: 'Volunteers',
  workshop: 'Workshop',
  suggestion: 'Event suggestions',
  survey: 'Survey',
}

export const UPLOAD_RULES = {
  maxBytes: 10 * 1024 * 1024, // 10 MB per original file
  accept: ['image/jpeg', 'image/png', 'image/webp'],
  acceptExt: '.jpg,.jpeg,.png,.webp',
  fullMaxPx: 2000, // longest edge of the stored "full" image
  thumbMaxPx: 640, // longest edge of the stored thumbnail
}

/** Fallback settings used before Supabase responds, or in demo mode. Placeholders are marked. */
export const DEFAULT_SETTINGS: SiteSettings = {
  recruitment_open: true,
  recruitment_cycle: '2026-27',
  recruitment_teams: [
    'Event Management',
    'Marketing & Public Relations',
    'Graphic Design',
    'Photography & Videography',
    'Content & Copywriting',
    'Social Media',
    'Technical & Web Development',
    'Operations & Logistics',
    'Community Engagement',
  ],
  contact_email: 'under25dsce@example.com', // PLACEHOLDER — replace in Admin → Site content
  instagram_url: 'https://instagram.com/', // PLACEHOLDER — replace in Admin → Site content
  linkedin_url: '',
  announcement: { active: false, text: '', link: '' },
  upcoming_event: { active: false, title: '', starts_at: '', link: '' },
  about: {
    who_we_are: [
      'Under25 DSCE is a student-driven community at Dayananda Sagar College of Engineering that celebrates creativity, individuality and youth culture.',
      'We aim to bring students together through exciting experiences, meaningful conversations and opportunities to explore life beyond academics.',
      "We're not just another college club. We're a space to discover yourself, find your people and make college life unforgettable.",
    ],
    vision: 'To build an inclusive and vibrant campus community where every student feels empowered to express, explore and grow.',
    mission: 'To create memorable experiences, encourage creativity, build meaningful connections and provide opportunities beyond academics.',
  },
}
