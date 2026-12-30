# CIN and LLPIN checker project

## User

I have to make a project for my internship interview at FileSure. They have given me a task to build a CIN and LLPIN checker.
I want to make a website where users can enter multiple CINs and LLPINs, one per line, and get the following details for each:

* Whether it is valid or invalid, and if invalid, what exactly is wrong with it.
* Whether it belongs to a company or LLP.
* Listed or unlisted.
* State.
* Year of incorporation.
* Company type, like public, private, one-person company, government company, etc.

The examples given by the company are:
CIN: L17110MH1973PLC019786
LLPIN: AAA-1234
The website should look professional as it is mainly for CAs, lawyers and business owners. It should work properly on both mobile and laptop and should also handle empty, incorrect and very long inputs.
I am thinking of using Next.js, TypeScript and Tailwind CSS and deploying it on Vercel. I don't think we need a database or backend for this project, but let me know if there is a better approach.
First, I want you to research the CIN and LLPIN formats from reliable sources and understand how we can validate them correctly. Also, check what information we can actually extract from an LLPIN, as I don't want the website to give any incorrect information.
After that, suggest a simple system architecture, folder structure and how the validation process should work. Also tell me what possible errors and edge cases we need to handle.
Don't start writing the code yet. I want to understand the complete approach first and then we will build it step by step. Also, stick to the requirements given by the company and don't add unnecessary features.

## Claude

I'll research the CIN and LLPIN formats first, starting with official sources, then lay out the approach.

There's a mention of new state codes in 2026, which matters for validation, so I'll check that along with the LLPIN rules.

This changes the validation rules, and it comes from a commercial blog, so I want to confirm it against official or stronger sources.

The office restructuring is confirmed by several sources, but the five new letter codes rest on one blog so far. I'll look for real CINs that use them, then check LLPINs.

UW and MR are confirmed by real company records, including pages on FileSure's own site. Now the LLPIN side.

Your plan is sound: **you don't need a backend or database**. Everything this tool can know comes from the text itself.

That also sets its limit. It can check **format**, but not whether the company or LLP actually exists. I'd label results "Valid format" / "Invalid" and say so on the page.

## What the research shows

I found no official MCA specification of the CIN structure or its code lists, so treat the tables below as well-supported conventions from secondary sources.

**CIN (21 characters).** Using your example, `L17110MH1973PLC019786`:

| Position | Value | Meaning | Rule |
|---|---|---|---|
| 1 | L | Listed (U = unlisted) | L or U |
| 2–6 | 17110 | Industry (NIC) code | 5 digits |
| 7–8 | MH | State or Registrar (ROC) code | Known code |
| 9–12 | 1973 | Year of incorporation | 1850 to current year |
| 13–15 | PLC | Company type | Known code |
| 16–21 | 019786 | Registration number | 6 digits |

**Company type codes:** PLC (public), PTC (private), OPC (one person), GOI (central government), SGC (state government), NPL (Section 8 not-for-profit), FTC and FLC (private and public subsidiary of a foreign company), GAP and GAT (public and private, limited by guarantee), ULL and ULT (public and private, unlimited). Sources disagree on FLC, with [some reading it as a financial lease company](https://blog.instafinancials.com/2018/07/06/all-about-cin-and-its-structure/), so check that one.

**State codes changed this year.** This is easy to miss. MCA [split several Registrar offices](https://www.incorpx.io/one-person-company-registration) from 16 February 2026, and real CINs now carry [DC](https://www.indiafilings.com/search/zura-industries-private-limited-cin-U11043DC2026PTC471794), [MR](https://www.indiafilings.com/search/utdc-private-limited-cin-U55101MR2026PTC474700), [ME](https://www.indiafilings.com/search/rydme-private-limited-cin-U22193ME2026PTC474591), [WR](https://www.indiafilings.com/search/aagrocure-supplierss-private-limited-cin-U47721WR2026PTC292537) and [UW](https://www.filesure.in/company/manthrix-industries-private-limited/U62011UW2026PTC254001). The UW example is on FileSure's own site, so it's a good thing to raise in your interview.

Some states also have [old and new codes](https://www.falconebiz.com/blogs/cin-number-meaning-format-and-state-codes-explained.html): OR/OD (Odisha), TG/TS (Telangana) and UR/UT (Uttarakhand). Accept both. PN (Pune) and TZ (Coimbatore) are valid too.

**LLPIN** (`AAA-1234`) is three letters, a hyphen and four digits. It [doesn't encode state or year](https://www.refogo.com/glossary/llpin/), so show this:

| Field | Result for an LLPIN |
|---|---|
| Company or LLP | LLP |
| Listed/unlisted | Not encoded in LLPIN |
| State | Not encoded in LLPIN |
| Year | Not encoded in LLPIN |
| Company type | Not applicable |

## Architecture

A static Next.js site on Vercel, with all checking done in the browser. Numbers are never sent to your server.

`textarea → split lines → normalise → detect CIN/LLPIN → validate → decode → results`

```
src/
  app/
    layout.tsx
    page.tsx
    globals.css
  components/
    InputPanel.tsx
    ResultsList.tsx     // table on laptop, cards on mobile
    ResultItem.tsx
  lib/
    types.ts
    codes.ts            // state and company type maps
    parseInput.ts
    validateCin.ts
    validateLlpin.ts
    check.ts            // detects type, calls the right validator
  tests/
    check.test.ts
```

Keep `lib/` free of React so it's easy to test and explain.

## How validation should work

1. Trim each line, skip blank ones, remove invisible characters and convert to uppercase. Keep the original line number.
2. Detect the intended type. A long entry starting with L or U is treated as a CIN, and a short one starting with letters as an LLPIN. Anything else is "not recognised".
3. For a CIN, check length first. If it's wrong, say "20 characters, expected 21" and stop, because the positions can't be trusted.
4. Otherwise check every segment and report **all** errors, such as "Characters 7–8: XX is not a recognised state code".
5. Show decoded details only for valid entries.

## Edge cases

| Case | Handling |
|---|---|
| Empty or only blank lines | Ask for at least one number |
| Lowercase or outer spaces | Accept and show the cleaned value |
| `AAA1234` without hyphen | Accept, show `AAA-1234`, add a note |
| Letter O for zero, I for one | Invalid, suggest the fix but don't apply it |
| Spaces inside, commas, two numbers on a line | Invalid, with a specific message |
| Future year | Invalid |
| All-zero serial number | Invalid (our assumption) |
| Listed (L) with PTC or OPC | Add a "please verify" note |
| Duplicates | Show each with its line number |
| Very long line | Shorten it on screen |
| Huge paste | Limit to, say, 1,000 lines and say so clearly |
| Foreign company number (like F01234) or foreign LLP number (FLLPIN) | Say it isn't supported |

Two traps to avoid:

- **Don't reject a new ROC code with an old year.** A company that moves its office can get a new CIN while keeping its original year.
- **Don't overstate the state or listing status.** They reflect what's in the CIN, so add a short line telling users to confirm current details on MCA.

## Build order

1. Project setup
2. Code maps and types
3. Validators with tests
4. Input and results UI
5. Mobile and edge-case testing
6. Deploy, with a short README listing your assumptions

While searching I saw other public repos for this same task. Write your own and be ready to explain each decision, since that's what will set you apart.

**Are you happy with these choices, especially accepting an LLPIN without the hyphen?** If so, we'll start with step 1.

## User

I went through your response and the architecture looks good to me, but I want to make a few changes before we start.
I don't think we should accept an LLPIN without a hyphen because the company has specifically asked us to show exactly what is wrong with an invalid identifier. We can show the correct format as a suggestion, but we should not automatically correct it and mark it as valid.
Also, if a CIN starts with a character other than L or U, our system should still be able to identify it as a possible CIN and tell the user that the listing code is wrong instead of just showing an unrecognised format error.
I also noticed that you have taken 1850 as the minimum incorporation year and considered an all-zero registration number invalid. Is there any reliable source for these rules? If not, I don't want to reject identifiers based on assumptions.
The new ROC codes you found are useful, but please verify their actual meanings and also check the conflicting company type codes before adding them.
One of my main requirements is that if an identifier has multiple errors, we should show all the errors that we can identify correctly. The error messages should be simple enough for anyone to understand and should also explain the expected format.
For LLPIN, we should clearly mention which information cannot be extracted from the number itself rather than giving any assumed information.
I am fine with the remaining architecture and technology stack. First address these points and finalise the validation rules. Then we can start with the validation logic and testing before moving to the UI.

## Claude

I'll check the year and serial-number rules, the new ROC codes and the disputed type codes before finalising anything.

A government statistics manual appears to define these codes, so I'll read the original and not rely on someone's summary of it.

Agreed on all your points. Two of my earlier rules change: **there's no 1850 cutoff and no all-zero rejection**. I found no reliable source that justifies rejecting an identifier on either ground.

## What I verified

**FLC is resolved.** A government statistics manual (MoSPI) defines FLC as a public limited foreign company incorporated in India, and FTC as the private equivalent. The "financial lease company" reading on many websites conflicts with it, so we'll follow MoSPI.

**The new ROC offices are official.** The [government press release](https://www.pib.gov.in/PressReleasePage.aspx?PRID=2210213&reg=3&lang=1) confirms they opened on 16 February 2026. The two-letter codes come from company records on third-party sites and FileSure, not from a notification I could find.

| Code | Show as | Covers |
|---|---|---|
| DC | Delhi (ROC Delhi-II) | Central, West, North, North West, North East Delhi and Shahdara |
| UW | Uttar Pradesh (ROC UP-II, Noida) | Part of UP, including Noida |
| MR | Maharashtra (ROC Mumbai-II) | Thane, Raigad, Palghar, Nashik and nearby districts |
| ME | Maharashtra (ROC Nagpur) | Vidarbha and Marathwada districts |
| WR | West Bengal (ROC Kolkata-II) | West Bengal outside Kolkata district |

## Final validation rules

**CIN: 21 characters**

| Part | Accepted | Error message |
|---|---|---|
| 1 | L or U | "The 1st character must be L (listed) or U (unlisted). Found X." |
| 2–6 | 5 digits | "Characters 2–6 (industry code) must be 5 digits." |
| 7–8 | Known code | "Characters 7–8: XX is not a state or ROC code we recognise." |
| 9–12 | 4 digits, not in the future | "Characters 9–12 (year) must be 4 digits, no later than 2026." |
| 13–15 | Known code | "Characters 13–15: XYZ is not a company type code we recognise." |
| 16–21 | 6 digits | "Characters 16–21 (registration number) must be 6 digits." |

- **State codes:** AN, AP, AR, AS, BR, CH, CT, DC, DD, DL, DN, GA, GJ, HP, HR, JH, JK, KA, KL, LD, LH, ME, MH, ML, MN, MP, MR, MZ, NL, OD, OR, PB, PN, PY, RJ, SK, TG, TN, TR, TS, TZ, UP, UR, UT, UW, WB, WR.
- **Type codes:** PLC, PTC, OPC, GOI, SGC, NPL, FLC, FTC, GAP, GAT, ULL, ULT.

**LLPIN:** exactly 3 letters, a hyphen and 4 digits. `AAA1234` is invalid: "The hyphen is missing. Expected format: AAA-1234. Did you mean AAA-1234?"

For valid LLPINs, show **"LLP"**, and for listing status, state, year and company type show **"Cannot be determined from the LLPIN"**.

## Multiple errors

- **21 characters:** check all six parts and list every failure.
- **Wrong length:** report the length, a wrong first character and any invalid symbols. Don't check the other parts, because a missing character shifts their positions. Say this in the message.
- **Stray spaces or hyphens in a CIN:** report them, then check the remaining characters. The entry stays invalid.

## Detecting the type

A wrong first letter shouldn't hide a CIN. An entry of about 15–27 characters mixing letters and digits is checked as a CIN, as is anything starting with L or U followed by a digit. Short entries starting with letters and then digits are checked as LLPINs. Two identifiers on one line, or anything else, gets a specific message showing both expected formats.

## Notes that don't make an entry invalid

A year before 1850, an all-zero serial number, or L combined with PTC or OPC will show "Unusual, please verify on MCA".

One limit to state in your README: rejecting unknown state and type codes depends on our lists being complete. That's why the message says "we recognise".

## First tests

| Input | Expected |
|---|---|
| `L17110MH1973PLC019786` | Valid format |
| `X17110MH1973PLC019786` | Invalid: listing code |
| `X17110ZZ2090ABC019786` | Invalid: 4 errors |
| `L17110MH1973PLC01978` | Invalid: length |
| `AAA-1234` | Valid format |
| `AAA1234` | Invalid: missing hyphen, with suggestion |

**One last choice:** I recommend accepting lowercase and spaces at the start or end of a line, with a note, since they don't change the identifier. If you're happy with that, say so and I'll write `lib/` and the tests.

## User

Yes, I am fine with accepting lowercase characters and spaces at the start or end of each line. It will make the website easier to use.
I have a few small changes before we start coding.
Instead of hardcoding 2026 as the maximum incorporation year, can we get the current year dynamically? That way the website will continue working correctly in the coming years. Also, make sure that 0000 is not accepted as an incorporation year.
For LLPIN, we already know that the entity is a Limited Liability Partnership, so we can display that clearly. For listing status we can show not applicable, and for state and incorporation year we can mention that these details cannot be extracted from the LLPIN.
Also, if there are multiple errors in a CIN or LLPIN, make sure the validator returns all the errors that can be identified correctly, not just the first one.
Now let's start building the validation engine. Give me the project setup commands and the complete code for the types, code mappings, input processing, CIN validator, LLPIN validator and the main function that handles both.
Keep the validation logic separate from the frontend because we will be designing the UI separately. Make sure the code is modular and easy to understand so that we can make changes later if required.
Also create automated tests for both valid and invalid inputs, including multiple errors, incorrect lengths, lowercase characters, missing hyphens, duplicate entries and mixed CIN and LLPIN inputs.
Include the research references for the code mappings so we can document them in the README.
For now, don't create the UI. Let's complete the validation logic and test it properly first.

## Claude

I'll write the validation engine and its tests, then run them before handing it over.

The validation engine is ready in `cin-llpin-engine.zip`. All 90 tests pass and the strict type check is clean. I tested it on its own, not yet inside a Next.js project.

## Setup

Use a current Node.js LTS version.

```bash
npx create-next-app@latest cin-llpin-checker --ts --tailwind --eslint --app --src-dir --import-alias "@/*"
cd cin-llpin-checker
npm install -D vitest
npm pkg set scripts.test="vitest run"

# unzip into the project root (adjust the path to your download)
unzip ~/Downloads/cin-llpin-engine.zip -d .

npm test
```

## What's inside

| File | Job |
|---|---|
| `src/lib/types.ts` | Shared result types |
| `src/lib/codes.ts` | State/ROC and company type maps |
| `src/lib/parseInput.ts` | Splits lines and cleans them |
| `src/lib/validateCin.ts` | CIN rules, notes and suggestions |
| `src/lib/validateLlpin.ts` | LLPIN rules and suggestions |
| `src/lib/check.ts` | `checkInput(text)`, the only function the UI needs |
| `src/tests/check.test.ts` | Automated tests |
| `REFERENCES.md` | Sources to copy into your README |

The current year is read in Indian time, so it rolls over correctly at New Year. The tests pass a fixed year so they won't start failing later.

## Choices to check

You should be able to defend these in the interview:

- **Wrong-length CINs** report the length, the first character and any stray symbols. The other parts can't be located reliably.
- **Invisible characters** from copy-pasting are removed, with a note, like outer spaces.
- **Limits** are 1,000 lines per check and 60 characters per line. These are practical limits I picked, not MCA rules.
- **Suggestions** such as `AAA1234` → `AAA-1234` are shown only when the corrected value would pass. The original stays invalid.
- **Duplicates** are still checked, and marked with the line where they first appeared.

Once `npm test` passes on your machine, the next step is the UI: a text box, a Check button and the results list.

## User

I checked the validation engine and tried some additional inputs. Most of them are working properly, including the multiple error detection.
But I found an issue with the identifier detection. When I enter ABC-, it shows that the identifier is not recognised. Since it looks like an incomplete LLPIN, shouldn't it tell the user that the last four digits are missing?
I also tried XABCDEZZABCDABCABCDEF, and it gives a generic unrecognised identifier error instead of checking the individual CIN sections.
Can you improve the detection logic so that malformed identifiers are passed to the correct validator whenever their intended format can be reasonably identified? At the same time, don't classify every random string as a CIN or LLPIN.
Please add these cases to the automated tests and check that the changes don't affect the existing functionality.
Also, check if there are any other similar cases where the detection function prevents the validator from showing a specific error.
Keep the existing architecture and functionality unchanged. Once you fix these issues, run all the tests again and give me the updated ZIP file.

## Claude

I'll first probe the current detector with a batch of malformed and random inputs, so I fix what's actually failing.

The probe shows more of the same problem, plus the reverse one: ordinary text with numbers is being treated as a CIN. I'll fix both.

Both cases are fixed, and the updated `cin-llpin-engine.zip` is ready. All 112 tests pass, including the original 90 unchanged, and the strict type check was clean.

| Input | Now reports |
|---|---|
| `ABC-` | LLPIN: the 4 digits after the hyphen are missing |
| `XABCDEZZABCDABCABCDEF` | CIN: all 6 sections are wrong |

**Similar problems I found and fixed:**

- `-1234`, `ABC–` (long dash) and `ABC-1234567890` were "not recognised". They now go to the LLPIN validator.
- `X17110MH1973` and `LI7110MH1973` (cut-off CINs with a typo) now go to the CIN validator.
- `CIN: L17110…` gave confusing errors, and `LLPIN: AAA-1234` was not recognised. Both now say to remove the label.
- Two malformed 21-character CINs on one line now get the "more than one identifier" message.
- The reverse problem: text like `Flat 12, MG Road, Pune 411001` was being treated as a CIN. It's now "not recognised".

The changes are in `check.ts`, plus clearer "missing" messages in `validateLlpin.ts`.

**Where detection draws the line**

Detection is a judgement about intent, so some inputs will always be ambiguous:

- `ABC`, `1234`, `the-end` and a 21-digit number stay unrecognised, because there isn't enough to tell what was meant.
- Any single word of exactly 21 characters containing a letter is treated as a CIN. That's what makes your all-letter example work, at the cost of occasionally checking a random string.
- `ABC-XY` (too short, with no digits) also stays unrecognised, to avoid treating hyphenated words as LLPINs.

For your interview, you can put it simply: **detection decides which rules to apply, and only the validator decides whether something is valid.** Loosening detection doesn't make any invalid number pass.

Copy the new `src` folder over the old one and run `npm test`. If it passes, we can move on to the UI.

## User

I THINK THERE WILL BE AN OPTION IN THE SUBMISSION WHERE I HAVE TO GIVE THE CHAT LIK CAUSE I I ADD THIS IN PROJECT IT WILLL ASO GO IN THE REP AND THEN ANYONE CAN SEE THEM

## Claude

Let me check how chat sharing works before you decide what to put in the repo.

**Yes, with a public link, anyone who has it can read the chat.** If you put it in a public repo, treat the chat as public.

- **Don't add it to the README or any repo file.** If the submission form asks for a chat link, paste it only there.
- **If they don't ask for it, you don't have to create one.** Chats are private until you share them.
- **The link shows a snapshot.** It has the messages sent before you shared; later ones stay private unless you update it. [Files you attached aren't included](https://support.claude.com/en/articles/16762437).
- **You can turn it off** from the Share menu or Settings > Privacy. That stops the link, but can't remove copies or screenshots someone already made.

Before sharing, read through the chat once for anything personal. It does show that this is for your FileSure interview, and it includes my tips on what to say there.

If they ask for the chat, share the real one. Using AI isn't something to hide where it's allowed, so check their instructions on that. What will matter is that you can explain your decisions, and you made several good ones here: rejecting the missing hyphen, refusing rules without a source, and catching the `ABC-` bug yourself.

To share it, use the **Share** button at the top right. [Anthropic's help page](https://support.claude.com/en/articles/10593882-share-and-unshare-chats) has the steps. On a Team or Enterprise plan, you can't create a public link.

