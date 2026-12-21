import type { Leaf, LeafType, LeafValues } from "../leaves.ts";
import type { Platform } from "../token-source.ts";

export type LiteralTable = { readonly [T in LeafType]: (value: LeafValues[T]) => string };

/**
 * Reads a literal back into its value, or returns undefined when it is not in the expected form.
 * Must not share code with the literal writer: it exists to catch that writer's mistakes.
 */
export type ParserTable = {
  readonly [T in LeafType]: (literal: string) => LeafValues[T] | undefined;
};

export interface PlatformFormat {
  readonly platform: Platform;
  /** Output path below `generated/<platform>/`. */
  readonly file: string;
  /** Package path that needs its own copy because the package manager cannot reach `generated/`. */
  readonly packageCopy?: string;
  readonly literals: LiteralTable;
  readonly parsers: ParserTable;
  render(leaves: readonly Leaf[], literal: (leaf: Leaf) => string): string;
  /** Where the rendered file defines the leaf: enclosing block names, then the entry name. */
  locations(leaf: Leaf): string[];
  /** First capture of the first match names a block. Tried on lines that open one. */
  readonly blockName: RegExp;
  /** Each captures an entry name and its literal from one line. */
  readonly entries: readonly RegExp[];
}

export const REGENERATE_COMMAND = "pnpm tokens:build";
export const HEADER_LINES = [
  "Do not edit. Generated from tokens/ by Style Dictionary.",
  `Change the token sources, then run \`${REGENERATE_COMMAND}\`.`,
];
export const LINE_COMMENT_HEADER = HEADER_LINES.map((line) => `// ${line}\n`).join("");

export function renderFormat(format: PlatformFormat, leaves: readonly Leaf[]): string {
  return format.render(leaves, (leaf) =>
    (format.literals[leaf.type] as (value: Leaf["value"]) => string)(leaf.value),
  );
}

/** Finds every `name = literal` entry of a rendered file, keyed by its location. */
export function readEntries(format: PlatformFormat, text: string): Map<string, string[]> {
  const found = new Map<string, string[]>();
  const blocks: string[] = [];
  for (const line of text.split("\n").map((raw) => raw.trim())) {
    if (/^[)}\]]/.test(line)) blocks.pop();
    if (/[({[]$/.test(line)) {
      blocks.push(format.blockName.exec(line)?.[1] ?? "?");
      continue;
    }
    for (const pattern of format.entries) {
      const [, name, literal] = pattern.exec(line) ?? [];
      if (name === undefined || literal === undefined) continue;
      const location = [...blocks, name].join("/");
      found.set(location, [...(found.get(location) ?? []), literal]);
      break;
    }
  }
  return found;
}

/** Leaves of one group, in source order. */
export function inGroup(leaves: readonly Leaf[], group: string, scope?: Leaf["scope"]): Leaf[] {
  return leaves.filter((leaf) => leaf.group === group && leaf.scope === scope);
}

/** Groups without a run-time variant, in source order. */
export function plainGroups(leaves: readonly Leaf[]): string[] {
  return [...new Set(leaves.filter((leaf) => leaf.scope === undefined).map((leaf) => leaf.group))];
}

/** Leaves of `typography`, keyed by text style name. */
export function textStyles(leaves: readonly Leaf[]): Map<string, Leaf[]> {
  return Map.groupBy(inGroup(leaves, "typography"), (leaf) => leaf.path[0] as string);
}

export const indent = (lines: readonly string[], depth = 1): string =>
  lines.map((line) => (line === "" ? "\n" : `${"    ".repeat(depth)}${line}\n`)).join("");

const capitalize = (word: string) => word.charAt(0).toUpperCase() + word.slice(1);
export const camel = (path: readonly string[]) =>
  path.map((word, index) => (index === 0 ? word : capitalize(word))).join("");
export const pascal = (path: readonly string[]) => path.map(capitalize).join("");
const words = (path: readonly string[], separator: string) =>
  path.map((word) => word.replace(/[A-Z]/g, (c) => separator + c.toLowerCase())).join(separator);
export const kebab = (path: readonly string[]) => words(path, "-");
export const snake = (path: readonly string[]) => words(path, "_");

/** Applies a pattern and converts its captures when it matches the whole literal. */
export function parseWith<T>(
  pattern: RegExp,
  convert: (...captures: string[]) => T,
): (literal: string) => T | undefined {
  return (literal) => {
    const match = pattern.exec(literal);
    return match === null ? undefined : convert(...match.slice(1));
  };
}

/** `0xRRGGBBAA` digits to the source notation, which omits an opaque alpha. */
export function hexColor(rgba: string): string {
  const hex = `#${rgba.toLowerCase()}`;
  return hex.length === 9 && hex.endsWith("ff") ? hex.slice(0, 7) : hex;
}

/** `#rrggbb[aa]` to eight digits. */
export const rgbaDigits = (hex: string) => hex.slice(1).padEnd(8, "f");
