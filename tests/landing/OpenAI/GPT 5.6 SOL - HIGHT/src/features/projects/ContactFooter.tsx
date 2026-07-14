type ContactFooterProps = {
  email: string
}

export function ContactFooter({ email }: ContactFooterProps) {
  return (
    <footer
      id="contact"
      className="mx-auto mt-20 flex max-w-[1400px] flex-col items-start justify-between gap-10 border-t border-[#D7E2EA]/25 pt-8 text-[#D7E2EA] sm:flex-row sm:items-end"
    >
      <div>
        <p className="text-xs font-medium uppercase tracking-[0.2em] opacity-60">
          Available for select commissions
        </p>
        <a
          href={`mailto:${email}`}
          className="mt-3 inline-block text-[clamp(1.6rem,4vw,4rem)] font-medium leading-none tracking-tight transition-opacity duration-200 hover:opacity-70"
        >
          {email}
        </a>
      </div>
      <p className="text-xs font-light uppercase tracking-[0.2em] opacity-60">
        Jack Studio — 2026
      </p>
    </footer>
  )
}
