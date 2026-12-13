import { createClient, type SupabaseClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined

export const BUCKET = (import.meta.env.VITE_SUPABASE_BUCKET as string | undefined) || 'gallery'

/**
 * DEMO MODE: when no Supabase credentials are configured, the site runs on
 * fictional in-memory sample data. Nothing is stored permanently and
 * no form submission leaves the browser.
 */
export const IS_DEMO = !url || !anonKey

export const SUPABASE_URL = url ?? ''
export const SUPABASE_ANON_KEY = anonKey ?? ''

// Only create a real client when configured. Services check IS_DEMO first.
export const supabase: SupabaseClient = IS_DEMO
  ? (null as unknown as SupabaseClient)
  : createClient(url!, anonKey!, {
      auth: { persistSession: true, autoRefreshToken: true },
    })

/** Public URL for a file in the storage bucket. Demo/absolute URLs pass through untouched. */
export function publicUrl(path: string | null | undefined): string {
  if (!path) return ''
  if (/^(https?:|data:|blob:|\/)/.test(path)) return path
  if (IS_DEMO) return path
  return supabase.storage.from(BUCKET).getPublicUrl(path).data.publicUrl
}

/** Every upload stores a small thumbnail next to the full image: `abc.webp` → `abc_thumb.webp`. */
export function thumbPath(path: string): string {
  return path.replace(/\.webp$/, '_thumb.webp')
}

export function thumbUrl(path: string | null | undefined): string {
  if (!path) return ''
  if (/^(https?:|data:|blob:|\/)/.test(path) || IS_DEMO) return publicUrl(path)
  return publicUrl(thumbPath(path))
}
