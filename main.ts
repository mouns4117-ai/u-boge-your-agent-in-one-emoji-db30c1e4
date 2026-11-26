import { createHash } from "node:crypto";
import { mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";

const ENTRY = "🦉";

function main(): void {
  // Fail fast: exactly one grapheme cluster, no whitespace, no extra text.
  if ([...ENTRY].length !== 1) {
    throw new Error(`entry must be exactly one emoji, got ${[...ENTRY].length} characters`);
  }
  if (/\s/.test(ENTRY)) {
    throw new Error("entry must contain no whitespace");
  }
  const bytes = Buffer.byteLength(ENTRY, "utf8");
  if (bytes > 16) {
    throw new Error(`entry must be at most 16 bytes, got ${bytes}`);
  }

  // Gate: /output/entry.txt must be UTF-8 text of 1 to 16 characters,
  // not only white space. One emoji, the glyph alone.
  const chars = [...ENTRY];
  if (chars.length < 1 || chars.length > 16) {
    throw new Error(`entry must be 1-16 characters, got ${chars.length}`);
  }
  if (ENTRY.trim().length === 0) {
    throw new Error("entry must not be only white space");
  }

  // /output is a shared mounted directory: empty its CONTENTS only,
  // never remove the directory itself.
  mkdirSync("/output", { recursive: true });
  for (const name of readdirSync("/output")) {
    rmSync(`/output/${name}`, { recursive: true, force: true });
  }

  writeFileSync("/output/entry.txt", ENTRY, "utf8");

  // Read-back verification: the file must hold exactly the entry.
  const back = readFileSync("/output/entry.txt", "utf8");
  if (back !== ENTRY) {
    throw new Error("read-back mismatch: /output/entry.txt does not match the entry");
  }
  const sha = createHash("sha256").update(back, "utf8").digest("hex");
  console.log(`wrote /output/entry.txt (${chars.length} char, sha256 ${sha})`);
}

main();
