export type EntityType = 'company' | 'llp'

export type ResultFilter = 'all' | 'valid' | 'invalid'

export interface ValidationIssue {
  message: string
  /** Character range in the submitted identifier, 0-based, end exclusive. */
  range?: [number, number]
}

/**
 * The shape the UI expects from the validation engine.
 * Map your engine's output to this interface in lib/check-identifiers.ts.
 */
export interface IdentifierResult {
  id: string
  input: string
  isValid: boolean
  entityType: EntityType | null
  listingStatus: string | null
  industryCode: string | null
  state: string | null
  incorporationYear: number | null
  companyType: string | null
  registrationNumber: string | null
  errors: ValidationIssue[]
  suggestions: string[]
  notes: string[]
}

export interface CheckResponse {
  results: IdentifierResult[]
  /** Demo mode only: identifiers with no sample result available. */
  unmatched: string[]
  /** Whole-input error returned by the validation engine. */
  error?: string
}
