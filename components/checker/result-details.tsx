import { AlertTriangle, Info, Lightbulb } from 'lucide-react'
import type { IdentifierResult } from '@/lib/identifier-types'
import { cn } from '@/lib/utils'

function rangeLabel(range: [number, number]) {
  const [start, end] = range
  return end - start === 1 ? `Position ${start + 1}` : `Positions ${start + 1}–${end}`
}

export function ResultIssues({ result }: { result: IdentifierResult }) {
  const { errors, suggestions } = result
  if (errors.length === 0 && suggestions.length === 0) return null

  return (
    <div className={cn('grid gap-3', errors.length > 0 && suggestions.length > 0 && 'lg:grid-cols-2')}>
      {errors.length > 0 && (
        <section className="rounded-xl border border-destructive/20 bg-destructive-muted/70 p-4">
          <h4 className="flex items-center gap-2 text-sm font-semibold text-destructive">
            <AlertTriangle className="size-4" aria-hidden="true" />
            {errors.length === 1 ? '1 problem found' : `${errors.length} problems found`}
          </h4>
          <ol className="mt-3 flex flex-col gap-3">
            {errors.map((error, i) => (
              <li key={i} className="flex gap-3 text-sm leading-relaxed">
                <span
                  className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-destructive text-xs font-semibold text-primary-foreground"
                  aria-hidden="true"
                >
                  {i + 1}
                </span>
                <span className="flex min-w-0 flex-col gap-0.5">
                  <span className="text-foreground">{error.message}</span>
                  {error.range && (
                    <span className="font-mono text-xs text-destructive/80">{rangeLabel(error.range)}</span>
                  )}
                </span>
              </li>
            ))}
          </ol>
        </section>
      )}

      {suggestions.length > 0 && (
        <section className="rounded-xl border border-primary/20 bg-accent/60 p-4">
          <h4 className="flex items-center gap-2 text-sm font-semibold text-accent-foreground">
            <Lightbulb className="size-4" aria-hidden="true" />
            Suggested corrections
          </h4>
          <ul className="mt-3 flex flex-col gap-2">
            {suggestions.map((suggestion, i) => (
              <li key={i} className="text-sm leading-relaxed text-foreground">
                {/^[A-Z0-9-]+$/.test(suggestion) ? (
                  <code className="inline-block break-all rounded-lg border border-primary/20 bg-card px-2.5 py-1 font-mono font-semibold tracking-wider text-accent-foreground shadow-xs">
                    {suggestion}
                  </code>
                ) : (
                  suggestion
                )}
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  )
}

export function ResultNotes({ notes }: { notes: string[] }) {
  if (notes.length === 0) return null
  return (
    <div className="flex flex-col gap-1.5">
      <h4 className="sr-only">Validation notes</h4>
      {notes.map((note, i) => (
        <p key={i} className="flex gap-2 text-sm leading-relaxed text-muted-foreground">
          <Info className="mt-0.5 size-4 shrink-0 text-primary/70" aria-hidden="true" />
          {note}
        </p>
      ))}
    </div>
  )
}
