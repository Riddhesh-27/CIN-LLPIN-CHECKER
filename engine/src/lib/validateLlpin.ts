import type { Issue, Validation } from "./types";

const VALID = /^[A-Z]{3}-\d{4}$/;
const FORMAT = "Expected format: 3 letters, a hyphen and 4 digits, for example AAA-1234.";
const UNKNOWN = "Cannot be extracted from the LLPIN";

function suggest(value: string): string | undefined {
  const c = value.replace(/[^A-Z0-9]/g, "");
  if (c.length !== 7) return undefined;
  const letters = c.slice(0, 3).replace(/0/g, "O").replace(/1/g, "I");
  const digits = c.slice(3).replace(/O/g, "0").replace(/I/g, "1");
  const fixed = `${letters}-${digits}`;
  return VALID.test(fixed) && fixed !== value ? fixed : undefined;
}

function findErrors(value: string): Issue[] {
  const errors: Issue[] = [];
  const add = (code: string, message: string) => errors.push({ code, message });

  const dashed = value.replace(/[‐-―−]/g, "-");
  if (dashed !== value) add("dash", "Use a normal hyphen (-), not a long dash.");
  if (/\s/.test(dashed)) add("space", "Remove the spaces.");
  if (/[^A-Z0-9\s-]/.test(dashed)) add("symbols", "Remove symbols other than the hyphen.");

  const clean = dashed.replace(/[^A-Z0-9-]/g, "");
  const parts = clean.split("-");
  let letters = parts[0];
  let digits = parts[1] ?? "";

  if (parts.length === 1) {
    add("hyphen-missing", "The hyphen is missing.");
    if (clean.length !== 7) {
      add("length", `This has ${clean.length} letters and digits, but an LLPIN has 7.`);
      // Without a hyphen we can only split a clean letters-then-digits entry
      const m = clean.match(/^([A-Z]+)(\d+)$/);
      if (!m) return errors;
      [, letters, digits] = m;
    } else {
      letters = clean.slice(0, 3);
      digits = clean.slice(3);
    }
  } else if (parts.length > 2) {
    add("hyphen-extra", "Use only one hyphen.");
    return errors;
  }

  if (!/^[A-Z]{3}$/.test(letters)) {
    add("letters", letters
      ? `The first part must be exactly 3 letters. Found "${letters}".`
      : "The 3 letters before the hyphen are missing.");
  }
  if (!/^\d{4}$/.test(digits)) {
    add("digits", digits
      ? `The last part must be exactly 4 digits. Found "${digits}".`
      : "The 4 digits after the hyphen are missing.");
  }
  return errors;
}

export function validateLlpin(value: string): Validation {
  if (!VALID.test(value)) {
    const errors = findErrors(value);
    errors.push({ code: "format", message: FORMAT });
    return { errors, notes: [], suggestion: suggest(value) };
  }
  const notes: Issue[] = value.endsWith("-0000")
    ? [{ code: "zero-serial", message: "A number of all zeros is unusual. Please verify on the MCA website." }]
    : [];
  return {
    errors: [], notes,
    details: {
      entity: "Limited Liability Partnership",
      listingStatus: "Not applicable",
      state: UNKNOWN,
      incorporationYear: UNKNOWN,
      companyType: "Limited Liability Partnership",
    },
  };
}
