import {
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
  useRef,
} from 'react'
import { useReducedMotion } from 'framer-motion'

type MagnetProps = {
  children: ReactNode
  className?: string
  padding?: number
  strength?: number
  activeTransition?: string
  inactiveTransition?: string
}

export function Magnet({
  children,
  className,
  padding = 150,
  strength = 3,
  activeTransition = 'transform 0.3s ease-out',
  inactiveTransition = 'transform 0.6s ease-in-out',
}: MagnetProps) {
  const ref = useRef<HTMLDivElement>(null)
  const reduceMotion = useReducedMotion()

  const handlePointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (!ref.current || reduceMotion || event.pointerType === 'touch') return

    const rect = ref.current.getBoundingClientRect()
    const centerX = rect.left + rect.width / 2
    const centerY = rect.top + rect.height / 2
    const distanceX = event.clientX - centerX
    const distanceY = event.clientY - centerY
    const inRange =
      event.clientX >= rect.left - padding &&
      event.clientX <= rect.right + padding &&
      event.clientY >= rect.top - padding &&
      event.clientY <= rect.bottom + padding

    if (inRange) {
      ref.current.style.transition = activeTransition
      ref.current.style.transform = `translate3d(${distanceX / strength}px, ${distanceY / strength}px, 0)`
    }
  }

  const reset = () => {
    if (!ref.current) return
    ref.current.style.transition = inactiveTransition
    ref.current.style.transform = 'translate3d(0, 0, 0)'
  }

  return (
    <div
      className={className}
      onPointerMove={handlePointerMove}
      onPointerLeave={reset}
    >
      <div ref={ref} style={{ willChange: 'transform' }}>
        {children}
      </div>
    </div>
  )
}
