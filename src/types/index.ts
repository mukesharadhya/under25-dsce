// Shared domain types. These mirror the Supabase tables in /supabase/migrations.

export type EventAlbum = {
  id: string
  title: string
  slug: string
  description: string
  category: string
  event_date: string // ISO date (YYYY-MM-DD)
  cover_image: string | null // storage path (or demo URL)
  is_published: boolean
  is_featured: boolean
  created_at: string
  image_count?: number
}

export type EventImage = {
  id: string
  event_id: string
  storage_path: string
  caption: string | null
  alt_text: string | null
  display_order: number
  created_at: string
}

export const APPLICATION_STATUSES = ['new', 'under_review', 'shortlisted', 'selected', 'not_selected'] as const
export type ApplicationStatus = (typeof APPLICATION_STATUSES)[number]

export type RecruitmentApplication = {
  id: string
  full_name: string
  email: string
  branch: string
  academic_year: string
  preferred_teams: string[]
  motivation: string
  skills: string
  previous_experience: string
  event_idea: string
  portfolio_url: string | null
  consent: boolean
  status: ApplicationStatus
  review_notes: string | null
  cycle: string
  created_at: string
}

export type FormFieldType = 'short_text' | 'long_text' | 'email' | 'dropdown' | 'multiple_choice' | 'checkboxes'

export type FormField = {
  id: string
  type: FormFieldType
  label: string
  help?: string
  required: boolean
  options?: string[]
}

export type FormCategory =
  | 'recruitment'
  | 'event_registration'
  | 'feedback'
  | 'volunteer'
  | 'workshop'
  | 'suggestion'
  | 'survey'

export type HubForm = {
  id: string
  title: string
  slug: string
  description: string
  category: FormCategory
  form_type: 'internal' | 'external'
  external_url: string | null
  fields: FormField[]
  is_published: boolean
  opens_at: string | null
  closes_at: string | null
  created_at: string
  response_count?: number
}

export type FormResponse = {
  id: string
  form_id: string
  responses: Record<string, string | string[]>
  created_at: string
}

export type TeamMember = {
  id: string
  name: string
  position: string
  photograph: string | null
  bio: string
  fun_fact: string | null
  favourite_song: string | null
  social_link: string | null
  display_order: number
  is_published: boolean
}

export type Milestone = {
  id: string
  title: string
  description: string
  milestone_date: string
  kind: 'founding' | 'milestone' | 'event' | 'achievement' | 'collaboration' | 'summit'
  photograph: string | null
  is_published: boolean
}

export type Poll = {
  id: string
  question: string
  options: string[]
  is_active: boolean
}

export type PollResults = Record<string, number>

/** Everything stored in the key/value `site_settings` table. All values are public. */
export type SiteSettings = {
  recruitment_open: boolean
  recruitment_cycle: string
  recruitment_teams: string[]
  contact_email: string
  instagram_url: string
  linkedin_url: string
  announcement: { active: boolean; text: string; link: string }
  upcoming_event: { active: boolean; title: string; starts_at: string; link: string }
  about: {
    who_we_are: string[]
    vision: string
    mission: string
  }
}
