import { createHash } from "node:crypto";
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { isMain } from "../paths.ts";

export const MANIFEST = "SHA256SUMS";

/** One line per file in the format of `sha256sum`, sorted by name. */
export function renderChecksums(directory: string): string {
  const files = readdirSync(directory, { withFileTypes: true }).filter(
    ({ name }) => name !== MANIFEST,
  );
  if (files.length === 0) throw new Error(`${directory} has no files`);
  return files
    .map((entry) => {
      if (!entry.isFile()) throw new Error(`${entry.name} is not a file`);
      return entry.name;
    })
    .sort()
    .map((name) => {
      const hash = createHash("sha256").update(readFileSync(join(directory, name)));
      return `${hash.digest("hex")}  ${name}\n`;
    })
    .join("");
}

if (isMain(import.meta.url)) {
  const [directory] = process.argv.slice(2);
  if (directory === undefined) throw new Error("usage: checksums.ts <directory>");
  const manifest = renderChecksums(directory);
  writeFileSync(join(directory, MANIFEST), manifest);
  process.stdout.write(manifest);
}
