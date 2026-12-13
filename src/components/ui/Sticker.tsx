import { useState } from 'react'
import { motion } from 'motion/react'
import { cn } from '../../lib/utils'

const toneClass = {
  acid: 'bg-acid text-ink',
  pop: 'bg-pop text-ink',
  flare: 'bg-flare text-ink',
  volt: 'bg-volt text-paper',
  ink: 'bg-ink text-acid',
  paper: 'bg-paper text-ink',
}

type Props = {
  text: string
  secret?: string
  tone?: keyof typeof toneClass
  rotate?: number
  shape?: 'pill' | 'rect' | 'circle'
  className?: string
  onActivate?: () => void
}

/**
 * Interactive digital sticker: wobbles on hover, flips to reveal a hidden
 * message when clicked (or pressed with Enter/Space).
 */
export function Sticker({ text, secret, tone = 'acid', rotate = -6, shape = 'pill', className, onActivate }: Props) {
  const [flipped, setFlipped] = useState(false)
  const interactive = Boolean(secret || onActivate)
  const shapeClass = shape === 'circle' ? 'aspect-square rounded-full grid place-items-center text-center p-3 w-32' : shape === 'pill' ? 'rounded-full px-4 py-2' : 'px-4 py-2'

  const content = (
    <span className={cn('display block text-xs leading-tight md:text-sm', shape !== 'circle' && 'whitespace-nowrap')}>{flipped && secret ? <span className="hand text-base normal-case md:text-lg">{secret}</span> : text}</span>
  )

  if (!interactive) {
    return (
      <span className={cn('brut inline-block select-none', toneClass[tone], shapeClass, className)} style={{ rotate: `${rotate}deg` }} aria-hidden>
        {content}
      </span>
    )
  }
  return (
    <motion.button
      type="button"
      className={cn('brut inline-block cursor-pointer select-none', toneClass[tone], shapeClass, className)}
      initial={{ rotate }}
      whileHover={{ rotate: rotate + 8, scale: 1.08 }}
      whileTap={{ scale: 0.92 }}
      animate={{ rotate, rotateY: flipped ? 180 : 0 }}
      transition={{ type: 'spring', stiffness: 300, damping: 15 }}
      onClick={() => {
        setFlipped((f) => !f)
        onActivate?.()
      }}
      aria-label={secret ? `${text}. Sticker: press to ${flipped ? 'hide' : 'reveal'} a hidden message` : text}
      aria-pressed={secret ? flipped : undefined}
    >
      {/* Counter-flip the text so it reads correctly when the sticker is flipped */}
      <span style={{ display: 'block', transform: flipped ? 'rotateY(180deg)' : undefined }}>{content}</span>
    </motion.button>
  )
}
