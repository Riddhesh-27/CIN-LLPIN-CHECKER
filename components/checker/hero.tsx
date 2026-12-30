import { CircleCheck, Sparkles } from 'lucide-react'

const HIGHLIGHTS = ['Up to 1,000 per batch', 'Errors pinpointed by character', 'State, year and type decoded']

export function Hero() {
  return (
    <section
      aria-labelledby="hero-heading"
      className="relative mx-auto flex w-full max-w-6xl flex-col items-center gap-5 px-4 pb-32 pt-28 text-center md:px-6 md:pb-40 md:pt-32"
    >
      <p className="animate-fade-up inline-flex items-center gap-2 rounded-full border border-navy-foreground/15 bg-navy-foreground/5 px-3.5 py-1.5 text-xs font-medium text-navy-foreground/80 backdrop-blur-sm">
        <Sparkles className="size-3.5 text-hero-accent" aria-hidden="true" />
        For Indian company and LLP identifiers
      </p>
      <h1
        id="hero-heading"
        className="animate-fade-up max-w-3xl text-balance text-4xl font-semibold tracking-tight text-navy-foreground sm:text-5xl lg:text-6xl"
        style={{ animationDelay: '70ms' }}
      >
        Validate and decode <span className="text-gradient">CIN &amp; LLPIN</span> instantly
      </h1>
      <p
        className="animate-fade-up max-w-2xl text-pretty text-base leading-relaxed text-navy-foreground/70 md:text-lg"
        style={{ animationDelay: '140ms' }}
      >
        Paste Corporate and LLP Identification Numbers in bulk. Catch structural errors and extract listing
        status, state, year of incorporation and company type in one pass.
      </p>
      <ul
        className="animate-fade-up flex flex-wrap justify-center gap-x-6 gap-y-2 text-sm text-navy-foreground/70"
        style={{ animationDelay: '210ms' }}
      >
        {HIGHLIGHTS.map((item) => (
          <li key={item} className="flex items-center gap-1.5">
            <CircleCheck className="size-4 text-hero-accent" aria-hidden="true" />
            {item}
          </li>
        ))}
      </ul>
    </section>
  )
}
