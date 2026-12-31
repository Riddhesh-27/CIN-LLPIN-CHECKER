import { checkInput } from '@/engine/src/lib/check'
import { MAX_LINES, parseInput } from '@/engine/src/lib/parseInput'
import type { CheckResult, Issue } from '@/engine/src/lib/types'
import type { CheckResponse, IdentifierResult } from './identifier-types'

export const MAX_IDENTIFIERS = MAX_LINES

const INVISIBLE_RE = /[\u200B-\u200D\u2060\uFEFF]/

export function parseIdentifiers(raw: string): string[] {
  return parseInput(raw).map((line) => line.value)
}

function mapValueRangeToInput(
  input: string,
  value: string,
  start: number,
  end: number,
): [number, number] | undefined {
  if (start < 0 || end <= start || end > value.length) return undefined

  const visibleIndices: number[] = []
  let visible = ''
  for (let i = 0; i < input.length; i++) {
    if (!INVISIBLE_RE.test(input[i])) {
      visibleIndices.push(i)
      visible += input[i]
    }
  }

  const trimmedStart = visible.length - visible.trimStart().length
  const inputStart = visibleIndices[trimmedStart + start]
  const lastIndex = visibleIndices[trimmedStart + end - 1]
  if (inputStart === undefined || lastIndex === undefined) return undefined
  return [inputStart, lastIndex + 1]
}

const UNALIGNED_CODES = new Set(['label', 'multiple', 'too-long', 'unrecognised'])
const LLPIN_UNALIGNED_CODES = new Set(['dash', 'space', 'symbols', 'hyphen-missing', 'hyphen-extra'])

const CIN_SEGMENT_RANGES: Record<string, [number, number]> = {
  listing: [0, 1],
  industry: [1, 6],
  state: [6, 8],
  year: [8, 12],
  type: [12, 15],
  serial: [15, 21],
}

function getRangeForIssue(result: CheckResult, issue: Issue): [number, number] | undefined {
  if (result.errors.some((e) => UNALIGNED_CODES.has(e.code))) return undefined

  let range: [number, number] | undefined
  if (result.kind === 'CIN') {
    if (/[^A-Z0-9]/.test(result.value)) return undefined
    if (issue.code === 'listing') {
      range = [0, 1]
    } else if (result.value.length === 21) {
      range = CIN_SEGMENT_RANGES[issue.code]
    }
  } else if (result.kind === 'LLPIN') {
    if (result.errors.some((e) => LLPIN_UNALIGNED_CODES.has(e.code))) return undefined
    const dashIndex = result.value.indexOf('-')
    if (dashIndex === -1) return undefined
    if (issue.code === 'letters' && dashIndex > 0) {
      range = [0, dashIndex]
    } else if (issue.code === 'digits' && dashIndex + 1 < result.value.length) {
      range = [dashIndex + 1, result.value.length]
    }
  }

  return range ? mapValueRangeToInput(result.input, result.value, range[0], range[1]) : undefined
}

function toIdentifierResult(result: CheckResult): IdentifierResult {
  const notes = result.notes.map((note) => note.message)
  if (result.duplicateOfLine !== undefined) {
    notes.push(`Duplicate of line ${result.duplicateOfLine}.`)
  }

  return {
    id: `${result.line}-${result.value}`,
    input: result.input,
    isValid: result.valid,
    entityType: result.kind === 'CIN' ? 'company' : result.kind === 'LLPIN' ? 'llp' : null,
    listingStatus: result.kind === 'CIN' && result.details ? result.details.listingStatus : null,
    industryCode: result.kind === 'CIN' && result.valid ? result.value.slice(1, 6) : null,
    state: result.kind === 'CIN' && result.details ? result.details.state : null,
    incorporationYear: result.kind === 'CIN' && result.details ? Number(result.details.incorporationYear) : null,
    companyType: result.details ? result.details.companyType : null,
    registrationNumber: result.kind === 'CIN' && result.valid ? result.value.slice(15, 21) : null,
    errors: result.errors.map((issue) => ({
      message: issue.message,
      range: getRangeForIssue(result, issue),
    })),
    suggestions: result.suggestion ? [result.suggestion] : [],
    notes,
  }
}

export function checkIdentifiers(raw: string): CheckResponse {
  const report = checkInput(raw)
  if (report.error) {
    return { results: [], unmatched: [], error: report.error }
  }
  return { results: report.results.map(toIdentifierResult), unmatched: [] }
}
