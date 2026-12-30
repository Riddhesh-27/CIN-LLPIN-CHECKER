import { describe, expect, it } from "vitest";
import { checkInput } from "../lib/check";
import { COMPANY_TYPES, STATE_CODES } from "../lib/codes";
import { currentYearInIndia } from "../lib/validateCin";

const CIN = "L17110MH1973PLC019786";
const one = (text: string) => checkInput(text, 2026).results[0];
const codes = (text: string) => one(text).errors.map((e) => e.code);
const cin = (state = "MH", year = "1973", type = "PLC") => `U17110${state}${year}${type}019786`;

describe("valid input", () => {
  it("decodes a CIN", () => {
    expect(one(CIN)).toMatchObject({
      valid: true, kind: "CIN",
      details: { entity: "Company", listingStatus: "Listed", state: "Maharashtra",
        incorporationYear: "1973", companyType: "Public limited company" },
    });
  });
  it("describes an LLPIN without guessing", () => {
    expect(one("AAA-1234").details).toMatchObject({
      entity: "Limited Liability Partnership", listingStatus: "Not applicable",
      state: "Cannot be extracted from the LLPIN",
    });
  });
  it.each(Object.keys(STATE_CODES))("accepts state %s", (s) => expect(one(cin(s)).valid).toBe(true));
  it.each(Object.keys(COMPANY_TYPES))("accepts type %s", (t) => expect(one(cin("MH", "1973", t)).valid).toBe(true));
  it("accepts lowercase and outer spaces with a note", () => {
    const r = one(`  ${CIN.toLowerCase()}  `);
    expect(r).toMatchObject({ valid: true, value: CIN });
    expect(r.notes[0].code).toBe("cleaned");
  });
});

describe("invalid CIN", () => {
  it.each([
    ["X17110MH1973PLC019786", ["listing"]],
    ["X17110ZZ2090ABC019786", ["listing", "state", "year", "type"]],
    ["XABCDEZZ0000ABCABCDEF", ["listing", "industry", "state", "year", "type", "serial"]],
    [CIN.slice(0, -1), ["length"]],
    [`X${CIN}`.slice(0, 22), ["listing", "length"]],
    ["L17110", ["length"]],
    ["L17110-MH1973PLC019786", ["symbols"]],
    ["L17110 ZZ1973PLC019786", ["symbols", "state"]],
    [cin("MH", "0000"), ["year"]],
    [cin("MH", "2027"), ["year"]],
    [cin("constructor".slice(0, 2)), ["state"]],
  ])("%s", (input, expected) => expect(codes(input)).toEqual(expected));

  it("hides details and suggests without applying", () => {
    const r = one("L1711OMH1973PLC019786");
    expect(r).toMatchObject({ valid: false, suggestion: CIN });
    expect(r.details).toBeUndefined();
  });
});

describe("year handling", () => {
  it("accepts the maximum year and follows it forward", () => {
    expect(one(cin("MH", "2026")).valid).toBe(true);
    expect(checkInput(cin("MH", "2027"), 2027).results[0].valid).toBe(true);
  });
  it("uses the year in India", () => {
    expect(currentYearInIndia(new Date("2026-12-31T20:00:00Z"))).toBe(2027);
  });
  it("only notes an early year", () => {
    expect(one(cin("MH", "1800"))).toMatchObject({ valid: true, notes: [{ code: "old-year" }] });
  });
});

describe("invalid LLPIN", () => {
  it.each([
    ["AAA1234", ["hyphen-missing", "format"]],
    ["AB1-12A", ["letters", "digits", "format"]],
    ["AA-12345", ["letters", "digits", "format"]],
    ["AA123", ["hyphen-missing", "length", "letters", "digits", "format"]],
    ["AAA–1234", ["dash", "format"]],
    ["AAA - 1234", ["space", "format"]],
    ["AAA--1234", ["hyphen-extra", "format"]],
  ])("%s", (input, expected) => expect(codes(input)).toEqual(expected));

  it("suggests the hyphen", () => {
    expect(one("AAA1234")).toMatchObject({ valid: false, suggestion: "AAA-1234" });
  });
});

describe("whole input", () => {
  it("rejects empty input", () => expect(checkInput(" \n\n ").error).toBeDefined());
  it("handles mixed input, blank lines and duplicates", () => {
    const { results } = checkInput(`${CIN}\r\n\r\nAAA-1234\n${CIN.toLowerCase()}\nhello`, 2026);
    expect(results.map((r) => r.kind)).toEqual(["CIN", "LLPIN", "CIN", "UNKNOWN"]);
    expect(results.map((r) => r.line)).toEqual([1, 3, 4, 5]);
    expect(results[2].duplicateOfLine).toBe(1);
  });
  it("flags two identifiers on a line", () => expect(codes(`${CIN}, AAA-1234`)).toEqual(["multiple"]));
  it("flags two CINs with wrong listing codes", () => {
    const bad = "X17110MH1973PLC019786";
    expect(codes(`${bad} ${bad}`)).toEqual(["multiple"]);
  });
  it("flags a very long line", () => expect(codes("A".repeat(10000))).toEqual(["too-long"]));
  it("limits the number of lines", () => {
    expect(checkInput(Array(1001).fill(CIN).join("\n")).error).toContain("1001");
  });
});

describe("detecting malformed identifiers", () => {
  it.each([
    ["ABC-", "LLPIN", ["digits", "format"]],
    ["-1234", "LLPIN", ["letters", "format"]],
    ["ABC–", "LLPIN", ["dash", "digits", "format"]],
    ["ABC-1234567890", "LLPIN", ["digits", "format"]],
    ["XABCDEZZABCDABCABCDEF", "CIN", ["listing", "industry", "state", "year", "type", "serial"]],
    ["X17110MH1973", "CIN", ["listing", "length"]],
    ["LI7110MH1973", "CIN", ["length"]],
    ["CIN: L17110MH1973PLC019786", "CIN", ["label"]],
    ["LLPIN: AAA1234", "LLPIN", ["label", "hyphen-missing", "format"]],
  ])("%s", (input, kind, expected) => {
    expect(one(input).kind).toBe(kind);
    expect(codes(input)).toEqual(expected);
  });

  it("says which part is missing", () => {
    expect(one("ABC-").errors[0].message).toBe("The 4 digits after the hyphen are missing.");
  });
  it("keeps CIN-lettered LLPINs valid", () => expect(one("CIN-1234").valid).toBe(true));
  it("suggests the number without its label", () => {
    expect(one(`CIN: ${CIN}`)).toMatchObject({ valid: false, suggestion: CIN });
  });

  it.each([
    "hello", "ABC", "1234", "NON-PROFIT", "the-end", "internationalization",
    "123456789012345678901", "Invoice number 12345 dated", "Flat 12, MG Road, Pune 411001",
  ])("does not guess for %s", (input) => expect(one(input).kind).toBe("UNKNOWN"));
});
