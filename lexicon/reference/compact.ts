import type { KeywordTable, Meaning } from "./keywords.ts";
import type { Lexicon } from "./score.ts";
import {
  type ActionName,
  type FieldKind,
  type Scoring,
  VETO_CATEGORIES,
  type VetoCategory,
  type VetoRule,
} from "./types.ts";

/** The lexicon as content scripts load it: one sorted table for all languages. */
export interface CompactLexicon {
  readonly schemaVersion: 1;
  readonly scoring: Scoring;
  /** Categories whose rule differs from the usual one, which reads the field alone. */
  readonly vetoRules: {
    readonly form: readonly VetoCategory[];
    readonly absolute: readonly VetoCategory[];
  };
  /**
   * What the keys of a group mean, separated by spaces: `+kind` strong, `=kind` strong and naming the
   * existing password, `-kind` weak, `!category` veto, `>name` action.
   */
  readonly meanings: readonly string[];
  /**
   * One list per group, cycling through `meanings`. Spaces separate the lists. Each key starts with a
   * capital letter that counts the characters it shares with the previous key, from A for none.
   */
  readonly keys: string;
}

const SIGNS = {
  "+": (name) => ({ type: "field", kind: name as FieldKind, strong: true, existing: false }),
  "=": (name) => ({ type: "field", kind: name as FieldKind, strong: true, existing: true }),
  "-": (name) => ({ type: "field", kind: name as FieldKind, strong: false, existing: false }),
  "!": (name) => ({ type: "veto", category: name as VetoCategory }),
  ">": (name) => ({ type: "action", action: name as ActionName }),
} as const satisfies Record<string, (name: string) => Meaning>;

export function encodeMeaning(meaning: Meaning): string {
  if (meaning.type === "veto") return `!${meaning.category}`;
  if (meaning.type === "action") return `>${meaning.action}`;
  return `${meaning.existing ? "=" : meaning.strong ? "+" : "-"}${meaning.kind}`;
}

const decodeMeaning = (text: string): Meaning =>
  SIGNS[text[0] as keyof typeof SIGNS](text.slice(1));

const COUNT_BASE = "A".charCodeAt(0);
/** The most characters that a key can share with the one before it, written as Z. */
export const MAX_SHARED = 25;

export const encodeKey = (key: string, shared: number) =>
  String.fromCharCode(COUNT_BASE + shared) + key.slice(shared);

function decodeKeys(keys: string, meanings: readonly (readonly Meaning[])[]): KeywordTable {
  const table = new Map<string, readonly Meaning[]>();
  for (const [index, list] of keys.split(" ").entries()) {
    const group = meanings[index % meanings.length] as readonly Meaning[];
    let key = "";
    for (const [entry] of list.matchAll(/[A-Z][^A-Z]*/g)) {
      key = key.slice(0, entry.charCodeAt(0) - COUNT_BASE) + entry.slice(1);
      table.set(key, group);
    }
  }
  return table;
}

/** Restores the lexicon that `classify` takes. */
export const decodeLexicon = ({ scoring, vetoRules, meanings, keys }: CompactLexicon): Lexicon => ({
  scoring,
  vetoRules: Object.fromEntries(
    VETO_CATEGORIES.map((category): [VetoCategory, VetoRule] => [
      category,
      {
        scope: vetoRules.form.includes(category) ? "form" : "field",
        absolute: vetoRules.absolute.includes(category),
      },
    ]),
  ) as Record<VetoCategory, VetoRule>,
  keywords: decodeKeys(
    keys,
    meanings.map((group) => group.split(" ").map(decodeMeaning)),
  ),
});
