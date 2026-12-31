# CINsight — CIN & LLPIN Validator

**CINsight** (package name: `cin-checker`) is a web application for validating and decoding Indian **Corporate Identification Numbers (CIN)** and **Limited Liability Partnership Identification Numbers (LLPIN)** in bulk.

It parses one identifier per line, checks structure and known codes using a deterministic rule-based validation engine, highlights errors inline where positions are unambiguous, offers suggested corrections without auto-applying them, and extracts decoded metadata for valid identifiers.

> **Disclaimer:** This tool performs **format-based validation only**. It does **not** connect to the Ministry of Corporate Affairs (MCA) portal or verify whether a company or LLP is actually registered, active, or struck off. Always verify registration and current status on the official MCA portal.

---

## Problem Statement

When working with Indian business records, invoices, KYC sheets, or vendor lists, CINs and LLPINs are frequently pasted with typos, missing hyphens, stray spaces, invisible copy-paste characters, lookalike letters (`O`/`I` instead of `0`/`1`), outdated or invalid state/company type codes, or duplicate entries. Manually inspecting hundreds of 21-character CINs and LLPINs is slow and error-prone.

CINsight solves this by allowing users to paste up to 1,000 identifiers at once, immediately catching structural issues and decoding valid identifiers field by field.

---

## Features

- **Bulk validation:** Check up to **1,000 lines** per submission (up to 60 characters per line).
- **Automatic identifier detection:** Classifies each line as `CIN`, `LLPIN`, or `UNKNOWN`, including detecting malformed entries, label prefixes (e.g., `CIN: ...`, `LLPIN: ...`), and multiple identifiers on the same line.
- **Field-by-field decoding:**
  - **Valid CIN:** Entity (`Company`), listing status (`Listed` / `Unlisted`), 5-digit industry code, state / ROC jurisdiction, year of incorporation, company type, and 6-digit registration number (retaining leading zeros).
  - **Valid LLPIN:** Entity (`Limited Liability Partnership`), with placeholder labels (`Not applicable` / `Not in LLPIN`) for fields that LLPINs do not encode (including industry code and registration number).
  - **Invalid entries:** No decoded details are fabricated or guessed when validation fails.
- **Inline error highlighting & position labels:** Unambiguous segment errors are highlighted directly in the submitted identifier with `Position X` or `Positions X–Y` labels (accounting for leading spaces and invisible characters).
- **Safe suggested corrections:** Offers suggestions (never applied automatically) for common mistakes such as `O`/`I` typed in digit positions, `0`/`1` typed in LLPIN letter positions, missing hyphens in LLPINs, and removable `CIN:` / `LLPIN:` prefixes.
- **Input cleanup & duplicate detection:** Removes invisible characters (`U+200B–U+200D`, `U+2060`, `U+FEFF`), trims outer whitespace, uppercases ASCII letters before checking, adds cleanup notes explaining what changed, preserves original textarea line numbers, and flags duplicates (`Duplicate of line X.`).
- **Non-blocking caution notes:** Flags unusual but structurally valid values (year before 1850, all-zero serial number `000000` / `-0000`, or listed `PTC`/`OPC` companies) and prompts verification on the MCA website.
- **Results dashboard:** Summary cards (Total checked, Valid, Invalid, Companies, LLPs) with percentages and progress bars, `All` / `Valid` / `Invalid` filter tabs, case-insensitive search, and pagination (20 items per page).
- **Convenience & usability:** **Load examples**, **Load demo batch**, and **Clear** buttons; `Ctrl + Enter` (or `Cmd + Enter`) submit shortcut; format breakdown guide in the empty state; responsive layout across desktop and mobile viewports.

---

## Technologies Used

- **Framework:** [Next.js](https://nextjs.org/) `16.4.6` (App Router, Turbopack)
- **UI Library:** [React](https://react.dev/) `19`
- **Language:** [TypeScript](https://www.typescriptlang.org/) `5.7.3` (strict mode, checked during `next build`)
- **Styling:** [Tailwind CSS](https://tailwindcss.com/) `4.3.3` with `tw-animate-css`
- **Components & Icons:** `@base-ui/react`, `lucide-react`, `class-variance-authority`, `clsx`, `tailwind-merge`, `shadcn`
- **Fonts:** `Geist` and `Geist Mono` via `next/font/google`
- **Analytics:** `@vercel/analytics` (enabled only in production)
- **Testing:** [Vitest](https://vitest.dev/) `5.1.2`
- **Package Manager:** `npm`

---

## Project Architecture & Folder Structure

The frontend and validation engine live inside one Next.js project. All validation runs client-side through a thin adapter layer (`lib/check-identifiers.ts`) that maps the engine's output to the shape expected by the UI components.

```text
cin-llpin-checker/
├── app/
│   ├── globals.css                  # Theme tokens, styles, and animations
│   ├── layout.tsx                   # Metadata, fonts, and production analytics
│   └── page.tsx                     # Main page layout
├── components/
│   ├── checker/
│   │   ├── checker.tsx              # State, submission, filtering, search, pagination
│   │   ├── disclaimer.tsx           # Footer disclaimer
│   │   ├── empty-state.tsx          # Format breakdown guide before first check
│   │   ├── hero.tsx                 # Hero section
│   │   ├── highlighted-identifier.tsx # Inline wavy-underline error highlighting
│   │   ├── identifier-input.tsx     # Textarea, line counter, and action buttons
│   │   ├── result-card.tsx          # Individual result card and decoded grid
│   │   ├── result-details.tsx       # Error list, suggestions, and notes
│   │   ├── results-pagination.tsx   # Page navigation (20 results per page)
│   │   ├── results-summary.tsx      # Summary count cards and progress bars
│   │   ├── results-toolbar.tsx      # Filter pills and search input
│   │   ├── site-header.tsx          # Sticky header with CINsight branding
│   │   └── status-badge.tsx         # Valid / Invalid badge
│   └── ui/
│       └── button.tsx               # Reusable button primitive
├── engine/
│   ├── REFERENCES.md                # Research sources and known limits
│   └── src/
│       ├── lib/
│       │   ├── check.ts             # Kind detection, label/multi-value checks, batch runner
│       │   ├── codes.ts             # 47 state/ROC codes and 12 company type codes
│       │   ├── parseInput.ts        # Line splitting, cleaning, and limits
│       │   ├── types.ts             # Engine TypeScript interfaces
│       │   ├── validateCin.ts       # 21-character CIN validation & India-timezone year check
│       │   └── validateLlpin.ts     # LLPIN validation & typo suggestions
│       └── tests/
│           └── check.test.ts        # 112 automated Vitest unit tests
├── lib/
│   ├── check-identifiers.ts         # Adapter connecting UI to engine & mapping error ranges
│   ├── format-result.ts             # Display formatting and placeholder rules
│   ├── identifier-types.ts          # UI result interfaces
│   ├── sample-results.ts            # Preset inputs for "Load examples" & "Load demo batch"
│   └── utils.ts                     # Tailwind class-merging helper
├── public/                          # Icons and static assets
├── next.config.mjs
├── package.json
├── package-lock.json
└── tsconfig.json
```

---

## CIN and LLPIN Validation Logic

### 1. Pre-processing (`engine/src/lib/parseInput.ts`)
- Splits input on `\r\n`, `\r`, or `\n` while preserving original 1-based line numbers.
- Removes invisible formatting characters (`\u200B–\u200D`, `\u2060`, `\uFEFF`), trims outer whitespace, skips blank lines, and converts ASCII `a–z` to uppercase.
- Records which cleanup steps occurred so they can be shown in the result's notes.
- Enforces batch limits: maximum **1,000** non-empty lines and **60** characters per line.

### 2. Kind Detection (`engine/src/lib/check.ts`)
- Rejects lines containing more than one identifier (`multiple`) or exceeding 60 characters (`too-long`).
- Detects removable prefixes such as `CIN:`, `CIN NO.`, or `LLPIN:` and validates the trailing identifier while still flagging the prefix error and suggesting the clean number.
- Classifies the entry as `CIN`, `LLPIN`, or `UNKNOWN` without guessing for ordinary words, addresses, or unrelated numbers.
- Tracks the first line where each normalized value appears to flag duplicates (`duplicateOfLine`).

### 3. CIN Structure (`engine/src/lib/validateCin.ts`)
A valid CIN is **21 alphanumeric characters** with no spaces or symbols:

| Positions | Length | Field | Validation Rule |
| :---: | :---: | :--- | :--- |
| 1 | 1 | Listing status | `L` (Listed) or `U` (Unlisted) |
| 2–6 | 5 | Industry (NIC) code | 5 digits (`0–9`) |
| 7–8 | 2 | State / ROC code | Recognized code from 47 state and ROC codes in `codes.ts` |
| 9–12 | 4 | Incorporation year | 4 digits, not `0000`, and not later than the current year in India (`Asia/Kolkata`) |
| 13–15 | 3 | Company type | Recognized code from 12 types in `codes.ts` (`PLC`, `PTC`, `OPC`, `GOI`, `SGC`, `NPL`, `FLC`, `FTC`, `GAP`, `GAT`, `ULL`, `ULT`) |
| 16–21 | 6 | Registration number | 6 digits (`0–9`) |

If length is not 21, segment checks after the first character are skipped to avoid cascading errors from shifted positions. If `O → 0` and `I → 1` substitutions in digit positions produce a completely valid CIN, it is returned as a suggestion.

### 4. LLPIN Structure (`engine/src/lib/validateLlpin.ts`)
A valid LLPIN is **8 characters** in the form `AAA-1234`:
- Exactly **3 uppercase letters** (`A–Z`)
- A single standard ASCII **hyphen** (`-`, not an en/em dash or minus sign)
- Exactly **4 digits** (`0–9`)
- No spaces or other symbols

If removing non-alphanumeric characters yields 7 characters and fixing `0`/`1` → `O`/`I` in the prefix and `O`/`I` → `0`/`1` in the suffix produces a valid LLPIN, it is returned as a suggestion.

---

## Installation & Running Locally

### Prerequisites
- [Node.js](https://nodejs.org/) (v20 or later recommended)
- `npm`

### Steps

```bash
# 1. Install dependencies
npm install

# 2. Start the development server
npm run dev
```

Open `http://localhost:3000` in your browser.

### Production Build

```bash
npm run build
npm start
```

---

## Running Automated Tests & Type Check

```bash
# Run all 112 automated Vitest unit tests
npm test

# Run standalone TypeScript type checking
npx tsc --noEmit
```

*(Note: `engine/src/tests` is excluded from app compilation in `tsconfig.json`, and `vitest` runs it directly via `npm test`.)*

---

## Example Inputs

### Valid Inputs
| Input | Kind | Decoded Summary |
| :--- | :--- | :--- |
| `L17110MH1973PLC019786` | CIN | Listed · Industry `17110` · Maharashtra · 1973 · Public limited company · Reg. `019786` |
| `U72200KA2008PTC045123` | CIN | Unlisted · Industry `72200` · Karnataka · 2008 · Private limited company · Reg. `045123` |
| `U74999DL2015OPC281234` | CIN | Unlisted · Industry `74999` · Delhi · 2015 · One Person Company · Reg. `281234` |
| `AAA-1234` | LLPIN | Limited Liability Partnership (no state/year/listing encoded) |
| `  l17110mh1973plc019786  ` | CIN | Valid after cleanup note (outer spaces removed, converted to uppercase) |

### Invalid Inputs
| Input | Issue | Suggestion |
| :--- | :--- | :--- |
| `X17110MH1973PLC019786` | 1st character must be `L` or `U` | — |
| `L17110MH1973PLX019786` | Unrecognized company type code `PLX` | — |
| `U17110ZZ1973PTC019786` | Unrecognized state/ROC code `ZZ` | — |
| `U15400GJ2031PTC123456` | Year `2031` is later than the current year in India | — |
| `L1711OMH1973PLC019786` | Industry code contains letter `O` | `L17110MH1973PLC019786` |
| `AAB1234` | Missing hyphen in LLPIN | `AAB-1234` |
| `AA-12345` | Prefix must be 3 letters; suffix must be 4 digits | — |
| `CIN: L17110MH1973PLC019786` | Prefix text `CIN:` should be removed | `L17110MH1973PLC019786` |
| `F12345` | Does not look like a CIN or LLPIN (`UNKNOWN`) | — |

---

## Testing Results

- **Automated tests (`npm test`):** **112 / 112 passed** (`engine/src/tests/check.test.ts`, Vitest `v5.1.2`, 1 test file). Covers all 47 state/ROC codes, all 12 company type codes, valid/invalid CINs and LLPINs, `Asia/Kolkata` year rollover, cleanup notes, duplicates, multiple identifiers per line, length limits, label prefixes, and unknown strings.
- **Manual validation testing:** **20 / 20 test cases passed** with expected results, along with manual verification of buttons (**Load examples**, **Load demo batch**, **Clear**), search, filters, inline highlighting, and responsive mobile/desktop layouts.
- **TypeScript (`npx tsc --noEmit`):** Passed with **0 errors**.
- **Production build (`npm run build`):** Passed cleanly with strict TypeScript checking enabled (no `ignoreBuildErrors`).

---

## Limitations

- **Format checks only:** Does not verify live existence, active status, company name, or historical filings against the MCA database.
- **No official MCA CIN specification:** Rules are compiled from government manuals, press releases, and secondary sources documented in [`engine/REFERENCES.md`](engine/REFERENCES.md).
- **No cross-field validation:** Does not verify whether a specific 5-digit NIC industry code or 6-digit registration number was issued, or whether a state/ROC code existed in the given incorporation year.
- **LLPIN metadata:** LLPINs do not encode state, incorporation year, or listing status.
- **Foreign entities:** Foreign company registration numbers (FCRN) and foreign LLP numbers (FLLPIN) are not supported.
- **Batch size limit:** Maximum of 1,000 lines per check.
- **Search edge case:** Searching matches `result.input`, so text pasted with invisible zero-width characters inside an identifier may not match a query typed without them.

---

## Research References

Full source notes are maintained in [`engine/REFERENCES.md`](engine/REFERENCES.md):

- **Company type codes:**
  - MoSPI ASI Instruction Manual (government): https://mospi.gov.in/sites/default/files/publication_reports/ASI/ASI_Manual_2021-22.pdf
  - OPC reference (secondary): https://www.bajajfinserv.in/what-is-cin
- **State and ROC codes:**
  - Overview of old and new state codes (secondary): https://www.falconebiz.com/blogs/cin-number-meaning-format-and-state-codes-explained.html
  - New ROC offices and jurisdictions (government): https://www.pib.gov.in/PressReleasePage.aspx?PRID=2210213&reg=3&lang=1
  - Observed newer ROC letter codes (`DC`, `MR`, `ME`, `WR`, `UW`) listed in [`engine/REFERENCES.md`](engine/REFERENCES.md)
- **LLPIN format:**
  - Structure reference (secondary): https://www.refogo.com/glossary/llpin/

---

## AI Tools Used for Implementation

- **Claude:** Research and development of the CIN/LLPIN validation engine and unit tests.
- **v0:** Frontend UI design and layout.
- **Antigravity:** Integration of the frontend with the validation engine, testing verification, and GitHub/Vercel deployment preparation.
