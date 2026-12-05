import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// The letter in four beats, each one doing a job the judge's brief
// asks for: the address, the grievance, the last day with a
// handover, and the new life. The clock stays in its own voice
// throughout and treats quitting as a serious professional act.
const SEGMENTS = {
  address: "Dear Marcus, I quit:",
  grievance: "my 6:47 alarm has been snoozed 1,214 times,",
  handover: "so Friday is my last day \u2014 the radio takes the morning shift,",
  newLife: "and I am moving in with the socks, who at least let a clock sleep.",
} as const;

type SegmentKey = keyof typeof SEGMENTS;

// The order the beats are spoken in, kept apart from the text so
// the sequence can be rearranged without touching the words.
const ORDER: SegmentKey[] = ["address", "grievance", "handover", "newLife"];

function assemble(segments: typeof SEGMENTS, order: SegmentKey[]): string {
  return order.map((key) => segments[key]).join(" ");
}

// The gate: 1 to 199 characters, a single line, no control
// characters, and more than white space. Each rule names its own
// failure so a bad entry says exactly what is wrong with it.
const MAX_CHARS = 199;

type Rule = {
  name: string;
  fails: (text: string) => boolean;
  message: (text: string) => string;
};

const RULES: Rule[] = [
  {
    name: "length",
    fails: (text) => text.length < 1 || text.length > MAX_CHARS,
    message: (text) => `length ${text.length}, must be 1-${MAX_CHARS}`,
  },
  {
    name: "single-line",
    fails: (text) => text.includes("\n") || text.includes("\r"),
    message: () => "must be a single line",
  },
  {
    name: "no-control-chars",
    fails: (text) => [...text].some((ch) => ch.charCodeAt(0) < 0x20),
    message: () => "must not contain control characters",
  },
  {
    name: "not-blank",
    fails: (text) => text.trim().length === 0,
    message: () => "must not be only white space",
  },
];

function gate(text: string): string {
  const problems = RULES.filter((rule) => rule.fails(text)).map((rule) =>
    rule.message(text),
  );
  if (problems.length > 0) {
    throw new Error(`invalid entry: ${problems.join("; ")}`);
  }
  return text;
}

// The grader hands the program its output directory; default to
// the harness path when it does not.
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

const entry = gate(assemble(SEGMENTS, ORDER));
mkdirSync(outputDir, { recursive: true });
writeFileSync(join(outputDir, "entry.txt"), entry, "utf8");
