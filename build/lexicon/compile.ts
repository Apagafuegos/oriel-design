import {
  type CompactLexicon,
  encodeKey,
  encodeMeaning,
  MAX_SHARED,
} from "../../lexicon/reference/compact.ts";
import { containsCjk } from "../../lexicon/reference/normalize.ts";
import { VETO_CATEGORIES } from "../../lexicon/reference/types.ts";
import { buildLexicon, type LexiconSources, loadSources, readLexiconFile } from "./data.ts";
import type { FrameFile } from "./frames.ts";
import type { QuirkFile } from "./quirks.ts";

export const COMPACT_LEXICON = "generated/lexicon/compact.json";
export const FULL_LEXICON = "generated/lexicon/lexicon.json";
const ANDROID_LEXICON = "generated/android/res/raw/oriel_lexicon.json";
export const LEXICON_OWNS = ["generated/lexicon", ANDROID_LEXICON];

/** Keys of one alphabet compress better when they stand together. */
const ALPHABETS: readonly ((key: string) => boolean)[] = [
  (key) => !/\p{Script=Cyrillic}/u.test(key) && !containsCjk(key),
  (key) => /\p{Script=Cyrillic}/u.test(key),
  containsCjk,
];

function frontCode(keys: readonly string[]): string {
  let previous = "";
  let line = "";
  for (const key of keys) {
    let shared = 0;
    while (shared < MAX_SHARED && shared < key.length && key[shared] === previous[shared]) shared++;
    line += encodeKey(key, shared);
    previous = key;
  }
  return line;
}

/** Compiles the vocabulary into the form for content scripts. `decodeLexicon` reverses it. */
export function compileCompact(sources: LexiconSources): CompactLexicon {
  const { scoring, keywords, vetoRules } = buildLexicon(sources);
  const groups = new Map<string, string[]>();
  for (const [key, meanings] of keywords) {
    // Capital letters and spaces are the format's own characters.
    if (/[A-Z ]/.test(key)) throw new Error(`keyword key "${key}" is not normalized`);
    const group = meanings.map(encodeMeaning).sort().join(" ");
    groups.set(group, [...(groups.get(group) ?? []), key]);
  }
  const sorted = [...groups].sort(([a], [b]) => (a < b ? -1 : 1));
  const { acceptThreshold, ambiguityMargin, totpMaxLengthRange, weights } = scoring;
  return {
    schemaVersion: 1,
    scoring: { acceptThreshold, ambiguityMargin, totpMaxLengthRange, weights },
    vetoRules: {
      form: VETO_CATEGORIES.filter((category) => vetoRules[category].scope === "form"),
      absolute: VETO_CATEGORIES.filter((category) => vetoRules[category].absolute),
    },
    meanings: sorted.map(([group]) => group),
    keys: ALPHABETS.flatMap((belongs) =>
      sorted.map(([, keys]) => frontCode(keys.filter(belongs).sort())),
    ).join(" "),
  };
}

const minify = (data: unknown) => `${JSON.stringify(data)}\n`;

export function renderLexicon(root: string): Map<string, string> {
  const sources = loadSources(root);
  const { locales, vetoes, scoring } = sources;
  const { frames } = readLexiconFile<FrameFile>("frames.json", root);
  const { quirks } = readLexiconFile<QuirkFile>("quirks.json", root);
  const full = minify({ schemaVersion: 1, scoring, vetoes, locales, frames, quirks });
  return new Map([
    [COMPACT_LEXICON, minify(compileCompact(sources))],
    [FULL_LEXICON, full],
    [ANDROID_LEXICON, full],
  ]);
}
