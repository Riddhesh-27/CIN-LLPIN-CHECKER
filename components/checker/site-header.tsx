import { ShieldCheck } from 'lucide-react'

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-30 border-b border-navy-foreground/10 bg-navy/70 backdrop-blur-xl backdrop-saturate-150">
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between gap-4 px-4 md:px-6">
        <a
          href="/"
          className="flex items-center gap-3 rounded-lg focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-hero-accent"
        >
          <span className="relative flex size-9 items-center justify-center rounded-xl bg-linear-to-br from-primary to-indigo shadow-lg shadow-primary/40 ring-1 ring-navy-foreground/20">
            <ShieldCheck className="size-5 text-primary-foreground" aria-hidden="true" />
          </span>
          <span className="flex flex-col gap-0.5 leading-none">
            <span className="text-base font-semibold tracking-tight text-navy-foreground">CINsight</span>
            <span className="text-xs text-navy-foreground/60">CIN &amp; LLPIN validator</span>
          </span>
        </a>
        <span className="hidden items-center gap-2 rounded-full border border-navy-foreground/15 bg-navy-foreground/5 px-3 py-1.5 text-xs font-medium text-navy-foreground/80 sm:inline-flex">
          <span className="relative flex size-2" aria-hidden="true">
            <span className="absolute inset-0 rounded-full bg-success opacity-60 motion-safe:animate-ping" />
            <span className="relative size-2 rounded-full bg-success" />
          </span>
          MCA format rules
        </span>
      </div>
    </header>
  )
}
