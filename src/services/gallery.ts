import { BUCKET, IS_DEMO, SUPABASE_ANON_KEY, SUPABASE_URL, supabase, thumbPath } from '../lib/supabase'
import { demoDb } from '../lib/demoData'
import { processImage, validateImageFile } from '../lib/images'
import { slugify, uid } from '../lib/utils'
import type { EventAlbum, EventImage } from '../types'
import { ApiError, demoDelay, unwrap } from './base'

type AlbumRow = EventAlbum & { event_images?: { count: number }[] }
const withCount = (r: AlbumRow): EventAlbum => {
  const { event_images, ...rest } = r
  return { ...rest, image_count: event_images?.[0]?.count ?? 0 }
}

// ── Public reads ─────────────────────────────────────────────

/** Albums, newest first. RLS hides unpublished albums from non-admins automatically. */
export async function listAlbums(opts: { includeUnpublished?: boolean } = {}): Promise<EventAlbum[]> {
  if (IS_DEMO) {
    await demoDelay()
    return demoDb.events
      .filter((e) => opts.includeUnpublished || e.is_published)
      .map((e) => ({ ...e, image_count: demoDb.images.filter((i) => i.event_id === e.id).length }))
      .sort((a, b) => b.event_date.localeCompare(a.event_date))
  }
  let q = supabase.from('events').select('*, event_images(count)').order('event_date', { ascending: false })
  if (!opts.includeUnpublished) q = q.eq('is_published', true)
  return (unwrap(await q) as AlbumRow[]).map(withCount)
}

export async function getAlbumBySlug(slug: string): Promise<EventAlbum | null> {
  if (IS_DEMO) {
    await demoDelay(200)
    return demoDb.events.find((e) => e.slug === slug && e.is_published) ?? null
  }
  const data = unwrap(await supabase.from('events').select('*, event_images(count)').eq('slug', slug).eq('is_published', true).maybeSingle())
  return data ? withCount(data as AlbumRow) : null
}

export async function getAlbumById(id: string): Promise<EventAlbum | null> {
  if (IS_DEMO) return demoDb.events.find((e) => e.id === id) ?? null
  const data = unwrap(await supabase.from('events').select('*, event_images(count)').eq('id', id).maybeSingle())
  return data ? withCount(data as AlbumRow) : null
}

/** Images of one album in display order, paginated for big albums. */
export async function listImages(eventId: string, offset = 0, limit = 1000): Promise<{ images: EventImage[]; total: number }> {
  if (IS_DEMO) {
    await demoDelay(200)
    const all = demoDb.images.filter((i) => i.event_id === eventId).sort((a, b) => a.display_order - b.display_order)
    return { images: all.slice(offset, offset + limit), total: all.length }
  }
  const res = await supabase
    .from('event_images')
    .select('*', { count: 'exact' })
    .eq('event_id', eventId)
    .order('display_order', { ascending: true })
    .order('created_at', { ascending: true })
    .range(offset, offset + limit - 1)
  const images = unwrap(res) as EventImage[]
  return { images, total: res.count ?? images.length }
}

/** Featured albums for the homepage, each with a few preview images. */
export async function getFeaturedAlbums(limit = 3): Promise<(EventAlbum & { previews: EventImage[] })[]> {
  const albums = (await listAlbums()).filter((a) => a.is_featured).slice(0, limit)
  // Fallback: if nothing is featured, show the most recent albums.
  const chosen = albums.length ? albums : (await listAlbums()).slice(0, limit)
  return Promise.all(chosen.map(async (a) => ({ ...a, previews: (await listImages(a.id, 0, 3)).images })))
}

// ── Admin: albums ────────────────────────────────────────────

export type AlbumInput = Pick<EventAlbum, 'title' | 'description' | 'category' | 'event_date' | 'is_published' | 'is_featured'> & { slug?: string }

export async function createAlbum(input: AlbumInput): Promise<EventAlbum> {
  const slug = input.slug?.trim() ? slugify(input.slug) : slugify(input.title)
  if (!slug) throw new ApiError('Give the album a title.')
  if (IS_DEMO) {
    await demoDelay()
    if (demoDb.events.some((e) => e.slug === slug)) throw new ApiError('An album with this URL already exists. Change the title or slug.')
    const album: EventAlbum = { ...input, slug, id: uid(), cover_image: null, created_at: new Date().toISOString() }
    demoDb.events.unshift(album)
    return album
  }
  const res = await supabase.from('events').insert({ ...input, slug }).select().single()
  if (res.error?.code === '23505') throw new ApiError('An album with this URL already exists. Change the title or slug.')
  return unwrap(res) as EventAlbum
}

export async function updateAlbum(id: string, patch: Partial<EventAlbum>): Promise<void> {
  const clean = { ...patch }
  delete clean.image_count
  if (clean.slug !== undefined) clean.slug = slugify(clean.slug)
  if (IS_DEMO) {
    await demoDelay(150)
    const e = demoDb.events.find((x) => x.id === id)
    if (e) Object.assign(e, clean)
    return
  }
  const res = await supabase.from('events').update(clean).eq('id', id)
  if (res.error?.code === '23505') throw new ApiError('That URL slug is already used by another album.')
  unwrap(res)
}

/** Deletes the album, its image rows (cascade) and the files in storage. */
export async function deleteAlbum(id: string): Promise<void> {
  if (IS_DEMO) {
    await demoDelay()
    demoDb.events = demoDb.events.filter((e) => e.id !== id)
    demoDb.images = demoDb.images.filter((i) => i.event_id !== id)
    return
  }
  const { images } = await listImages(id)
  await removeFiles(images.map((i) => i.storage_path))
  unwrap(await supabase.from('events').delete().eq('id', id))
}

// ── Admin: images ────────────────────────────────────────────

async function removeFiles(paths: string[]) {
  const all = paths.flatMap((p) => [p, thumbPath(p)]).filter((p, i, arr) => arr.indexOf(p) === i)
  for (let i = 0; i < all.length; i += 100) {
    unwrap(await supabase.storage.from(BUCKET).remove(all.slice(i, i + 100)))
  }
}

/**
 * Uploads one file to Storage with real progress events.
 * supabase-js has no progress callback, so we call the Storage REST API with XHR.
 */
function xhrUpload(path: string, blob: Blob, token: string, onProgress: (loaded: number) => void): Promise<void> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest()
    xhr.open('POST', `${SUPABASE_URL}/storage/v1/object/${BUCKET}/${path.split('/').map(encodeURIComponent).join('/')}`)
    xhr.setRequestHeader('Authorization', `Bearer ${token}`)
    xhr.setRequestHeader('apikey', SUPABASE_ANON_KEY)
    xhr.setRequestHeader('Content-Type', blob.type)
    xhr.setRequestHeader('x-upsert', 'false')
    xhr.setRequestHeader('cache-control', 'max-age=31536000')
    xhr.upload.onprogress = (e) => e.lengthComputable && onProgress(e.loaded)
    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300) return resolve()
      let msg = `Upload failed (${xhr.status}).`
      try {
        msg = JSON.parse(xhr.responseText).message ?? msg
      } catch {
        /* keep default */
      }
      if (xhr.status === 403 || xhr.status === 401) msg = 'Upload refused: you need to be signed in as an admin.'
      reject(new ApiError(msg))
    }
    xhr.onerror = () => reject(new ApiError('Network error while uploading.'))
    xhr.send(blob)
  })
}

/**
 * Validate → compress + strip metadata → upload full + thumbnail → save DB row.
 * onProgress receives 0..1.
 */
export async function storeImageFile(file: File, folder: string, onProgress: (p: number) => void = () => {}): Promise<string> {
  const check = validateImageFile(file)
  if (!check.ok) throw new ApiError(check.reason)
  onProgress(0.05)
  const processed = await processImage(file)
  onProgress(0.15)

  if (IS_DEMO) {
    // Demo: keep a temporary in-browser URL. It disappears when the page reloads.
    await demoDelay(400)
    onProgress(1)
    return URL.createObjectURL(processed.full)
  }

  const { data } = await supabase.auth.getSession()
  const token = data.session?.access_token
  if (!token) throw new ApiError('Your session expired. Please sign in again.')

  const path = `${folder}/${uid()}.webp`
  const total = processed.full.size + processed.thumb.size
  await xhrUpload(path, processed.full, token, (l) => onProgress(0.15 + 0.8 * (l / total)))
  await xhrUpload(thumbPath(path), processed.thumb, token, (l) => onProgress(0.15 + 0.8 * ((processed.full.size + l) / total)))
  return path
}

/** Removes a stored image (and its thumbnail). Ignores demo/external URLs. */
export async function removeStoredImage(path: string | null | undefined) {
  if (!path || IS_DEMO || /^(https?:|data:|blob:)/.test(path)) return
  await removeFiles([path])
}

export async function uploadImage(eventId: string, file: File, displayOrder: number, onProgress: (p: number) => void): Promise<EventImage> {
  const altFromName = file.name.replace(/\.[a-z0-9]+$/i, '').replace(/[-_]+/g, ' ').slice(0, 120)
  const path = await storeImageFile(file, `events/${eventId}`, onProgress)

  if (IS_DEMO) {
    const img: EventImage = {
      id: uid(),
      event_id: eventId,
      storage_path: path,
      caption: null,
      alt_text: altFromName,
      display_order: displayOrder,
      created_at: new Date().toISOString(),
    }
    demoDb.images.push(img)
    return img
  }

  const res = await supabase
    .from('event_images')
    .insert({ event_id: eventId, storage_path: path, alt_text: altFromName, display_order: displayOrder })
    .select()
    .single()
  if (res.error) {
    await removeFiles([path]) // don't leave orphaned files behind
  }
  onProgress(1)
  return unwrap(res) as EventImage
}

export async function updateImage(id: string, patch: Partial<Pick<EventImage, 'caption' | 'alt_text' | 'display_order'>>) {
  if (IS_DEMO) {
    const img = demoDb.images.find((i) => i.id === id)
    if (img) Object.assign(img, patch)
    return
  }
  unwrap(await supabase.from('event_images').update(patch).eq('id', id))
}

/** Persist a new order: ids in their new order. */
export async function reorderImages(ids: string[]) {
  if (IS_DEMO) {
    ids.forEach((id, i) => {
      const img = demoDb.images.find((x) => x.id === id)
      if (img) img.display_order = i
    })
    return
  }
  await Promise.all(ids.map((id, i) => supabase.from('event_images').update({ display_order: i }).eq('id', id).then(unwrap)))
}

export async function deleteImage(img: EventImage, album: EventAlbum) {
  if (IS_DEMO) {
    demoDb.images = demoDb.images.filter((i) => i.id !== img.id)
    if (album.cover_image === img.storage_path) await updateAlbum(album.id, { cover_image: null })
    return
  }
  unwrap(await supabase.from('event_images').delete().eq('id', img.id))
  await removeFiles([img.storage_path])
  if (album.cover_image === img.storage_path) await updateAlbum(album.id, { cover_image: null })
}
