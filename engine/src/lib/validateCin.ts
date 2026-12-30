import { COMPANY_TYPES, STATE_CODES } from "./codes";
import type { Issue, Validation } from "./types";

const FORMAT = "Expected 21 characters, for example L17110MH1973PLC019786.";

// Year in India, so it rolls over correctly for Indian users
export function currentYearInIndia(now = new Date()): number {
  return Number(new Intl.DateTimeFormat("en", { timeZone: "Asia/Kolkata", year: "numeric" }).format(now));
}

const split = (c: string) => ({
  listing: c.slice(0, 1), industry: c.slice(1, 6), state: c.slice(6, 8),
  year: c.slice(8, 12), type: c.slice(12, 15), serial: c.slice(15, 21),
});

function findErrors(value: string, maxYear: number): Issue[] {
  const errors: Issue[] = [];
  const add = (code: string, message: string) => errors.push({ code, message });
  const compact = value.replace(/[^A-Z0-9]/g, "");
  const p = split(compact);

  const stray = [...new Set(value.match(/[^A-Z0-9]/g) ?? [])];
  if (stray.length) {
    const names = stray.map((ch) => (/\s/.test(ch) ? "a space" : `"${ch}"`)).join(", ");
    add("symbols", `Remove ${names}. A CIN has only letters and digits.`);
  }
  if (p.listing !== "L" && p.listing !== "U") {
    add("listing", `The 1st character must be L (listed) or U (unlisted). Found "${p.listing}".`);
  }
  if (compact.length !== 21) {
    add("length", `This has ${compact.length} letters and digits, but a CIN has 21. The other parts were not checked because their positions may have shifted. ${FORMAT}`);
    return errors;
  }
  if (!/^\d{5}$/.test(p.industry)) {
    add("industry", `Characters 2–6 (industry code) must be 5 digits. Found "${p.industry}".`);
  }
  if (!Object.hasOwn(STATE_CODES, p.state)) {
    add("state", `Characters 7–8: "${p.state}" is not a state or ROC code we recognise.`);
  }
  if (!/^\d{4}$/.test(p.year) || p.year === "0000" || Number(p.year) > maxYear) {
    add("year", `Characters 9–12 (year of incorporation) must be 4 digits, not 0000 and not later than ${maxYear}. Found "${p.year}".`);
  }
  if (!Object.hasOwn(COMPANY_TYPES, p.type)) {
    add("type", `Characters 13–15: "${p.type}" is not a company type code we recognise.`);
  }
  if (!/^\d{6}$/.test(p.serial)) {
    add("serial", `Characters 16–21 (registration number) must be 6 digits. Found "${p.serial}".`);
  }
  return errors;
}

// Offers O→0 and I→1 in digit positions, only if the result passes every check
function suggest(value: string, maxYear: number): string | undefined {
  const compact = value.replace(/[^A-Z0-9]/g, "");
  if (compact.length !== 21) return undefined;
  const p = split(compact);
  const digits = (s: string) => s.replace(/O/g, "0").replace(/I/g, "1");
  const fixed = p.listing + digits(p.industry) + p.state + digits(p.year) + p.type + digits(p.serial);
  return fixed !== value && findErrors(fixed, maxYear).length === 0 ? fixed : undefined;
}

export function validateCin(value: string, maxYear = currentYearInIndia()): Validation {
  const errors = findErrors(value, maxYear);
  if (errors.length) return { errors, notes: [], suggestion: suggest(value, maxYear) };

  const p = split(value);
  const notes: Issue[] = [];
  const note = (code: string, message: string) =>
    notes.push({ code, message: `${message} Please verify on the MCA website.` });
  if (Number(p.year) < 1850) note("old-year", "The year of incorporation is unusually early.");
  if (p.serial === "000000") note("zero-serial", "A registration number of all zeros is unusual.");
  if (p.listing === "L" && (p.type === "PTC" || p.type === "OPC")) {
    note("listed-private", "A listed private or one-person company is unusual.");
  }
  return {
    errors, notes,
    details: {
      entity: "Company",
      listingStatus: p.listing === "L" ? "Listed" : "Unlisted",
      state: STATE_CODES[p.state],
      incorporationYear: p.year,
      companyType: COMPANY_TYPES[p.type],
    },
  };
}
