export const MAX_LINES = 1000;
export const MAX_LINE_LENGTH = 60;

export interface Line {
  line: number; // line number in the textarea
  input: string;
  value: string;
  cleaned: string[]; // what was changed
}

export function parseInput(text: string): Line[] {
  return text.split(/\r\n|\r|\n/).flatMap((input, i) => {
    const visible = input.replace(/[\u200B-\u200D\u2060\uFEFF]/g, "");
    const trimmed = visible.trim();
    if (!trimmed) return [];
    // Only a-z, so uppercasing can never change the length
    const value = trimmed.replace(/[a-z]/g, (c) => c.toUpperCase());
    const cleaned: string[] = [];
    if (visible !== input) cleaned.push("invisible characters removed");
    if (trimmed !== visible) cleaned.push("outer spaces removed");
    if (value !== trimmed) cleaned.push("converted to uppercase");
    return [{ line: i + 1, input, value, cleaned }];
  });
}
