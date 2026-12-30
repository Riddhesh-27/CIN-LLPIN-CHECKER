'use client'

import { Search } from 'lucide-react'
import type { ResultFilter } from '@/lib/identifier-types'
import { cn } from '@/lib/utils'

interface ResultsToolbarProps {
  total: number
  valid: number
  invalid: number
  filter: ResultFilter
  query: string
  onFilterChange: (filter: ResultFilter) => void
  onQueryChange: (query: string) => void
}

export function ResultsToolbar({ total, valid, invalid, filter, query, onFilterChange, onQueryChange }: ResultsToolbarProps) {
  const options: { value: ResultFilter; label: string; count: number; dot?: string }[] = [
    { value: 'all', label: 'All', count: total },
    { value: 'valid', label: 'Valid', count: valid, dot: 'bg-success' },
    { value: 'invalid', label: 'Invalid', count: invalid, dot: 'bg-destructive' },
  ]

  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div
        role="group"
        aria-label="Filter results"
        className="inline-flex self-start rounded-xl border bg-card p-1 shadow-xs"
      >
        {options.map((option) => {
          const active = filter === option.value
          return (
            <button
              key={option.value}
              type="button"
              aria-pressed={active}
              onClick={() => onFilterChange(option.value)}
              className={cn(
                'inline-flex h-9 items-center gap-2 rounded-lg px-3.5 text-sm font-medium transition-all duration-200 focus-visible:outline-2 focus-visible:outline-ring',
                active
                  ? 'bg-navy text-navy-foreground shadow-sm'
                  : 'text-muted-foreground hover:bg-muted hover:text-foreground',
              )}
            >
              {option.dot && <span className={cn('size-2 rounded-full', option.dot)} aria-hidden="true" />}
              {option.label}
              <span
                className={cn(
                  'rounded-md px-1.5 font-mono text-xs tabular-nums',
                  active ? 'bg-navy-foreground/15' : 'bg-muted',
                )}
              >
                {option.count}
              </span>
            </button>
          )
        })}
      </div>

      <div className="relative w-full sm:w-72">
        <label htmlFor="results-search" className="sr-only">
          Search identifiers
        </label>
        <Search
          className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
          aria-hidden="true"
        />
        <input
          id="results-search"
          type="search"
          value={query}
          onChange={(e) => onQueryChange(e.target.value)}
          placeholder="Search identifiers"
          autoComplete="off"
          spellCheck={false}
          className="h-11 w-full rounded-xl border border-input bg-card pl-10 pr-3 font-mono text-sm tracking-wide shadow-xs outline-none transition-all placeholder:font-sans placeholder:tracking-normal placeholder:text-muted-foreground focus-visible:border-primary focus-visible:ring-4 focus-visible:ring-primary/15"
        />
      </div>
    </div>
  )
}
