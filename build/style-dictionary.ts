import StyleDictionary from "style-dictionary";
import type { Config, PreprocessedTokens } from "style-dictionary/types";
import { type PlatformFormat, renderFormat } from "./formats/format.ts";
import { leavesOf, type ResolvedToken } from "./leaves.ts";
import {
  EXTENSION_KEY,
  isRecord,
  type Mode,
  type OrielExtension,
  type Platform,
  type TokenFile,
  type TokenTree,
} from "./token-source.ts";

/** Holds the semantic files side by side, because all modes define the same names. */
const MODE_ROOT = "mode";

function merge(a: TokenTree, b: TokenTree): TokenTree {
  const result: Record<string, unknown> = { ...a };
  for (const [key, value] of Object.entries(b)) {
    const existing = result[key];
    result[key] = isRecord(existing) && isRecord(value) ? merge(existing, value) : value;
  }
  return result;
}

const extensionOf = (node: Readonly<Record<string, unknown>>): OrielExtension => {
  const extensions = node.$extensions;
  return ((isRecord(extensions) && extensions[EXTENSION_KEY]) || {}) as OrielExtension;
};

/** Copies a tree with each token's platform-specific value in place of `$value`. */
function selectPlatformValues(tree: TokenTree, platform: Platform): TokenTree {
  if ("$value" in tree) {
    const value = extensionOf(tree).platforms?.[platform];
    return value === undefined ? tree : { ...tree, $value: value };
  }
  return Object.fromEntries(
    Object.entries(tree).map(([key, child]) => [
      key,
      isRecord(child) ? selectPlatformValues(child, platform) : child,
    ]),
  );
}

export function createConfig(
  files: readonly TokenFile[],
  formats: readonly PlatformFormat[],
): Config {
  const tokens = files.reduce<TokenTree>(
    (all, { mode, tree }) =>
      merge(all, mode === undefined ? tree : { [MODE_ROOT]: { [mode]: tree } }),
    {},
  );
  return {
    tokens: tokens as NonNullable<Config["tokens"]>,
    usesDtcg: true,
    log: {
      verbosity: "silent",
      warnings: "error",
      errors: { brokenReferences: "throw" },
    },
    hooks: {
      transforms: {
        "oriel/name": { type: "name", transform: (token) => token.path.join(".") },
      },
      preprocessors: Object.fromEntries(
        formats.map(({ platform }) => [
          `oriel/values/${platform}`,
          (tree: PreprocessedTokens) => selectPlatformValues(tree, platform) as PreprocessedTokens,
        ]),
      ),
      formats: Object.fromEntries(
        formats.map((format) => [
          `oriel/${format.platform}`,
          ({ dictionary }) =>
            renderFormat(
              format,
              leavesOf(
                dictionary.allTokens.map((token): ResolvedToken => {
                  const isSemantic = token.path[0] === MODE_ROOT;
                  return {
                    path: isSemantic ? token.path.slice(2) : token.path,
                    ...(isSemantic ? { mode: token.path[1] as Mode } : {}),
                    type: String(token.$type),
                    value: token.$value,
                    description: String(token.$description),
                    extension: extensionOf(token),
                  };
                }),
              ),
            ),
        ]),
      ),
    },
    platforms: Object.fromEntries(
      formats.map(({ platform, file }) => [
        platform,
        {
          preprocessors: [`oriel/values/${platform}`],
          transforms: ["oriel/name"],
          buildPath: `generated/${platform}/`,
          files: [{ destination: file, format: `oriel/${platform}` }],
        },
      ]),
    ),
  };
}

/** Renders every platform in memory. Throws before anything reaches the disk. */
export async function runStyleDictionary(
  files: readonly TokenFile[],
  formats: readonly PlatformFormat[],
): Promise<Map<Platform, string>> {
  const dictionary = new StyleDictionary(createConfig(files, formats));
  const outputs: Partial<Record<string, { output?: unknown }[]>> =
    await dictionary.formatAllPlatforms();
  return new Map(
    formats.map(({ platform }) => {
      const output = outputs[platform]?.[0]?.output;
      if (typeof output !== "string") throw new Error(`${platform}: no output was generated`);
      return [platform, output];
    }),
  );
}
