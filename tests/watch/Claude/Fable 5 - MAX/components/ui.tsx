"use client";

/** Small shared UI atoms — restrained, editorial, champagne accents. */

export function Eyebrow({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <p className={`text-[10px] font-medium uppercase tracking-[0.38em] text-[#C8A66A] ${className}`}>
      {children}
    </p>
  );
}

const buttonBase =
  "inline-flex items-center justify-center px-7 py-3 text-[11px] font-medium uppercase tracking-[0.28em] " +
  "transition-colors duration-300 focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-4 " +
  "focus-visible:outline-[#C8A66A] cursor-pointer";

export function PrimaryButton({
  children,
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      {...props}
      className={`${buttonBase} border border-[#C8A66A] bg-[rgba(200,166,106,0.08)] text-[#F4F0E8] hover:bg-[#C8A66A] hover:text-[#080706]`}
    >
      {children}
    </button>
  );
}

export function GhostButton({
  children,
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      {...props}
      className={`${buttonBase} border border-[rgba(200,166,106,0.22)] text-[rgba(244,240,232,0.62)] hover:border-[#C8A66A] hover:text-[#F4F0E8]`}
    >
      {children}
    </button>
  );
}

export function GhostLink({
  children,
  ...props
}: React.AnchorHTMLAttributes<HTMLAnchorElement>) {
  return (
    <a
      {...props}
      className={`${buttonBase} border border-[rgba(200,166,106,0.22)] text-[rgba(244,240,232,0.62)] hover:border-[#C8A66A] hover:text-[#F4F0E8]`}
    >
      {children}
    </a>
  );
}
