import { CircleCheck, CircleX } from 'lucide-react'
import { cn } from '@/lib/utils'

export function StatusBadge({ isValid, className }: { isValid: boolean; className?: string }) {
  const Icon = isValid ? CircleCheck : CircleX
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset',
        isValid
          ? 'bg-success-muted text-success ring-success/25'
          : 'bg-destructive-muted text-destructive ring-destructive/25',
        className,
      )}
    >
      <Icon className="size-3.5" aria-hidden="true" />
      {isValid ? 'Valid' : 'Invalid'}
    </span>
  )
}
