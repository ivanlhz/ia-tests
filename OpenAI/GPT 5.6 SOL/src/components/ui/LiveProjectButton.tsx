import { ArrowUpRight } from 'lucide-react'

type LiveProjectButtonProps = {
  href: string
}

export function LiveProjectButton({ href }: LiveProjectButtonProps) {
  return (
    <a
      href={href}
      className="group inline-flex shrink-0 items-center gap-2 rounded-full border-2 border-[#D7E2EA] px-6 py-3 text-xs font-medium uppercase tracking-[0.16em] text-[#D7E2EA] transition-colors duration-200 hover:bg-[#D7E2EA]/10 active:scale-[0.98] sm:px-8 sm:text-sm lg:px-10 lg:py-3.5 lg:text-base"
    >
      Live project
      <ArrowUpRight
        aria-hidden="true"
        className="size-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
        strokeWidth={1.5}
      />
    </a>
  )
}
