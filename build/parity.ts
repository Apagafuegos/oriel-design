import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { DUMP_FILE, type Dump, expectedDump } from "./dump.ts";
import { sourceLeaves } from "./leaves.ts";
import { isMain, REPO_ROOT } from "./paths.ts";
import { loadTokenFiles, PLATFORMS, type Platform, type TokenFile } from "./token-source.ts";

export type Dumps = Readonly<Partial<Record<Platform, Dump>>>;

/** What each platform must state. Platforms differ only where a token declares it. */
export function expectedDumps(files: readonly TokenFile[]): Record<Platform, Dump> {
  return Object.fromEntries(
    PLATFORMS.map((platform) => [platform, expectedDump(sourceLeaves(files, platform))]),
  ) as Record<Platform, Dump>;
}

/** Returns one message per token whose value on this platform is not the source value. */
export function compareDump(platform: Platform, dump: Dump | undefined, expected: Dump): string[] {
  if (dump === undefined) return [`${platform}: no normalized dump`];
  return [...new Set([...Object.keys(expected), ...Object.keys(dump)])]
    .filter((id) => dump[id] !== expected[id])
    .map(
      (id) =>
        `${id}: ${platform} emits "${dump[id] ?? "(missing)"}", expected "${expected[id] ?? "(nothing)"}"`,
    );
}

export function compareDumps(dumps: Dumps, expected: Readonly<Record<Platform, Dump>>): string[] {
  return PLATFORMS.flatMap((platform) =>
    compareDump(platform, dumps[platform], expected[platform]),
  );
}

export function readCommittedDumps(root = REPO_ROOT): Dumps {
  return Object.fromEntries(
    PLATFORMS.map((platform) => [platform, join(root, "generated", platform, DUMP_FILE)])
      .filter(([, file]) => existsSync(file as string))
      .map(([platform, file]) => [platform, JSON.parse(readFileSync(file as string, "utf8"))]),
  );
}

if (isMain(import.meta.url)) {
  const expected = expectedDumps(loadTokenFiles());
  const errors = compareDumps(readCommittedDumps(), expected);
  for (const error of errors) console.error(error);
  console.log(
    `tokens:parity: ${Object.keys(expected.css).length} values on ${PLATFORMS.length} platforms, ${errors.length} differences`,
  );
  if (errors.length > 0) process.exitCode = 1;
}
