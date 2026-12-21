import { execFileSync } from "node:child_process";
import { rmSync } from "node:fs";
import { join } from "node:path";
import { GENERATORS, generate, REGENERATE_COMMAND } from "./generate.ts";
import { isMain, REPO_ROOT } from "./paths.ts";

/** Every path that only the generators may write. */
export const GENERATED_PATHS = [
  "generated",
  ...GENERATORS.flatMap(({ owns }) => owns).filter((path) => !path.startsWith("generated/")),
];

export interface DriftReport {
  /** Committed files that a clean regeneration changes, removes or adds. */
  readonly files: string[];
  readonly diff: string;
}

/** Regenerates everything from an empty directory and compares the result with the git index. */
export async function checkDrift(root = REPO_ROOT): Promise<DriftReport> {
  const written = new Set(await generate(GENERATORS, root));
  const git = (...args: string[]) =>
    execFileSync("git", [...args, "--", ...GENERATED_PATHS], {
      cwd: root,
      encoding: "utf8",
      maxBuffer: 64 * 1024 * 1024,
    });
  // No generator owns `generated/` itself, so files left there by nobody are removed here.
  const present = git("ls-files", "--cached", "--others").split("\n").filter(Boolean);
  for (const file of present) if (!written.has(file)) rmSync(join(root, file), { force: true });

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
