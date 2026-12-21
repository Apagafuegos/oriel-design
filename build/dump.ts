import { type PlatformFormat, readEntries } from "./formats/format.ts";
import { canonical, canonicalLeaf, type Leaf } from "./leaves.ts";

export const DUMP_FILE = "tokens.normalized.json";

/** Normalized values keyed by leaf id. */
export type Dump = Readonly<Record<string, string>>;

/**
 * Normalizes what a rendered file actually says. A literal in an unexpected form, such as `6.sp`
 * for a length, is kept as written so that it cannot equal the canonical value. Entries that no
 * token accounts for are listed under `unmapped:`.
 */
export function readDump(format: PlatformFormat, text: string, leaves: readonly Leaf[]): Dump {
  const entries = readEntries(format, text);
  const dump: Record<string, string> = {};
  for (const leaf of leaves) {
    const values = new Set<string>();
    for (const location of format.locations(leaf)) {
      for (const literal of entries.get(location) ?? ["(missing)"]) {
        const value = format.parsers[leaf.type](literal);
        const normalize = canonical[leaf.type] as (value: Leaf["value"]) => string;
        values.add(value === undefined ? literal : normalize(value));
      }
      entries.delete(location);
    }
    dump[leaf.id] = [...values].join(" / ");
  }
  for (const [location, literals] of entries) dump[`unmapped:${location}`] = literals.join(" / ");
  return dump;
}

/** The dump that a correct generator produces for these leaves. */
export function expectedDump(leaves: readonly Leaf[]): Dump {
  return Object.fromEntries(leaves.map((leaf) => [leaf.id, canonicalLeaf(leaf)]));
}
