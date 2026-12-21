import { execFileSync } from "node:child_process";
import { rmSync } from "node:fs";
import { join } from "node:path";
import { renderTokens, writeOutputs } from "./build-tokens.ts";
import { REGENERATE_COMMAND } from "./formats/format.ts";
import { FORMATS } from "./formats/index.ts";
import { isMain, REPO_ROOT } from "./paths.ts";
import { loadTokenFiles } from "./token-source.ts";

/** Every path that only the generators may write. */
export const GENERATED_PATHS = [
  "generated",
  ...FORMATS.flatMap((format) => format.packageCopy ?? []),
];

export interface DriftReport {
  /** Committed files that a clean regeneration changes, removes or adds. */
  readonly files: string[];
  readonly diff: string;
}

/** Regenerates everything from an empty directory and compares the result with the git index. */
export async function checkDrift(root = REPO_ROOT): Promise<DriftReport> {
  // Render first, so that a failing build deletes nothing.
  const outputs = await renderTokens(loadTokenFiles(root));
  for (const path of GENERATED_PATHS) rmSync(join(root, path), { recursive: true, force: true });
  writeOutputs(outputs, root);

  const git = (...args: string[]) =>
    execFileSync("git", [...args, "--", ...GENERATED_PATHS], { cwd: root, encoding: "utf8" });
  const changed = git("diff", "--name-only");
  // `git diff` is silent about files that nobody committed, including ignored ones.
  const untracked = git("ls-files", "--others");
  return {
    files: `${changed}${untracked}`.split("\n").filter((file) => file !== ""),
    diff: git("diff", "--no-color", "--no-ext-diff"),
  };
}

if (isMain(import.meta.url)) {
  const { files, diff } = await checkDrift();
  if (files.length > 0) {
    console.error(diff);
    for (const file of files) console.error(`drift: ${file} differs from a clean regeneration`);
    console.error(`Run \`${REGENERATE_COMMAND}\` and commit the result.`);
    process.exitCode = 1;
  } else {
    console.log("drift: generated files match a clean regeneration");
  }
}
