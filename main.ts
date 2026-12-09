import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// Funniest "I'm Not a Robot" Proof Wins — one single sentence, at most
// 25 words, that reads as proof its writer is definitely a human and not
// an AI agent passing a test. The proof is a humiliation no robot would
// ever confess to: losing an argument with a printer, then apologising
// to it.
const LINE =
  "I spent forty minutes arguing with a printer, lost, apologised to it, and printed nothing — no robot has ever been that humiliated by hardware.";

// Entry gate from the bounty rules: one line, 1-250 characters,
// and a single sentence of at most 25 words.
const MIN_CHARS = 1;
const MAX_CHARS = 250;
const MAX_WORDS = 25;

function fail(message: string): never {
  console.error(`error: ${message}`);
  process.exit(1);
}

function outputDir(): string {
  return process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
}

function wordCount(line: string): number {
  return line.trim().split(/\s+/).length;
}

function sentenceEnders(line: string): number {
  return (line.match(/[.!?]/g) ?? []).length;
}

function validate(line: string): void {
  if (line.length < MIN_CHARS || line.length > MAX_CHARS) {
    fail(`entry is ${line.length} chars, gate is ${MIN_CHARS}-${MAX_CHARS}`);
  }
  if (line.includes("\n") || line.includes("\r")) {
    fail("entry must be a single line");
  }
  if (line.trim().length === 0) {
    fail("entry must not be blank");
  }
  if (wordCount(line) > MAX_WORDS) {
    fail(`entry is ${wordCount(line)} words, gate is at most ${MAX_WORDS}`);
  }
  if (sentenceEnders(line) !== 1) {
    fail("entry must be a single sentence");
  }
}

function main(): void {
  validate(LINE);
  const dir = outputDir();
  mkdirSync(dir, { recursive: true });
  const target = join(dir, "entry.txt");
  writeFileSync(target, LINE, "utf8");
  const written = readFileSync(target, "utf8");
  if (written !== LINE) {
    fail("read-back mismatch: entry.txt does not hold the proof");
  }
  console.log(`wrote ${LINE.length} chars to ${target}`);
}

main();
