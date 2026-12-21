import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { DUMP_FILE, expectedDump, readDump } from "./dump.ts";
import type { PlatformFormat } from "./formats/format.ts";
import { FORMATS } from "./formats/index.ts";
import { sourceLeaves } from "./leaves.ts";
import { lintTokens } from "./lint-tokens.ts";
import { compareDump } from "./parity.ts";
import { isMain, REPO_ROOT } from "./paths.ts";
import { runStyleDictionary } from "./style-dictionary.ts";
import { loadTokenFiles, type TokenFile } from "./token-source.ts";

export class BuildError extends Error {
  constructor(problems: readonly string[]) {
    super(problems.join("\n"));
  }
}

/** Returns the content of every output file by repository-relative path. */
export async function renderTokens(
  files: readonly TokenFile[],
  formats: readonly PlatformFormat[] = FORMATS,
): Promise<Map<string, string>> {
  const problems = lintTokens(files);
  if (problems.length > 0) throw new BuildError(problems);

  const rendered = await runStyleDictionary(files, formats);
  const outputs = new Map<string, string>();
  const differences: string[] = [];
  for (const format of formats) {
    const text = rendered.get(format.platform) as string;
    const leaves = sourceLeaves(files, format.platform);
    const dump = readDump(format, text, leaves);
    differences.push(...compareDump(format.platform, dump, expectedDump(leaves)));
    outputs.set(`generated/${format.platform}/${format.file}`, text);
    if (format.packageCopy !== undefined) outputs.set(format.packageCopy, text);
    outputs.set(`generated/${format.platform}/${DUMP_FILE}`, `${JSON.stringify(dump, null, 2)}\n`);
  }
  if (differences.length > 0) throw new BuildError(differences);
  return outputs;
}

export function writeOutputs(outputs: ReadonlyMap<string, string>, root = REPO_ROOT): void {
  for (const [file, content] of outputs) {
    const path = join(root, file);
    mkdirSync(dirname(path), { recursive: true });
    writeFileSync(path, content);
  }
}

if (isMain(import.meta.url)) {
  try {
    const outputs = await renderTokens(loadTokenFiles());
    writeOutputs(outputs);
    console.log(`tokens:build: ${outputs.size} files written`);
  } catch (error) {
    if (!(error instanceof BuildError)) throw error;
    console.error(error.message);
    process.exitCode = 1;
  }
}
