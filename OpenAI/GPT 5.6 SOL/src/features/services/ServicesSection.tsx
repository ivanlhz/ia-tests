import type { Service } from '../../types/content'
import { FadeIn } from '../../components/ui/FadeIn'
import { ServiceItem } from './ServiceItem'

type ServicesSectionProps = {
  services: readonly Service[]
}

export function ServicesSection({ services }: ServicesSectionProps) {
  return (
    <section
      id="services"
      className="rounded-t-[40px] bg-white px-5 py-20 text-[#0C0C0C] sm:rounded-t-[50px] sm:px-8 sm:py-24 md:rounded-t-[60px] md:px-10 md:py-32"
    >
      <FadeIn>
        <h2 className="mb-16 text-center text-[clamp(3rem,12vw,160px)] font-black uppercase leading-none tracking-tight sm:mb-20 md:mb-28">
          Services
        </h2>
      </FadeIn>

      <div className="mx-auto max-w-5xl border-t border-[rgba(12,12,12,0.15)]">
        {services.map((service, index) => (
          <ServiceItem key={service.name} index={index} service={service} />
        ))}
      </div>
    </section>
  )
}
