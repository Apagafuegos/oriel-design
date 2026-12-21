import { containsCjk, normalize } from "./normalize.ts";
import type {
  ActionName,
  FieldKind,
  LocaleVocabulary,
  VetoCategory,
  VetoVocabulary,
} from "./types.ts";

/** What a keyword says when it is found in a text. */
export type Meaning =
  | {
      readonly type: "field";
      readonly kind: FieldKind;
      readonly strong: boolean;
      /** Names the existing password, as in "current password", and not just any password. */
      readonly existing: boolean;
    }
  | { readonly type: "veto"; readonly category: VetoCategory }
  | { readonly type: "action"; readonly action: ActionName };

/** Meanings by key. A key is a keyword's tokens without separators, so `user name` is `username`. */
export type KeywordTable = ReadonlyMap<string, readonly Meaning[]>;

export const keyOf = (keyword: string) => normalize(keyword).join("");

/** "Current password" contains "password", which names passwords in general. */
function containsOther(keyword: string, others: readonly string[]): boolean {
  const table = new Map(others.map((other) => [keyOf(other), []]));
  return findSpans(normalize(keyword), table).length > 1;
}

const same = (a: Meaning, b: Meaning) => JSON.stringify(a) === JSON.stringify(b);

/** Merges all languages into one table. A page's language is unknown or wrong too often to use it. */
export function buildKeywordTable(
  locales: readonly LocaleVocabulary[],
  vetoes: VetoVocabulary,
): KeywordTable {
  const table = new Map<string, Meaning[]>();
  const add = (keyword: string, meaning: Meaning) => {
    const key = keyOf(keyword);
    const meanings = table.get(key) ?? [];
    if (!meanings.some((other) => same(other, meaning))) meanings.push(meaning);
    table.set(key, meanings);
  };
  for (const { fields, actions } of locales) {
    for (const [kind, { strong, weak }] of Object.entries(fields)) {
      for (const keyword of strong) {
        const existing =
          kind === "currentPassword" && containsOther(keyword, fields.currentPassword.strong);
        add(keyword, { type: "field", kind: kind as FieldKind, strong: true, existing });
      }
      for (const keyword of weak) {
        add(keyword, { type: "field", kind: kind as FieldKind, strong: false, existing: false });
      }
    }
    for (const [action, keywords] of Object.entries(actions)) {
      for (const keyword of keywords)
        add(keyword, { type: "action", action: action as ActionName });
    }
  }
  for (const [category, { keywords }] of Object.entries(vetoes.categories)) {
    for (const keyword of Object.values(keywords).flat()) {
      add(keyword, { type: "veto", category: category as VetoCategory });
    }
  }
  return table;
}

/**
 * Finds the keywords of a normalized text that have one of the wanted meanings.
 *
 * The tokens are joined and compared with the keys. Keys with CJK characters may match anywhere, all
 * others only from the start of a token to the end of a token. A match inside a longer match is
 * dropped: "card number" is not a "number", and "user name" is not a "name".
 */
export function findKeywords(
  tokens: readonly string[],
  table: KeywordTable,
  wanted: readonly Meaning["type"][],
): Meaning[] {
  const spans = findSpans(tokens, table).flatMap((span) => {
    const meanings = span.meanings.filter(({ type }) => wanted.includes(type));
    return meanings.length === 0 ? [] : [{ ...span, meanings }];
  });
  return spans
    .filter(
      ({ start, end }) =>
        !spans.some(
          (other) =>
            other.start <= start && other.end >= end && other.end - other.start > end - start,
        ),
    )
    .flatMap(({ meanings }) => meanings);
}

interface Span {
  readonly start: number;
  readonly end: number;
  readonly meanings: readonly Meaning[];
}

/** Every key in the joined tokens, including keys inside other keys. */
function findSpans(tokens: readonly string[], table: KeywordTable): Span[] {
  const text = tokens.join("");
  const boundaries = new Set([0]);
  let length = 0;
  for (const token of tokens) {
    length += token.length;
    boundaries.add(length);
  }
  const spans: Span[] = [];
  for (let start = 0; start < text.length; start++) {
    for (let end = start + 1; end <= text.length; end++) {
      const key = text.slice(start, end);
      const meanings = table.get(key);
      if (meanings === undefined) continue;
      if ((boundaries.has(start) && boundaries.has(end)) || containsCjk(key)) {
        spans.push({ start, end, meanings });
      }
    }
  }
  return spans;
}
