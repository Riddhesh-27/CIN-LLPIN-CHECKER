import { CircleCheck, CircleX, ShieldCheck } from 'lucide-react'
import { cn } from '@/lib/utils'

interface FormatPart {
  value: string
  label: string
  hint: string
  chip: string
  dot: string
}

const CIN_PARTS: FormatPart[] = [
  { value: 'L', label: 'Listing', hint: 'L = listed, U = unlisted', chip: 'bg-seg-1/10 text-seg-1 border-seg-1/25', dot: 'bg-seg-1' },
  { value: '17110', label: 'Industry', hint: '5-digit NIC code', chip: 'bg-seg-2/10 text-seg-2 border-seg-2/25', dot: 'bg-seg-2' },
  { value: 'MH', label: 'State', hint: 'Registrar state code', chip: 'bg-seg-3/10 text-seg-3 border-seg-3/25', dot: 'bg-seg-3' },
  { value: '1973', label: 'Year', hint: 'Year of incorporation', chip: 'bg-seg-4/10 text-seg-4 border-seg-4/25', dot: 'bg-seg-4' },
  { value: 'PLC', label: 'Type', hint: 'PLC, PTC, OPC, GOI…', chip: 'bg-seg-5/10 text-seg-5 border-seg-5/30', dot: 'bg-seg-5' },
  { value: '019786', label: 'Reg. no.', hint: '6-digit registration number', chip: 'bg-seg-6/10 text-seg-6 border-seg-6/25', dot: 'bg-seg-6' },
]

const LLPIN_PARTS: FormatPart[] = [
  { value: 'AAA', label: 'Letters', hint: '3-letter prefix', chip: 'bg-seg-2/10 text-seg-2 border-seg-2/25', dot: 'bg-seg-2' },
  { value: '-', label: 'Separator', hint: 'Hyphen', chip: 'bg-muted text-muted-foreground border-border', dot: 'bg-muted-foreground/50' },
  { value: '1234', label: 'Digits', hint: '4-digit number', chip: 'bg-seg-1/10 text-seg-1 border-seg-1/25', dot: 'bg-seg-1' },
]

function FormatBreakdown({ title, length, parts }: { title: string; length: string; parts: FormatPart[] }) {
  return (
    <div className="flex flex-col gap-4 rounded-2xl border bg-card p-4 shadow-xs sm:p-5">
      <div className="flex items-baseline justify-between gap-3">
        <h4 className="font-semibold text-foreground">{title}</h4>
        <span className="font-mono text-xs text-muted-foreground">{length}</span>
      </div>
      <p className="flex flex-wrap gap-1.5 font-mono" aria-label={`Example ${title}: ${parts.map((p) => p.value).join('')}`}>
        {parts.map((part, i) => (
          <span
            key={i}
            aria-hidden="true"
            className={cn('rounded-lg border px-2.5 py-1.5 text-sm font-semibold tracking-wider sm:text-base', part.chip)}
          >
            {part.value}
          </span>
        ))}
      </p>
      <dl className="grid gap-x-5 gap-y-2.5 sm:grid-cols-2">
        {parts.map((part, i) => (
          <div key={i} className="flex items-start gap-2.5">
            <span className={cn('mt-1.5 size-2 shrink-0 rounded-full', part.dot)} aria-hidden="true" />
            <div className="flex min-w-0 flex-col">
              <dt className="text-sm font-medium text-foreground">
                {part.label} <span className="font-mono text-muted-foreground">{part.value}</span>
              </dt>
              <dd className="text-sm leading-snug text-muted-foreground">{part.hint}</dd>
            </div>
          </div>
        ))}
      </dl>
    </div>
  )
}

function VerificationIllustration() {
  return (
    <div className="relative flex size-44 items-center justify-center" aria-hidden="true">
      <span className="absolute inset-0 rounded-full border border-dashed border-primary/30 motion-safe:animate-[spin_40s_linear_infinite]" />
      <span className="absolute inset-5 rounded-full border border-primary/15 bg-accent/70" />
      <span className="absolute inset-10 rounded-full bg-primary/15 blur-xl" />
      <span className="relative flex size-16 items-center justify-center rounded-2xl bg-linear-to-br from-primary to-indigo text-primary-foreground shadow-xl shadow-primary/35 ring-4 ring-card">
        <ShieldCheck className="size-8" />
      </span>
      <span className="absolute -right-4 top-7 inline-flex items-center gap-1 rounded-full border bg-card px-2.5 py-1 text-xs font-semibold text-success shadow-md">
        <CircleCheck className="size-3.5" />
        Valid
      </span>
      <span className="absolute -left-5 bottom-10 inline-flex items-center gap-1 rounded-full border bg-card px-2.5 py-1 text-xs font-semibold text-destructive shadow-md">
        <CircleX className="size-3.5" />2 issues
      </span>
      <span className="absolute -bottom-1 right-2 rounded-full border bg-card px-2.5 py-1 font-mono text-xs font-medium text-muted-foreground shadow-md">
        MH · 1973
      </span>
    </div>
  )
}

export function EmptyState() {
  return (
    <div className="animate-fade-up relative overflow-hidden rounded-3xl border bg-card/60 shadow-sm">
      <div aria-hidden="true" className="bg-grid-light pointer-events-none absolute inset-0" />
      <div className="relative flex flex-col gap-8 p-5 sm:p-8 lg:flex-row lg:items-center lg:gap-12 lg:p-10">
        <div className="flex flex-col items-center gap-6 text-center lg:w-80 lg:shrink-0 lg:items-start lg:text-left">
          <VerificationIllustration />
          <div className="flex flex-col gap-2">
            <h3 className="text-xl font-semibold tracking-tight text-foreground">Ready when you are</h3>
            <p className="text-pretty leading-relaxed text-muted-foreground">
              Paste identifiers above and select Check identifiers. Each result is decoded field by field, with
              errors pinpointed to the exact characters.
            </p>
          </div>
        </div>
        <div className="flex min-w-0 flex-1 flex-col gap-4">
          <FormatBreakdown title="CIN" length="21 characters" parts={CIN_PARTS} />
          <FormatBreakdown title="LLPIN" length="8 characters" parts={LLPIN_PARTS} />
        </div>
      </div>
    </div>
  )
}
