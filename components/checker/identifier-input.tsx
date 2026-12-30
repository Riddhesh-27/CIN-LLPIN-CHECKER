'use client'

import { AlertCircle, ArrowRight, Eraser, Layers, ScanText, ShieldCheck, Sparkles } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { MAX_IDENTIFIERS } from '@/lib/check-identifiers'
import { cn } from '@/lib/utils'

interface IdentifierInputProps {
  value: string
  lineCount: number
  error: string | null
  onChange: (value: string) => void
  onSubmit: () => void
  onClear: () => void
  onLoadExamples: () => void
  onLoadDemoBatch: () => void
}

const pillButton =
  'inline-flex h-9 items-center gap-1.5 rounded-full border bg-card px-3.5 text-sm font-medium text-foreground shadow-xs transition-all hover:-translate-y-px hover:border-primary/40 hover:bg-accent hover:text-accent-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring'

export function IdentifierInput({
  value,
  lineCount,
  error,
  onChange,
  onSubmit,
  onClear,
  onLoadExamples,
  onLoadDemoBatch,
}: IdentifierInputProps) {
  const overLimit = lineCount > MAX_IDENTIFIERS

  return (
    <form
      className="animate-fade-up rounded-3xl bg-linear-to-br from-primary/50 via-border to-indigo/50 p-px shadow-2xl shadow-navy/15"
      style={{ animationDelay: '260ms' }}
      onSubmit={(e) => {
        e.preventDefault()
        onSubmit()
      }}
    >
      <div className="flex flex-col gap-5 rounded-[calc(1.5rem-1px)] bg-card p-4 sm:p-6 md:p-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-accent text-accent-foreground ring-1 ring-primary/15">
              <ScanText className="size-5" aria-hidden="true" />
            </span>
            <div className="flex flex-col gap-0.5">
              <label htmlFor="identifiers" className="text-lg font-semibold tracking-tight text-foreground">
                Identifiers to check
              </label>
              <p className="text-sm text-muted-foreground">Paste one CIN or LLPIN per line</p>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={onLoadExamples} className={pillButton}>
              <Sparkles className="size-4 text-primary" aria-hidden="true" />
              Load examples
            </button>
            <button type="button" onClick={onLoadDemoBatch} className={pillButton}>
              <Layers className="size-4 text-indigo" aria-hidden="true" />
              Load demo batch
            </button>
          </div>
        </div>

        <textarea
          id="identifiers"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={(e) => {
            if (e.nativeEvent.isComposing || e.keyCode === 229) return
            if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
              e.preventDefault()
              onSubmit()
            }
          }}
          rows={8}
          spellCheck={false}
          autoCapitalize="characters"
          autoComplete="off"
          placeholder={'L17110MH1973PLC019786\nAAA-1234'}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? 'identifiers-error' : 'identifiers-hint'}
          className="min-h-56 w-full resize-y rounded-2xl border border-input bg-muted/50 px-4 py-3.5 font-mono text-sm leading-7 tracking-wider text-foreground shadow-inner shadow-navy/5 outline-none transition-all duration-200 placeholder:text-muted-foreground/60 hover:border-primary/30 focus-visible:border-primary focus-visible:bg-card focus-visible:ring-4 focus-visible:ring-primary/15 aria-invalid:border-destructive aria-invalid:ring-destructive/15"
        />

        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          {error ? (
            <p id="identifiers-error" role="alert" className="flex items-start gap-2 text-sm text-destructive">
              <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
              {error}
            </p>
          ) : (
            <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
              <p
                id="identifiers-hint"
                aria-live="polite"
                className={cn(
                  'inline-flex items-center gap-2 rounded-full px-3 py-1 text-sm font-medium transition-colors',
                  lineCount === 0
                    ? 'bg-muted text-muted-foreground'
                    : overLimit
                      ? 'bg-destructive-muted text-destructive'
                      : 'bg-accent text-accent-foreground',
                )}
              >
                <span
                  className={cn('size-1.5 rounded-full', lineCount === 0 ? 'bg-muted-foreground/50' : overLimit ? 'bg-destructive' : 'bg-primary')}
                  aria-hidden="true"
                />
                <span className="font-mono tabular-nums">{lineCount.toLocaleString('en-IN')}</span>
                {lineCount === 1 ? 'identifier' : 'identifiers'}
                <span className="font-normal opacity-70">/ {MAX_IDENTIFIERS.toLocaleString('en-IN')} max</span>
              </p>
              <p className="hidden text-xs text-muted-foreground md:block">
                <kbd className="rounded-md border bg-muted px-1.5 py-0.5 font-mono text-[11px] text-foreground">Ctrl</kbd>{' '}
                +{' '}
                <kbd className="rounded-md border bg-muted px-1.5 py-0.5 font-mono text-[11px] text-foreground">Enter</kbd>{' '}
                to check
              </p>
            </div>
          )}

          <div className="flex flex-col-reverse gap-2 sm:flex-row">
            <Button
              type="button"
              variant="outline"
              size="lg"
              onClick={onClear}
              disabled={!value}
              className="h-11 rounded-xl px-5 transition-all hover:border-destructive/30 hover:bg-destructive-muted hover:text-destructive"
            >
              <Eraser aria-hidden="true" />
              Clear
            </Button>
            <Button
              type="submit"
              size="lg"
              className="group h-11 rounded-xl bg-linear-to-r from-primary to-indigo px-6 text-primary-foreground shadow-lg shadow-primary/30 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-xl hover:shadow-primary/40 hover:brightness-110 active:translate-y-0"
            >
              <ShieldCheck aria-hidden="true" />
              Check identifiers
              <ArrowRight className="transition-transform duration-200 group-hover:translate-x-0.5" aria-hidden="true" />
            </Button>
          </div>
        </div>
      </div>
    </form>
  )
}
