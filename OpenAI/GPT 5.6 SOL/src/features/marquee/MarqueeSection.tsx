import { MarqueeRow } from './MarqueeRow'

type MarqueeSectionProps = {
  images: readonly string[]
}

export function MarqueeSection({ images }: MarqueeSectionProps) {
  return (
    <section
      aria-label="Selected motion work"
      className="overflow-hidden bg-[#0C0C0C] pb-10 pt-24 sm:pt-32 md:pt-40"
    >
      <div className="flex flex-col gap-3">
        <MarqueeRow images={images.slice(0, 11)} direction={1} />
        <MarqueeRow images={images.slice(11)} direction={-1} />
      </div>
    </section>
  )
}
