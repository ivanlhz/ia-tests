import { useRef, type CSSProperties } from 'react'
import { motion, useScroll, useTransform, type MotionValue } from 'framer-motion'

interface CharProps {
  char: string
  progress: MotionValue<number>
  range: [number, number]
}

const Char = ({ char, progress, range }: CharProps) => {
  const opacity = useTransform(progress, range, [0.2, 1])

  return (
    <span className="relative inline-block">
      <span className="invisible">{char}</span>
      <motion.span className="absolute left-0 top-0" style={{ opacity }}>
        {char}
      </motion.span>
    </span>
  )
}

interface AnimatedTextProps {
  text: string
  className?: string
  style?: CSSProperties
}

const AnimatedText = ({ text, className, style }: AnimatedTextProps) => {
  const containerRef = useRef<HTMLParagraphElement>(null)
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start 0.8', 'end 0.2'],
  })

  const words = text.split(' ')
  const totalChars = text.length
  let charIndex = 0

  return (
    <p ref={containerRef} className={className} style={style}>
      {words.map((word, wordIdx) => {
        const wordStart = charIndex
        charIndex += word.length + 1
        return (
          <span key={wordIdx} className="inline-block whitespace-nowrap">
            {word.split('').map((char, i) => {
              const index = wordStart + i
              return (
                <Char
                  key={i}
                  char={char}
                  progress={scrollYProgress}
                  range={[index / totalChars, (index + 1) / totalChars]}
                />
              )
            })}
            {wordIdx < words.length - 1 && <span>&nbsp;</span>}
          </span>
        )
      })}
    </p>
  )
}

export default AnimatedText
