import { motion, useTransform, type MotionValue } from 'framer-motion'

type AnimatedCharacterProps = {
  character: string
  index: number
  count: number
  progress: MotionValue<number>
}

export function AnimatedCharacter({
  character,
  index,
  count,
  progress,
}: AnimatedCharacterProps) {
  const start = index / count
  const end = Math.min(1, start + 1 / count + 0.08)
  const opacity = useTransform(progress, [start, end], [0.2, 1])
  const visibleCharacter = character === ' ' ? '\u00A0' : character

  return (
    <span className="relative inline-block">
      <span className="invisible">{visibleCharacter}</span>
      <motion.span aria-hidden="true" className="absolute inset-0" style={{ opacity }}>
        {visibleCharacter}
      </motion.span>
    </span>
  )
}
