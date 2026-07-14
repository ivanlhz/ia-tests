import { useRef } from 'react'
import { useScroll } from 'framer-motion'
import { AnimatedCharacter } from './AnimatedCharacter'

type AnimatedTextProps = {
  children: string
}

export function AnimatedText({ children }: AnimatedTextProps) {
  const ref = useRef<HTMLParagraphElement>(null)
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start 0.8', 'end 0.2'],
  })
  const characters = [...children]

  return (
    <p
      ref={ref}
      aria-label={children}
      className="max-w-[560px] text-center text-[clamp(1rem,2vw,1.35rem)] font-medium leading-relaxed text-[#D7E2EA]"
    >
      {characters.map((character, index) => (
        <AnimatedCharacter
          key={`${character}-${index}`}
          character={character}
          index={index}
          count={characters.length}
          progress={scrollYProgress}
        />
      ))}
    </p>
  )
}
