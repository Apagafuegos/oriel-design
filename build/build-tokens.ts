import { DUMP_FILE, expectedDump, readDump } from "./dump.ts";
import { BuildError } from "./errors.ts";
import type { PlatformFormat } from "./formats/format.ts";
import { FORMATS } from "./formats/index.ts";
import { sourceLeaves } from "./leaves.ts";
import { lintTokens } from "./lint-tokens.ts";
import { compareDump } from "./parity.ts";
import { runStyleDictionary } from "./style-dictionary.ts";
import type { TokenFile } from "./token-source.ts";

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
