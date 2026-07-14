import { useEffect, useRef } from 'react'

type MarqueeRowProps = {
  images: readonly string[]
  direction: 1 | -1
}

export function MarqueeRow({ images, direction }: MarqueeRowProps) {
  const rowRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    let frame = 0
    const reduceMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches

    const update = () => {
      frame = 0
      const section = rowRef.current?.closest('section')
      if (!rowRef.current || !section) return
      if (reduceMotion) {
        rowRef.current.style.transform = 'translate3d(0, 0, 0)'
        return
      }

      const sectionTop = section.getBoundingClientRect().top + window.scrollY
      const offset = (window.scrollY - sectionTop + window.innerHeight) * 0.3
      rowRef.current.style.transform = `translate3d(${direction * (offset - 200)}px, 0, 0)`
    }

    const onScroll = () => {
      if (!frame) frame = window.requestAnimationFrame(update)
    }

    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll, { passive: true })

    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      if (frame) window.cancelAnimationFrame(frame)
    }
  }, [direction])

  const repeatedImages = [...images, ...images, ...images]

  return (
    <div
      ref={rowRef}
      className="flex w-max gap-3"
      style={{ willChange: 'transform' }}
      aria-hidden="true"
    >
      {repeatedImages.map((src, index) => (
        <img
          key={`${src}-${index}`}
          src={src}
          alt=""
          className="h-[270px] w-[420px] shrink-0 rounded-2xl bg-zinc-900 object-cover"
          loading="lazy"
        />
      ))}
    </div>
  )
}
