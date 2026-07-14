import { AboutSection } from './features/about/AboutSection'
import { HeroSection } from './features/hero/HeroSection'
import { MarqueeSection } from './features/marquee/MarqueeSection'
import { ProjectsSection } from './features/projects/ProjectsSection'
import { ServicesSection } from './features/services/ServicesSection'
import { aboutDecorations, aboutText } from './data/about'
import { CONTACT_EMAIL } from './data/contact'
import { marqueeImages } from './data/marqueeImages'
import { navigationLinks } from './data/navigation'
import { projects } from './data/projects'
import { services } from './data/services'

export default function App() {
  return (
    <main className="noise overflow-x-clip bg-[#0C0C0C]">
      <HeroSection
        contactEmail={CONTACT_EMAIL}
        navigationLinks={navigationLinks}
      />
      <MarqueeSection images={marqueeImages} />
      <AboutSection
        contactEmail={CONTACT_EMAIL}
        decorations={aboutDecorations}
        text={aboutText}
      />
      <ServicesSection services={services} />
      <ProjectsSection contactEmail={CONTACT_EMAIL} projects={projects} />
    </main>
  )
}
