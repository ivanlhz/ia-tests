import type { Service } from '../../types/content'
import { FadeIn } from '../../components/ui/FadeIn'

type ServiceItemProps = {
  index: number
  service: Service
}

export function ServiceItem({ index, service }: ServiceItemProps) {
  return (
    <FadeIn delay={index * 0.1} y={30}>
      <article className="grid grid-cols-[0.55fr_1.45fr] gap-5 border-b border-[rgba(12,12,12,0.15)] py-8 sm:grid-cols-[0.45fr_1.55fr] sm:gap-8 sm:py-10 md:py-12">
        <p className="text-[clamp(3rem,10vw,140px)] font-black leading-[0.82] tracking-tighter">
          {String(index + 1).padStart(2, '0')}
        </p>
        <div className="pt-1 sm:pt-2">
          <h3 className="text-[clamp(1rem,2.2vw,2.1rem)] font-medium uppercase leading-tight">
            {service.name}
          </h3>
          <p className="mt-3 max-w-2xl text-[clamp(0.85rem,1.6vw,1.25rem)] font-light leading-relaxed opacity-60 sm:mt-4">
            {service.description}
          </p>
        </div>
      </article>
    </FadeIn>
  )
}
