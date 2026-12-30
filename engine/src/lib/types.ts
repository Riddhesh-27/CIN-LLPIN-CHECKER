export type Kind = "CIN" | "LLPIN" | "UNKNOWN";

export interface Issue {
  code: string; // stable id for tests and UI
  message: string; // shown to the user
}

export interface Details {
  entity: string;
  listingStatus: string;
  state: string;
  incorporationYear: string;
  companyType: string;
}

export interface Validation {
  errors: Issue[];
  notes: Issue[]; // never make an entry invalid
  suggestion?: string; // never applied automatically
  details?: Details; // only when there are no errors
}

export interface CheckResult extends Validation {
  line: number;
  input: string; // exactly as typed
  value: string; // trimmed and uppercased
  kind: Kind;
  valid: boolean;
  duplicateOfLine?: number;
}
