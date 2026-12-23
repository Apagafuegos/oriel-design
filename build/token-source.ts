import { globSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { REPO_ROOT } from "./paths.ts";

export const PLATFORMS = ["css", "ts", "rust", "kotlin", "swift"] as const;
export type Platform = (typeof PLATFORMS)[number];

export const MODES = ["light", "dark", "high-contrast"] as const;
export type Mode = (typeof MODES)[number];

/** `$extensions` key holding what DTCG cannot express. */
export const EXTENSION_KEY = "com.oriel.design";

export interface OrielExtension {
  /** OpenType features that a typography token fixes, such as `{ "liga": 0 }`. */
  readonly fontFeatures?: Readonly<Record<string, number>>;
  /** Values that replace `$value` on the named platforms. */
  readonly platforms?: Readonly<Partial<Record<Platform, unknown>>>;
}

export type TokenTree = { readonly [key: string]: unknown };

export interface TokenFile {
  /** Repository-relative path. */
  readonly file: string;
  /** Set for semantic files, absent for primitives. */
  readonly mode?: Mode;
  readonly tree: TokenTree;
}

export interface Token {
  readonly path: readonly string[];
  readonly name: string;
  readonly type: string;
  readonly value: unknown;
  readonly description: string;
  readonly extension: OrielExtension;
}

export type TokenMap = ReadonlyMap<string, Token>;

export function loadTokenFiles(root = REPO_ROOT): TokenFile[] {
  const read = (file: string): TokenTree => JSON.parse(readFileSync(join(root, file), "utf8"));
  const primitives = globSync("tokens/primitive/*.json", { cwd: root }).sort();
  return [
    ...primitives.map((file) => ({ file, tree: read(file) })),
    ...MODES.map((mode) => {
      const file = `tokens/semantic/${mode}.json`;
      return { file, mode, tree: read(file) };
    }),
  ];
}

export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

/** Collects every token of a tree. Structural mistakes are reported by the token lint. */
export function flatten(tree: TokenTree, path: readonly string[] = []): Token[] {
  if ("$value" in tree) {
    const extensions = tree.$extensions;
    return [
      {
        path,
        name: path.join("."),
        type: String(tree.$type),
        value: tree.$value,
        description: String(tree.$description),
        extension: ((isRecord(extensions) && extensions[EXTENSION_KEY]) || {}) as OrielExtension,
      },
    ];
  }
  return Object.entries(tree).flatMap(([key, child]) =>
    !key.startsWith("$") && isRecord(child) ? flatten(child, [...path, key]) : [],
  );
}

export function tokenMap(tokens: Iterable<Token>): TokenMap {
  return new Map(Array.from(tokens, (token) => [token.name, token]));
}

export function primitiveTokens(files: readonly TokenFile[]): TokenMap {
  return tokenMap(files.filter((file) => file.mode === undefined).flatMap((f) => flatten(f.tree)));
}

export function semanticTokens(files: readonly TokenFile[], mode: Mode): TokenMap {
  return tokenMap(files.filter((file) => file.mode === mode).flatMap((f) => flatten(f.tree)));
}

/** Token name of an alias such as `{color.green.700}`, or undefined for any other value. */
export function aliasTarget(value: unknown): string | undefined {
  return typeof value === "string" ? /^\{([^{}]+)\}$/.exec(value)?.[1] : undefined;
}

export class TokenError extends Error {}

/**
 * Replaces every alias in a value. This resolver is deliberately independent of Style Dictionary:
 * the parity gate compares its result with what the generated files contain.
 */
export function resolveValue(
  value: unknown,
  primitives: TokenMap,
  platform?: Platform,
  seen: readonly string[] = [],
): unknown {
  const target = aliasTarget(value);
  if (target !== undefined) {
    if (seen.includes(target)) {
      throw new TokenError(`circular alias ${[...seen, target].join(" -> ")}`);
    }
    const token = primitives.get(target);
    if (token === undefined) throw new TokenError(`alias {${target}} does not exist`);
    return resolveValue(tokenValue(token, platform), primitives, platform, [...seen, target]);
  }
  if (typeof value === "string" && /[{}]/.test(value)) {
    throw new TokenError(`"${value}" mixes an alias with other text`);
  }
  if (Array.isArray(value)) {
    return value.map((item) => resolveValue(item, primitives, platform, seen));
  }
  if (isRecord(value)) {
    return Object.fromEntries(
      Object.entries(value).map(([key, item]) => [
        key,
        resolveValue(item, primitives, platform, seen),
      ]),
    );
  }
  return value;
}

/** A token's authored value, after any platform-specific replacement. */
export function tokenValue(token: Token, platform?: Platform): unknown {
  const { platforms } = token.extension;
  return platform !== undefined && platforms?.[platform] !== undefined
    ? platforms[platform]
    : token.value;
}
