import type { FieldKind } from "../../lexicon/reference/types.ts";
import { hostError } from "./frames.ts";

export interface Quirk {
  readonly id: string;
  readonly site: string;
  readonly path?: string;
  readonly fields?: readonly { readonly selector: string; readonly kind: FieldKind }[];
  readonly ignore?: readonly string[];
  readonly fixture: string;
  readonly issue: string;
}
export interface QuirkFile {
  readonly schemaVersion: 1;
  readonly quirks: readonly Quirk[];
}

export const MAX_PATH_LENGTH = 200;
/** Two repetitions cost at most the square of the path's length. */
const MAX_REPETITIONS = 2;
/** Every optional part and alternative multiplies the number of ways to match. */
const MAX_CHOICES = 16;

/** One atom of a pattern: an escape, a character class, a group bracket or a single character. */
const ATOM =
  /\\(?:[pP]\{[^}]*\}|u\{[^}]*\}|u[\da-fA-F]{4}|x[\da-fA-F]{2}|.)|\[(?:\\.|[^\]\\])*\]|\(\?:|\(|[\s\S]/uy;
const QUANTIFIER = /(?:[*+?]|\{\d+(?:,\d*)?\})\??/y;

/**
 * Reports why a path pattern could need exponential time, or undefined when it cannot. The check is
 * stricter than necessary, so that it stays easy to verify: only single characters repeat, and only
 * twice per pattern.
 */
export function pathError(path: string): string | undefined {
  if (path.length > MAX_PATH_LENGTH) return `is longer than ${MAX_PATH_LENGTH} characters`;
  try {
    new RegExp(path, "u");
  } catch (error) {
    return (error as Error).message;
  }
  let repetitions = 0;
  let choices = 1;
  for (let index = 0; index < path.length; ) {
    ATOM.lastIndex = index;
    const atom = (ATOM.exec(path) as RegExpExecArray)[0];
    index += atom.length;
    if (/^\\[1-9k]/.test(atom)) return "uses a backreference";
    if (atom === "(" && path[index] === "?") return "uses a lookaround or a named group";
    if (atom === "|") choices *= 2;

    QUANTIFIER.lastIndex = index;
    const quantifier = QUANTIFIER.exec(path)?.[0];
    if (quantifier === undefined) continue;
    index += quantifier.length;
    if (quantifier.startsWith("?")) choices *= 2;
    else if (atom === ")") return "repeats a group";
    else if (!/^\{\d+\}/.test(quantifier)) repetitions += 1;
  }
  if (repetitions > MAX_REPETITIONS) return `has more than ${MAX_REPETITIONS} repetitions`;
  if (choices > MAX_CHOICES) return "has too many alternatives and optional parts";
  return undefined;
}

/** Checks what the schema cannot. The schema already rejects unknown properties, and with them code. */
export function checkQuirks({ quirks }: QuirkFile): string[] {
  const errors: string[] = [];
  const ids = new Set<string>();
  for (const { id, site, path, fields = [], ignore = [], fixture } of quirks) {
    const report = (error: string) => errors.push(`${id}: ${error}`);
    if (ids.has(id)) report("is used twice");
    ids.add(id);
    if (fixture.slice(-4) !== id.slice(-4)) report(`fixture "${fixture}" belongs to another quirk`);
    const error = hostError(site);
    if (error !== undefined) report(`site ${error}`);
    const unsafe = path === undefined ? undefined : pathError(path);
    if (unsafe !== undefined) report(`path "${path}" ${unsafe}`);

    const selectors = [...fields.map(({ selector }) => selector), ...ignore];
    for (const selector of new Set(selectors)) {
      if (selectors.indexOf(selector) !== selectors.lastIndexOf(selector)) {
        report(`gives two instructions for "${selector}"`);
      }
    }
  }
  return errors;
}
