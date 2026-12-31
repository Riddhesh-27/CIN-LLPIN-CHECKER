import type { IdentifierResult } from './identifier-types'

export interface DisplayValue {
  text: string
  /** True when the value is a placeholder rather than extracted data. */
  placeholder: boolean
}

const value = (text: string): DisplayValue => ({ text, placeholder: false })
const placeholder = (text: string): DisplayValue => ({ text, placeholder: true })

export function formatEntity(r: IdentifierResult): DisplayValue {
  if (r.entityType === 'company') return value('Company')
  if (r.entityType === 'llp') return value('LLP')
  return placeholder('Unrecognised')
}

export function formatListing(r: IdentifierResult): DisplayValue {
  if (r.entityType === 'llp') return placeholder('Not applicable')
  return r.listingStatus ? value(r.listingStatus) : placeholder('Undetermined')
}

export function formatIndustryCode(r: IdentifierResult): DisplayValue {
  if (r.entityType === 'llp') return placeholder('Not applicable')
  return r.industryCode ? value(r.industryCode) : placeholder('Undetermined')
}

export function formatState(r: IdentifierResult): DisplayValue {
  if (r.entityType === 'llp') return placeholder('Not in LLPIN')
  return r.state ? value(r.state) : placeholder('Undetermined')
}

export function formatYear(r: IdentifierResult): DisplayValue {
  if (r.entityType === 'llp') return placeholder('Not in LLPIN')
  return r.incorporationYear ? value(String(r.incorporationYear)) : placeholder('Undetermined')
}

export function formatCompanyType(r: IdentifierResult): DisplayValue {
  return r.companyType ? value(r.companyType) : placeholder('Undetermined')
}

export function formatRegistrationNumber(r: IdentifierResult): DisplayValue {
  if (r.entityType === 'llp') return placeholder('Not applicable')
  return r.registrationNumber ? value(r.registrationNumber) : placeholder('Undetermined')
}

export const RESULT_FIELDS = [
  { key: 'entity', label: 'Entity', format: formatEntity },
  { key: 'listing', label: 'Listing', format: formatListing },
  { key: 'industry', label: 'Industry code', format: formatIndustryCode },
  { key: 'state', label: 'State', format: formatState },
  { key: 'year', label: 'Inc. year', format: formatYear },
  { key: 'type', label: 'Company type', format: formatCompanyType },
  { key: 'registration', label: 'Reg. no.', format: formatRegistrationNumber },
] as const
