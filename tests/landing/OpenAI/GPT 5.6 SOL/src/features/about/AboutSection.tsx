import type { AboutDecoration } from '../../types/content'
import { ContactButton } from '../../components/ui/ContactButton'
import { FadeIn } from '../../components/ui/FadeIn'
import { AnimatedText } from './AnimatedText'

type AboutSectionProps = {
  contactEmail: string
  decorations: readonly AboutDecoration[]
  text: string
}

export function AboutSection({
  contactEmail,
  decorations,
  text,
}: AboutSectionProps) {
  return (
    <section
      id="about"
      className="relative flex min-h-[100dvh] items-center justify-center overflow-hidden bg-[#0C0C0C] px-5 py-20 sm:px-8 md:px-10"
    >
      {decorations.map((decoration) => (
        <FadeIn
          key={decoration.src}
          delay={decoration.delay}
          duration={0.9}
          x={decoration.x}
          y={0}
          className={`pointer-events-none absolute z-0 ${decoration.className}`}
        >
          <img
            src={decoration.src}
            alt={decoration.alt}
            className="h-auto w-full"
            loading="lazy"
          />
        </FadeIn>
      ))}

      <div className="relative z-10 flex w-full flex-col items-center gap-10 sm:gap-14 md:gap-16">
        <FadeIn delay={0} y={40}>
          <h2 className="hero-heading text-center text-[clamp(3rem,12vw,160px)] font-black uppercase leading-none tracking-tight">
            About me
          </h2>
        </FadeIn>
        <div className="flex flex-col items-center gap-16 sm:gap-20 md:gap-24">
          <AnimatedText>{text}</AnimatedText>
          <ContactButton email={contactEmail} />
        </div>
      </div>
    </section>
  )
}
