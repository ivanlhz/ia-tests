import type { Project } from '../../types/content'
import { FadeIn } from '../../components/ui/FadeIn'
import { ContactFooter } from './ContactFooter'
import { ProjectCard } from './ProjectCard'

type ProjectsSectionProps = {
  contactEmail: string
  projects: readonly Project[]
}

export function ProjectsSection({
  contactEmail,
  projects,
}: ProjectsSectionProps) {
  return (
    <section
      id="projects"
      className="relative z-10 -mt-10 rounded-t-[40px] bg-[#0C0C0C] px-5 pb-24 pt-20 sm:-mt-12 sm:rounded-t-[50px] sm:px-8 sm:pt-24 md:-mt-14 md:rounded-t-[60px] md:px-10 md:pb-32 md:pt-32"
    >
      <FadeIn>
        <h2 className="hero-heading mb-16 text-center text-[clamp(3rem,12vw,160px)] font-black uppercase leading-none tracking-tight sm:mb-20 md:mb-28">
          Project
        </h2>
      </FadeIn>

      <div className="mx-auto max-w-[1400px]">
        {projects.map((project, index) => (
          <ProjectCard
            key={project.name}
            project={project}
            index={index}
            total={projects.length}
          />
        ))}
      </div>

      <ContactFooter email={contactEmail} />
    </section>
  )
}
