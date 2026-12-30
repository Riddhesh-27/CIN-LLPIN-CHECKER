import { MAX_LINE_LENGTH, MAX_LINES, parseInput } from "./parseInput";
import type { CheckResult, Kind, Validation } from "./types";
import { currentYearInIndia, validateCin } from "./validateCin";
import { validateLlpin } from "./validateLlpin";

const BOTH = "Enter a 21-character CIN (like L17110MH1973PLC019786) or an LLPIN (like AAA-1234).";

export function detectKind(value: string): Kind {
  const c = value.replace(/[^A-Z0-9]/g, "");
  const oneWord = !/\s/.test(value);
  const hasLetter = /[A-Z]/.test(c);
  const hasDigit = /\d/.test(c);
  if (/^[A-Z0-9]{3}-[A-Z0-9]{4}$/.test(value)) return "LLPIN";

  // CIN clues: its opening, its middle structure, or its length
  if (/^[LU]\d/.test(c)) return "CIN";
  if (/^[A-Z0-9]\d{5}[A-Z]{2}\d{4}/.test(c)) return "CIN"; // wrong 1st character
  if (/^[LU][A-Z0-9]{5}[A-Z]{2}\d{4}/.test(c)) return "CIN"; // O or I typed for digits
  if (oneWord && hasLetter && c.length === 21) return "CIN";
  if (oneWord && hasLetter && hasDigit && c.length >= 15 && c.length <= 27) return "CIN";

  // LLPIN clues: 3 letters and a hyphen, or letters followed by digits
  const d = value.replace(/[‐-―−]/g, "-");
  if (/^[A-Z]{3,4}\s*-\s*([A-Z0-9]{4}|[A-Z]*\d[A-Z0-9]*)?$/.test(d)) return "LLPIN";
  if (/^-\s*\d{4}$/.test(d)) return "LLPIN";
  if (c.length <= 10 && (/^[A-Z]{1,5}\d/.test(c) || /^[A-Z0-9]{3}[^A-Z0-9]\d/.test(value))) return "LLPIN";
  return "UNKNOWN";
}

const LABEL = /^(CIN|LLPIN)(?:\s*NO\.?)?(?:\s*[:#]\s*|\s+)(?=\S)/;

function validate(value: string, maxYear: number): { kind: Kind; v: Validation } {
  const label = value.match(LABEL);
  if (label) {
    const rest = value.slice(label[0].length);
    const kind = detectKind(rest);
    if (kind !== "UNKNOWN") {
      const inner = validate(rest, maxYear).v;
      const error = { code: "label", message: `Remove the text "${label[0].trim()}" and enter only the number.` };
      return {
        kind,
        v: { errors: [error, ...inner.errors], notes: [], suggestion: inner.errors.length ? inner.suggestion : rest },
      };
    }
  }
  const kind = detectKind(value);
  if (kind === "CIN") return { kind, v: validateCin(value, maxYear) };
  if (kind === "LLPIN") return { kind, v: validateLlpin(value) };
  return { kind, v: reject("unrecognised", `This does not look like a CIN or LLPIN. ${BOTH}`) };
}

const reject = (code: string, message: string): Validation => ({
  errors: [{ code, message }], notes: [],
});

function hasSeveral(value: string): boolean {
  const full = value.split(/[\s,;|]+/).filter((t) => /^((?=.*\d)[A-Z0-9]{21}|[A-Z]{3}-?\d{4})$/.test(t));
  return full.length > 1;
}

export interface Report {
  results: CheckResult[];
  error?: string; // problem with the input as a whole
}

export function checkInput(text: string, maxYear = currentYearInIndia()): Report {
  const lines = parseInput(text);
  if (!lines.length) return { results: [], error: "Enter at least one CIN or LLPIN." };
  if (lines.length > MAX_LINES) {
    return { results: [], error: `You entered ${lines.length} lines. Check up to ${MAX_LINES} at a time.` };
  }

  const firstSeen = new Map<string, number>();
  const results = lines.map(({ line, input, value, cleaned }): CheckResult => {
    let kind: Kind = "UNKNOWN";
    let v: Validation;
    if (hasSeveral(value)) {
      v = reject("multiple", `There is more than one identifier on this line. Put each on its own line. ${BOTH}`);
    } else if (value.length > MAX_LINE_LENGTH) {
      v = reject("too-long", `This line is too long (${value.length} characters). ${BOTH}`);
    } else {
      ({ kind, v } = validate(value, maxYear));
    }

    const duplicateOfLine = firstSeen.get(value);
    if (duplicateOfLine === undefined) firstSeen.set(value, line);

    const notes = cleaned.length
      ? [...v.notes, { code: "cleaned", message: `Before checking: ${cleaned.join(", ")}.` }]
      : v.notes;
    return { ...v, notes, line, input, value, kind, valid: v.errors.length === 0, duplicateOfLine };
  });
  return { results };
}
