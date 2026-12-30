'use client'

import { useRef, useState } from 'react'
import { FlaskConical, SearchX } from 'lucide-react'
import { checkIdentifiers, parseIdentifiers } from '@/lib/check-identifiers'
import type { CheckResponse, ResultFilter } from '@/lib/identifier-types'
import { DEMO_BATCH, EXAMPLE_IDENTIFIERS } from '@/lib/sample-results'
import { EmptyState } from './empty-state'
import { IdentifierInput } from './identifier-input'
import { ResultCard } from './result-card'
import { ResultsPagination } from './results-pagination'
import { ResultsSummary } from './results-summary'
import { ResultsToolbar } from './results-toolbar'

const PAGE_SIZE = 20

export function Checker() {
  const [input, setInput] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [response, setResponse] = useState<CheckResponse | null>(null)
  const [runId, setRunId] = useState(0)
  const [filter, setFilter] = useState<ResultFilter>('all')
  const [query, setQuery] = useState('')
  const [page, setPage] = useState(1)
  const resultsHeadingRef = useRef<HTMLHeadingElement>(null)

  const lineCount = parseIdentifiers(input).length

  function handleSubmit() {
    const nextResponse = checkIdentifiers(input)
    if (nextResponse.error) {
      setError(nextResponse.error)
      return
    }
    setError(null)
    setFilter('all')
    setQuery('')
    setPage(1)
    setRunId((id) => id + 1)
    setResponse(nextResponse)
    requestAnimationFrame(() => {
      resultsHeadingRef.current?.focus({ preventScroll: true })
      resultsHeadingRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    })
  }

  function handleChange(value: string) {
    setInput(value)
    if (error) setError(null)
  }

  function handleClear() {
    setInput('')
    setError(null)
    setResponse(null)
  }

  function loadIdentifiers(list: string[]) {
    setInput(list.join('\n'))
    setError(null)
  }

  function changePage(next: number) {
    setPage(next)
    resultsHeadingRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  const results = response?.results ?? []
  const validCount = results.filter((r) => r.isValid).length
  const companyCount = results.filter((r) => r.entityType === 'company').length
  const llpCount = results.filter((r) => r.entityType === 'llp').length
  const normalizedQuery = query.trim().toUpperCase()

  const numbered = results.map((result, index) => ({ result, number: index + 1 }))
  const filtered = numbered.filter(({ result }) => {
    if (filter === 'valid' && !result.isValid) return false
    if (filter === 'invalid' && result.isValid) return false
    return normalizedQuery === '' || result.input.toUpperCase().includes(normalizedQuery)
  })
  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const currentPage = Math.min(page, pageCount)
  const visible = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE)

  return (
    <div className="flex flex-col gap-12 md:gap-16">
      <IdentifierInput
        value={input}
        lineCount={lineCount}
        error={error}
        onChange={handleChange}
        onSubmit={handleSubmit}
        onClear={handleClear}
        onLoadExamples={() => loadIdentifiers(EXAMPLE_IDENTIFIERS)}
        onLoadDemoBatch={() => loadIdentifiers(DEMO_BATCH)}
      />

      <section aria-labelledby="results-heading" className="flex scroll-mt-24 flex-col gap-5">
        <div className="flex flex-col gap-1">
          <h2
            id="results-heading"
            ref={resultsHeadingRef}
            tabIndex={-1}
            className="scroll-mt-24 text-2xl font-semibold tracking-tight text-foreground focus:outline-none"
          >
            Results
          </h2>
          <p className="text-sm text-muted-foreground">
            {response
              ? 'Each identifier is decoded field by field. Problems are highlighted in the identifier itself.'
              : 'Your validation report will appear here.'}
          </p>
        </div>

        {!response ? (
          <EmptyState />
        ) : (
          <div key={runId} className="flex flex-col gap-5">
            {response.unmatched.length > 0 && (
              <div className="animate-fade-up flex items-start gap-3 rounded-2xl border border-primary/20 bg-accent/60 p-4 text-sm leading-relaxed text-accent-foreground">
                <FlaskConical className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
                <p className="min-w-0">
                  <span className="font-semibold">Sample mode.</span> The validation engine is not connected yet,
                  so {response.unmatched.length}{' '}
                  {response.unmatched.length === 1 ? 'identifier was' : 'identifiers were'} skipped:{' '}
                  <span className="break-all font-mono">{response.unmatched.slice(0, 5).join(', ')}</span>
                  {response.unmatched.length > 5 && ` and ${response.unmatched.length - 5} more`}.
                </p>
              </div>
            )}

            {results.length > 0 && (
              <>
                <p className="sr-only" aria-live="polite">
                  Checked {results.length} identifiers: {validCount} valid, {results.length - validCount} invalid.
                </p>
                <ResultsSummary
                  total={results.length}
                  valid={validCount}
                  invalid={results.length - validCount}
                  companies={companyCount}
                  llps={llpCount}
                />
                <ResultsToolbar
                  total={results.length}
                  valid={validCount}
                  invalid={results.length - validCount}
                  filter={filter}
                  query={query}
                  onFilterChange={(next) => {
                    setFilter(next)
                    setPage(1)
                  }}
                  onQueryChange={(next) => {
                    setQuery(next)
                    setPage(1)
                  }}
                />

                {visible.length === 0 ? (
                  <div className="flex flex-col items-center gap-2 rounded-2xl border border-dashed bg-card p-10 text-center">
                    <SearchX className="size-6 text-muted-foreground" aria-hidden="true" />
                    <p className="font-medium text-foreground">No matching identifiers</p>
                    <p className="text-sm text-muted-foreground">Try a different filter or search term.</p>
                  </div>
                ) : (
                  <ul key={`${filter}-${normalizedQuery}-${currentPage}`} className="flex flex-col gap-3">
                    {visible.map(({ result, number }, i) => (
                      <ResultCard key={result.id} result={result} number={number} delay={Math.min(i, 10) * 45} />
                    ))}
                  </ul>
                )}

                <ResultsPagination
                  page={currentPage}
                  pageCount={pageCount}
                  pageSize={PAGE_SIZE}
                  total={filtered.length}
                  onPageChange={changePage}
                />
              </>
            )}
          </div>
        )}
      </section>
    </div>
  )
}
