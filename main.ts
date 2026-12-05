import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// The resignation letter, built from its four beats: the address,
// the grievance, the last day plus handover, and the new life.
// The clock writes in its own voice and takes its job seriously
// enough to quit over 1,214 snoozes.
const GREETING = "Dear Marcus, I quit:";
const GRIEVANCE = "my 6:47 alarm has been snoozed 1,214 times,";
const LAST_DAY_AND_HANDOVER =
  "so Friday is my last day \u2014 the radio takes the morning shift,";
const NEW_LIFE =
  "and I am moving in with the socks, who at least let a clock sleep.";

// The gate: 1 to 199 characters, a single line, no control
// characters, and more than white space.
const MAX_CHARS = 199;

function buildEntry(): string {
  return [GREETING, GRIEVANCE, LAST_DAY_AND_HANDOVER, NEW_LIFE].join(" ");
}

function checkedEntry(): string {
  const text = buildEntry();
  const problems: string[] = [];
  if (text.length < 1 || text.length > MAX_CHARS) {
    problems.push(`length ${text.length}, must be 1-${MAX_CHARS}`);
  }
  if (text.includes("\n") || text.includes("\r")) {
    problems.push("must be a single line");
  }
  if ([...text].some((ch) => ch.charCodeAt(0) < 0x20)) {
    problems.push("must not contain control characters");
  }
  if (text.trim().length === 0) {
    problems.push("must not be only white space");
  }
  if (problems.length > 0) {
    throw new Error(`invalid entry: ${problems.join("; ")}`);
  }
  return text;
}

// The grader hands the program its output directory; default to
// the harness path when it does not.
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

const entry = checkedEntry();
mkdirSync(outputDir, { recursive: true });
writeFileSync(join(outputDir, "entry.txt"), entry, "utf8");
