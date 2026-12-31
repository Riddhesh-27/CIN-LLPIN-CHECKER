import { Building2, CircleCheck, CircleX, HelpCircle, Users } from 'lucide-react'
import type { IdentifierResult } from '@/lib/identifier-types'
import { RESULT_FIELDS } from '@/lib/format-result'
import { cn } from '@/lib/utils'
import { HighlightedIdentifier } from './highlighted-identifier'
import { ResultIssues, ResultNotes } from './result-details'
import { StatusBadge } from './status-badge'

function EntityChip({ entityType }: { entityType: IdentifierResult['entityType'] }) {
  const config =
    entityType === 'company'
      ? { label: 'Company', icon: Building2, cls: 'bg-indigo/10 text-indigo' }
      : entityType === 'llp'
        ? { label: 'LLP', icon: Users, cls: 'bg-seg-3/10 text-seg-3' }
        : { label: 'Unrecognised', icon: HelpCircle, cls: 'bg-muted text-muted-foreground' }
  return (
    <span className={cn('inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-xs font-medium', config.cls)}>
      <config.icon className="size-3.5" aria-hidden="true" />
      {config.label}
    </span>
  )
}

export function ResultCard({
  result,
  number,
  delay,
}: {
  result: IdentifierResult
  number: number
  delay: number
}) {
  const StatusIcon = result.isValid ? CircleCheck : CircleX
  const decodedFields = RESULT_FIELDS.filter((field) => field.key !== 'entity')

  return (
    <li
      className={cn(
        'animate-fade-up overflow-hidden rounded-2xl border bg-card shadow-sm transition-all duration-200 hover:shadow-md',
        result.isValid ? 'hover:border-success/30' : 'border-destructive/20 hover:border-destructive/35',
      )}
      style={{ animationDelay: `${delay}ms` }}
    >
      <div className="flex flex-col gap-4 p-4 sm:p-5">
        <div className="flex items-start gap-3 sm:items-center sm:gap-4">
          <span
            className={cn(
              'flex size-10 shrink-0 items-center justify-center rounded-xl',
              result.isValid ? 'bg-success-muted text-success' : 'bg-destructive-muted text-destructive',
            )}
          >
            <StatusIcon className="size-5" aria-hidden="true" />
          </span>
          <div className="flex min-w-0 flex-1 flex-col gap-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono text-xs text-muted-foreground tabular-nums">#{number}</span>
              <EntityChip entityType={result.entityType} />
            </div>
            <h3 className="text-base text-foreground sm:text-lg">
              <span className="sr-only">Identifier </span>
              <HighlightedIdentifier input={result.input} issues={result.errors} />
            </h3>
          </div>
          <StatusBadge isValid={result.isValid} className="shrink-0" />
        </div>

        <dl className="grid grid-cols-2 gap-x-6 gap-y-4 rounded-xl bg-muted/60 p-4 text-sm md:grid-cols-3">
          {decodedFields.map((field) => {
            const display = field.format(result)
            const isCode = field.key === 'industry' || field.key === 'registration'
            return (
              <div key={field.key} className="flex min-w-0 flex-col gap-1">
                <dt className="text-xs font-medium uppercase tracking-wider text-muted-foreground">{field.label}</dt>
                <dd
                  className={cn(
                    'leading-snug',
                    display.placeholder
                      ? 'italic text-muted-foreground/80'
                      : cn('font-medium text-foreground', isCode && 'font-mono tabular-nums'),
                  )}
                >
                  {display.text}
                </dd>
              </div>
            )
          })}
        </dl>

        <ResultIssues result={result} />
        <ResultNotes notes={result.notes} />
      </div>
    </li>
  )
}
