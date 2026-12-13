import { IS_DEMO, supabase } from '../lib/supabase'
import { demoDb } from '../lib/demoData'
import type { Poll, PollResults } from '../types'
import { demoDelay, unwrap } from './base'

export async function getActivePoll(): Promise<Poll | null> {
  if (IS_DEMO) return demoDb.poll
  const rows = unwrap(await supabase.from('polls').select('id, question, options, is_active').eq('is_active', true).order('created_at', { ascending: false }).limit(1)) as Poll[]
  return rows[0] ?? null
}

export async function getPollResults(pollId: string): Promise<PollResults> {
  if (IS_DEMO) return { ...demoDb.votes }
  return unwrap(await supabase.rpc('poll_results', { p_poll_id: pollId })) as PollResults
}

/**
 * A random token per browser stops casual double-voting. It's not personal data
 * and isn't connected to anything else on the site.
 */
function voterToken() {
  const key = 'u25-voter'
  let t = localStorage.getItem(key)
  if (!t) {
    t = crypto.randomUUID().replace(/-/g, '')
    localStorage.setItem(key, t)
  }
  return t
}

export async function vote(poll: Poll, option: string): Promise<PollResults> {
  if (IS_DEMO) {
    await demoDelay(300)
    demoDb.votes[option] = (demoDb.votes[option] ?? 0) + 1
    return { ...demoDb.votes }
  }
  return unwrap(await supabase.rpc('cast_vote', { p_poll_id: poll.id, p_option: option, p_voter: voterToken() })) as PollResults
}
