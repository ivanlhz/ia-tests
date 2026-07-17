import { motion } from 'framer-motion'
import { ArrowUpRight } from 'lucide-react'

type ContactButtonProps = {
  email: string
}

export function ContactButton({ email }: ContactButtonProps) {
  return (
    <motion.a
      href={`mailto:${email}`}
      className="group inline-flex items-center gap-2 rounded-full px-8 py-3 text-xs font-medium uppercase tracking-[0.18em] text-white outline outline-2 outline-offset-[-3px] outline-white transition-opacity duration-200 hover:opacity-90 active:scale-[0.98] sm:px-10 sm:py-3.5 sm:text-sm md:px-12 md:py-4 md:text-base"
      style={{
        background:
          'linear-gradient(123deg, #18011F 7%, #B600A8 37%, #7621B0 72%, #BE4C00 100%)',
        boxShadow:
          '0 4px 4px rgba(181, 1, 167, 0.25), inset 4px 4px 12px #7721B1',
      }}
      whileHover={{ y: -2 }}
      transition={{ type: 'spring', stiffness: 180, damping: 18 }}
    >
      Contact me
      <ArrowUpRight
        aria-hidden="true"
        className="size-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
        strokeWidth={1.5}
      />
    </motion.a>
  )
}
