import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { renderTokens } from "./build-tokens.ts";
import { BuildError } from "./errors.ts";
import { FORMATS } from "./formats/index.ts";
import { I18N_OWNS, renderI18n } from "./i18n/index.ts";
import { APPLE_ICONS, DRAWABLES, ICON_LICENSES, RUST_ICONS, renderIcons } from "./icons/index.ts";
import { LEXICON_OWNS, renderLexicon } from "./lexicon/compile.ts";
import { isMain, REPO_ROOT } from "./paths.ts";
import { loadTokenFiles } from "./token-source.ts";

export interface Generator {
  readonly name: string;
  /** Files and directories that only this generator writes. A build replaces them completely. */
  readonly owns: readonly string[];
  /** Content of every output file by repository-relative path. */
  render(root: string): Promise<Map<string, string>> | Map<string, string>;
}

export const GENERATORS: readonly Generator[] = [
  {
    name: "tokens",
    owns: FORMATS.flatMap(({ platform, packageCopy }) => [
      `generated/${platform}`,
      ...(packageCopy === undefined ? [] : [packageCopy]),
    ]),
    render: (root) => renderTokens(loadTokenFiles(root)),
  },
  {
    name: "icons",
    owns: ["generated/icons", DRAWABLES, APPLE_ICONS, RUST_ICONS, ...ICON_LICENSES],
    render: renderIcons,
  },
  { name: "i18n", owns: I18N_OWNS, render: renderI18n },
  { name: "lexicon", owns: LEXICON_OWNS, render: renderLexicon },
];

export const REGENERATE_COMMAND = "pnpm build";

/** Renders before it deletes anything, so a refused input leaves the committed output alone. */
export async function generate(
  generators: readonly Generator[] = GENERATORS,
  root = REPO_ROOT,
): Promise<string[]> {
  const outputs = new Map<string, string>();
  for (const { name, owns, render } of generators) {
    for (const [path, content] of await render(root)) {
      if (!owns.some((owned) => path === owned || path.startsWith(`${owned}/`))) {
        throw new Error(`generator "${name}" does not own ${path}`);
      }
      outputs.set(path, content);
    }
  }
  for (const path of generators.flatMap(({ owns }) => owns)) {
    rmSync(join(root, path), { recursive: true, force: true });
  }
  for (const [file, content] of outputs) {
    const path = join(root, file);
    mkdirSync(dirname(path), { recursive: true });
    writeFileSync(path, content);
  }
  return [...outputs.keys()];
}

if (isMain(import.meta.url)) {
  const names = process.argv.slice(2);
  const unknown = names.filter((name) => !GENERATORS.some((generator) => generator.name === name));
  if (unknown.length > 0) throw new Error(`unknown generator: ${unknown.join(", ")}`);
  const selected = GENERATORS.filter(({ name }) => names.length === 0 || names.includes(name));
  try {
    const files = await generate(selected);
    console.log(`${selected.map(({ name }) => name).join(", ")}: ${files.length} files written`);
  } catch (error) {
    if (!(error instanceof BuildError)) throw error;
    console.error(error.message);
    process.exitCode = 1;
  }
}
