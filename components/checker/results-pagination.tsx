'use client'

import { ChevronLeft, ChevronRight } from 'lucide-react'
import { Button } from '@/components/ui/button'

interface ResultsPaginationProps {
  page: number
  pageCount: number
  pageSize: number
  total: number
  onPageChange: (page: number) => void
}

export function ResultsPagination({ page, pageCount, pageSize, total, onPageChange }: ResultsPaginationProps) {
  if (pageCount <= 1) return null
  const start = (page - 1) * pageSize + 1
  const end = Math.min(page * pageSize, total)

  return (
    <nav
      aria-label="Results pages"
      className="flex flex-col items-center gap-3 rounded-2xl border bg-card p-3 shadow-xs sm:flex-row sm:justify-between sm:pl-5"
    >
      <p className="text-sm text-muted-foreground">
        Showing <span className="font-medium text-foreground tabular-nums">{start}</span>–
        <span className="font-medium text-foreground tabular-nums">{end}</span> of{' '}
        <span className="font-medium text-foreground tabular-nums">{total.toLocaleString('en-IN')}</span>
      </p>
      <div className="flex items-center gap-2">
        <Button
          variant="outline"
          className="h-10 rounded-xl"
          onClick={() => onPageChange(page - 1)}
          disabled={page === 1}
        >
          <ChevronLeft aria-hidden="true" />
          Previous
        </Button>
        <span className="min-w-16 text-center font-mono text-sm tabular-nums text-muted-foreground">
          {page} / {pageCount}
        </span>
        <Button
          variant="outline"
          className="h-10 rounded-xl"
          onClick={() => onPageChange(page + 1)}
          disabled={page === pageCount}
        >
          Next
          <ChevronRight aria-hidden="true" />
        </Button>
      </div>
    </nav>
  )
}
