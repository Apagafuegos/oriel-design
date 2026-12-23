import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { parseArgs } from "node:util";
import { isMain } from "../paths.ts";
import { MANIFEST, renderChecksums } from "./checksums.ts";
import { packageRelease } from "./package.ts";
import { checkTag, dryRunTag, releasedTags } from "./semver-check.ts";

/**
 * Builds a release into `--out`. A dry run builds the same files in a temporary directory and may
 * leave out the Android package when there is no Android SDK.
 */
function main(): void {
  const { values } = parseArgs({
    options: {
      tag: { type: "string" },
      out: { type: "string" },
      "dry-run": { type: "boolean", default: false },
    },
  });
  const dryRun = values["dry-run"];
  const tag = values.tag ?? (dryRun ? dryRunTag(releasedTags()) : "");
  const { errors } = checkTag(tag);
  if (errors.length > 0) {
    for (const error of errors) console.error(error);
    process.exitCode = 1;
    return;
  }
  if (!dryRun && values.out === undefined) throw new Error("--out is required");
  const out = values.out ?? mkdtempSync(join(tmpdir(), "oriel-design-dry-run-"));
  const android = !dryRun || process.env.ANDROID_HOME !== undefined;
  try {
    packageRelease({ version: tag.slice(1), out, android });
    const manifest = renderChecksums(out);
    writeFileSync(join(out, MANIFEST), manifest);
    process.stdout.write(manifest);
    if (!android)
      console.log("release: skipped the Android package, because ANDROID_HOME is not set");
    console.log(`release: ${tag} ${dryRun ? "can be built" : `built in ${out}`}`);
  } finally {
    if (dryRun && values.out === undefined) rmSync(out, { recursive: true, force: true });
  }
}

if (isMain(import.meta.url)) main();
