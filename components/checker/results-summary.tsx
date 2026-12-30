import { Building2, CircleCheck, CircleX, ListChecks, Users, type LucideIcon } from 'lucide-react'
import { cn } from '@/lib/utils'

interface ResultsSummaryProps {
  total: number
  valid: number
  invalid: number
  companies: number
  llps: number
}

interface StatCard {
  label: string
  value: number
  icon: LucideIcon
  tile: string
  bar?: string
  className?: string
}

export function ResultsSummary({ total, valid, invalid, companies, llps }: ResultsSummaryProps) {
  const pct = (n: number) => (total === 0 ? 0 : Math.round((n / total) * 100))

  const cards: StatCard[] = [
    { label: 'Total checked', value: total, icon: ListChecks, tile: 'bg-accent text-accent-foreground', className: 'col-span-2 md:col-span-1' },
    { label: 'Valid', value: valid, icon: CircleCheck, tile: 'bg-success-muted text-success', bar: 'bg-success' },
    { label: 'Invalid', value: invalid, icon: CircleX, tile: 'bg-destructive-muted text-destructive', bar: 'bg-destructive' },
    { label: 'Companies', value: companies, icon: Building2, tile: 'bg-indigo/10 text-indigo' },
    { label: 'LLPs', value: llps, icon: Users, tile: 'bg-seg-3/10 text-seg-3' },
  ]

  return (
    <dl className="grid grid-cols-2 gap-3 md:grid-cols-5">
      {cards.map((card, i) => (
        <div
          key={card.label}
          className={cn(
            'animate-fade-up flex flex-col gap-3 rounded-2xl border bg-card p-4 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/25 hover:shadow-md',
            card.className,
          )}
          style={{ animationDelay: `${i * 60}ms` }}
        >
          <div className="flex items-center justify-between gap-2">
            <dt className="text-sm font-medium text-muted-foreground">{card.label}</dt>
            <span className={cn('flex size-8 items-center justify-center rounded-lg', card.tile)}>
              <card.icon className="size-4" aria-hidden="true" />
            </span>
          </div>
          <dd className="flex flex-col gap-2">
            <span className="flex items-baseline gap-2">
              <span className="text-3xl font-semibold tracking-tight tabular-nums text-foreground">
                {card.value.toLocaleString('en-IN')}
              </span>
              {card.bar && <span className="text-sm text-muted-foreground tabular-nums">{pct(card.value)}%</span>}
            </span>
            {card.bar && (
              <span className="h-1.5 w-full overflow-hidden rounded-full bg-muted" aria-hidden="true">
                <span
                  className={cn('block h-full rounded-full transition-[width] duration-700 ease-out', card.bar)}
                  style={{ width: `${pct(card.value)}%` }}
                />
              </span>
            )}
          </dd>
        </div>
      ))}
    </dl>
  )
}
