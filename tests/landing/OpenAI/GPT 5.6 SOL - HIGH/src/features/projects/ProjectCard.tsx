import { type CSSProperties, useRef } from 'react'
import { motion, useScroll, useTransform } from 'framer-motion'
import type { Project } from '../../types/content'
import { LiveProjectButton } from '../../components/ui/LiveProjectButton'

type ProjectCardProps = {
  index: number
  project: Project
  total: number
}

export function ProjectCard({ index, project, total }: ProjectCardProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start end', 'end start'],
  })
  const targetScale = 1 - (total - 1 - index) * 0.03
  const scale = useTransform(scrollYProgress, [0.35, 1], [1, targetScale])
  const topStyle = { '--card-offset': `${index * 28}px` } as CSSProperties

  return (
    <div ref={containerRef} className="h-[85vh] min-h-[680px]">
      <motion.article
        className="sticky top-[calc(6rem+var(--card-offset))] overflow-hidden rounded-[40px] border-2 border-[#D7E2EA] bg-[#0C0C0C] p-4 text-[#D7E2EA] sm:rounded-[50px] sm:p-6 md:top-[calc(8rem+var(--card-offset))] md:rounded-[60px] md:p-8"
        style={{ ...topStyle, scale, transformOrigin: 'top center' }}
      >
        <div className="grid grid-cols-[auto_1fr] items-start gap-x-5 gap-y-4 pb-5 sm:gap-x-8 sm:pb-6 lg:grid-cols-[auto_0.6fr_1.2fr_auto] lg:items-center lg:pb-8">
          <p className="row-span-2 text-[clamp(3.5rem,9vw,130px)] font-black leading-[0.78] tracking-tighter lg:row-span-1">
            {String(index + 1).padStart(2, '0')}
          </p>
          <p className="text-xs font-light uppercase tracking-[0.2em] opacity-60 sm:text-sm">
            {project.category}
          </p>
          <h3 className="col-start-2 text-[clamp(1.25rem,3vw,2.6rem)] font-medium uppercase leading-none lg:col-start-auto">
            {project.name}
          </h3>
          <div className="col-span-2 lg:col-span-1">
            <LiveProjectButton href="#contact" />
          </div>
        </div>

        <div className="grid grid-cols-[minmax(0,0.4fr)_minmax(0,0.6fr)] gap-3 sm:gap-4">
          <div className="flex flex-col gap-3 sm:gap-4">
            <img
              src={project.images[0]}
              alt={`${project.name} detail view`}
              className="h-[clamp(130px,16vw,230px)] w-full rounded-[24px] bg-zinc-900 object-cover sm:rounded-[36px] md:rounded-[50px]"
              loading="lazy"
            />
            <img
              src={project.images[1]}
              alt={`${project.name} secondary view`}
              className="h-[clamp(160px,22vw,340px)] w-full rounded-[24px] bg-zinc-900 object-cover sm:rounded-[36px] md:rounded-[50px]"
              loading="lazy"
            />
          </div>
          <img
            src={project.images[2]}
            alt={`${project.name} hero composition`}
            className="h-full min-h-0 w-full rounded-[24px] bg-zinc-900 object-cover sm:rounded-[36px] md:rounded-[50px]"
            loading="lazy"
          />
        </div>
      </motion.article>
    </div>
  )
}
