import { z } from 'zod'
import { ALLOWED_EMAIL_DOMAINS } from '../../config/site'

// Friendly but clear error messages. The same rules are re-checked
// server-side in the `submit_application` SQL function.

const longText = (label: string, min = 20) =>
  z
    .string()
    .trim()
    .min(min, `Give us a little more than that. ${label} needs at least ${min} characters.`)
    .max(1500, 'Love the enthusiasm, but keep it under 1,500 characters.')

export const recruitmentSchema = z.object({
  full_name: z.string().trim().min(2, 'We need your full name.').max(100, "That's a long name. Keep it under 100 characters."),
  email: z
    .string()
    .trim()
    .toLowerCase()
    .min(1, 'Your college email, please.')
    .pipe(z.email("That email doesn't look right. Check for typos."))
    .refine(
      (email) => ALLOWED_EMAIL_DOMAINS.length === 0 || ALLOWED_EMAIL_DOMAINS.some((d) => email.endsWith('@' + d)),
      { message: `Use your college email (${ALLOWED_EMAIL_DOMAINS.join(' or ')}).` },
    ),
  branch: z.string().min(1, 'Pick your branch.'),
  academic_year: z.string().min(1, 'Pick your current year.'),
  preferred_teams: z.array(z.string()).min(1, 'Pick at least one team. You can pick more than one.').max(9),
  motivation: longText('This answer'),
  skills: longText('This answer'),
  previous_experience: z.string().trim().min(2, "It's okay if this is your first time. Just say so!").max(1500),
  event_idea: longText('Your dream event', 10),
  portfolio_url: z
    .string()
    .trim()
    .max(300)
    .refine((v) => v === '' || /^https?:\/\/\S+\.\S+/.test(v), 'Links should start with https://')
    .optional()
    .or(z.literal('')),
  consent: z.boolean().refine((v) => v === true, 'Please tick the consent box so we can process your application.'),
  // Honeypot: real people never see or fill this field. Bots usually do.
  website: z.string().max(0).optional(),
})

export type RecruitmentInput = z.input<typeof recruitmentSchema>
export type RecruitmentValues = z.output<typeof recruitmentSchema>

/** Which fields belong to which step: used to validate one step at a time. */
export const STEP_FIELDS: (keyof RecruitmentInput)[][] = [
  ['full_name', 'email', 'branch', 'academic_year'],
  ['preferred_teams'],
  ['motivation', 'skills', 'previous_experience', 'event_idea', 'portfolio_url'],
  ['consent'],
]
