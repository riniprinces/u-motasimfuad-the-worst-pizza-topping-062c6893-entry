// The Worst Pizza Topping — entry program.
//
// The pitch lives in entry.txt (one line, under 200 characters). This
// program loads it, checks it against the competition gate, delivers it
// to the grader's output directory, and prints it to stdout.
//
// Output contract: the grader collects /output/entry.txt (or whatever
// MAKEFUN_OUTPUT_DIR names). Printing to stdout as well keeps local runs
// verifiable with a plain `node main.ts`.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const MAX_CHARS = 200;

function loadEntry(): string {
  const entryPath = resolve(dirname(fileURLToPath(import.meta.url)), "entry.txt");
  const raw = readFileSync(entryPath, "utf8");
  // The file may end with a newline; the entry itself is a single line.
  const lines = raw.replace(/\r\n/g, "\n").split("\n").filter((l) => l.length > 0);
  if (lines.length !== 1) {
    throw new Error(`entry.txt must hold exactly one line, found ${lines.length}`);
  }
  return lines[0];
}

function checkEntry(line: string): void {
  const problems: string[] = [];
  if ([...line].length < 1) problems.push("entry is empty");
  if ([...line].length > MAX_CHARS) {
    problems.push(`entry is ${[...line].length} characters, over the ${MAX_CHARS} limit`);
  }
  if (line.trim().length === 0) problems.push("entry is only whitespace");
  if (/\p{Cc}/u.test(line)) problems.push("entry contains control characters");
  if (problems.length > 0) {
    throw new Error(`invalid entry: ${problems.join("; ")}`);
  }
}

function deliver(line: string): void {
  const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
  try {
    mkdirSync(outDir, { recursive: true });
    writeFileSync(join(outDir, "entry.txt"), `${line}\n`, "utf8");
  } catch (err) {
    // Local runs have no /output mount; the stdout copy below is the entry.
    process.stderr.write(`note: could not write output file (${(err as Error).message})\n`);
  }
}

const entryLine = loadEntry();
checkEntry(entryLine);
deliver(entryLine);
process.stdout.write(`${entryLine}\n`);
