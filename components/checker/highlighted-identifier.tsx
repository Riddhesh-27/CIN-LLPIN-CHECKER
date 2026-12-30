import type { ValidationIssue } from '@/lib/identifier-types'
import { cn } from '@/lib/utils'

interface Segment {
  text: string
  flagged: boolean
}

function toSegments(input: string, issues: ValidationIssue[]): Segment[] {
  const flagged = new Array<boolean>(input.length).fill(false)
  for (const issue of issues) {
    if (!issue.range) continue
    const [start, end] = issue.range
    for (let i = Math.max(0, start); i < Math.min(end, input.length); i++) flagged[i] = true
  }

  const segments: Segment[] = []
  for (let i = 0; i < input.length; i++) {
    const last = segments[segments.length - 1]
    if (last && last.flagged === flagged[i]) last.text += input[i]
    else segments.push({ text: input[i], flagged: flagged[i] })
  }
  return segments
}

export function HighlightedIdentifier({
  input,
  issues,
  className,
}: {
  input: string
  issues: ValidationIssue[]
  className?: string
}) {
  const segments = toSegments(input, issues)
  return (
    <span className={cn('break-all font-mono font-semibold tracking-wider', className)}>
      {segments.map((segment, i) =>
        segment.flagged ? (
          <mark
            key={i}
            className="rounded bg-destructive-muted px-0.5 text-destructive underline decoration-destructive/60 decoration-wavy decoration-1 underline-offset-4"
          >
            {segment.text}
          </mark>
        ) : (
          <span key={i}>{segment.text}</span>
        ),
      )}
    </span>
  )
}
