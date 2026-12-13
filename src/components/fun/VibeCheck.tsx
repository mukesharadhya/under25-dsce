import { useEffect, useState } from 'react'
import { motion } from 'motion/react'
import { getActivePoll, getPollResults, vote } from '../../services/polls'
import type { Poll, PollResults } from '../../types'
import { errorMessage } from '../../lib/utils'
import { burst } from '../../lib/confetti'
import { Spinner } from '../ui/States'

const BAR_COLORS = ['bg-acid', 'bg-pop', 'bg-flare', 'bg-paper']

/**
 * Anonymous "Vibe Check" poll. Not linked to recruitment or any identity:
 * the browser only remembers *that* it voted, so it can show the results.
 */
export function VibeCheck() {
  const [poll, setPoll] = useState<Poll | null>(null)
  const [results, setResults] = useState<PollResults | null>(null)
  const [picked, setPicked] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let alive = true
    getActivePoll()
      .then(async (p) => {
        if (!alive || !p) return
        setPoll(p)
        const previous = localStorage.getItem(`u25-voted-${p.id}`)
        if (previous) {
          setPicked(previous)
          setResults(await getPollResults(p.id))
        }
      })
      .catch(() => {})
      .finally(() => alive && setLoading(false))
    return () => {
      alive = false
    }
  }, [])

  if (loading) return <Spinner label="Loading poll" />
  if (!poll) return null

  const total = results ? Object.values(results).reduce((a, b) => a + b, 0) : 0

  const onVote = async (option: string) => {
    setBusy(true)
    setError(null)
    try {
      const r = await vote(poll, option)
      setResults(r)
      setPicked(option)
      localStorage.setItem(`u25-voted-${poll.id}`, option)
      burst({ x: 0.5, y: 0.8 })
    } catch (e) {
      setError(errorMessage(e))
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="brut-lg relative bg-volt p-5 text-paper md:p-8">
      <span className="hand absolute -top-9 right-4 z-10 rotate-3 text-2xl text-ink md:-top-10 md:text-3xl">anonymous, promise →</span>
      <p className="display text-sm text-acid">Vibe check</p>
      <h3 className="display mt-2 text-3xl md:text-5xl">{poll.question}</h3>
      {!results ? (
        <div className="mt-6 grid gap-3 sm:grid-cols-2" role="group" aria-label={poll.question}>
          {poll.options.map((o, i) => (
            <button
              key={o}
              type="button"
              disabled={busy}
              onClick={() => onVote(o)}
              className={`min-h-14 border-[3px] border-ink px-4 py-3 text-left font-bold text-ink shadow-[4px_4px_0_0_var(--color-ink)] transition-transform hover:-translate-y-1 active:translate-y-1 active:shadow-none disabled:opacity-60 ${BAR_COLORS[i % BAR_COLORS.length]}`}
              style={{ rotate: `${i % 2 ? 1 : -1}deg` }}
            >
              {o}
            </button>
          ))}
        </div>
      ) : (
        <ul className="mt-6 space-y-3" aria-label="Poll results">
          {poll.options.map((o, i) => {
            const n = results[o] ?? 0
            const pct = total ? Math.round((n / total) * 100) : 0
            return (
              <li key={o}>
                <div className="mb-1 flex justify-between gap-2 font-bold">
                  <span>
                    {o} {picked === o && <span className="hand ml-1 text-xl text-acid">← you</span>}
                  </span>
                  <span>{pct}%</span>
                </div>
                <div className="h-6 border-[3px] border-ink bg-ink/40">
                  <motion.div
                    className={`h-full ${BAR_COLORS[i % BAR_COLORS.length]}`}
                    initial={{ width: 0 }}
                    animate={{ width: `${pct}%` }}
                    transition={{ duration: 0.8, delay: i * 0.08 }}
                  />
                </div>
              </li>
            )
          })}
          <li className="pt-1 text-sm text-paper/75">{total.toLocaleString('en-IN')} votes so far. Just for fun, not connected to anything else.</li>
        </ul>
      )}
      {error && (
        <p role="alert" className="mt-3 font-bold text-acid">
          {error}
        </p>
      )}
    </div>
  )
}
