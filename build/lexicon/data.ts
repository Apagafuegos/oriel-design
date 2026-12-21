import { readFileSync } from "node:fs";
import { join } from "node:path";
import { buildKeywordTable } from "../../lexicon/reference/keywords.ts";
import type { Lexicon } from "../../lexicon/reference/score.ts";
import type {
  Classification,
  FieldInput,
  LocaleVocabulary,
  Scoring,
  VetoVocabulary,
} from "../../lexicon/reference/types.ts";
import { LOCALES, type Locale } from "../locales.ts";
import { REPO_ROOT } from "../paths.ts";

export interface Vector {
  readonly id: string;
  readonly description?: string;
  readonly input: FieldInput;
  readonly expected: Omit<Classification, "ambiguous"> & { readonly ambiguous?: boolean };
}
export interface VectorFile {
  readonly schemaVersion: 1;
  readonly locale: Locale;
  readonly vectors: readonly Vector[];
}

export const readLexiconFile = <T>(file: string, root = REPO_ROOT): T =>
  JSON.parse(readFileSync(join(root, "lexicon", file), "utf8"));

export interface LexiconSources {
  readonly locales: readonly LocaleVocabulary[];
  readonly vetoes: VetoVocabulary;
  readonly scoring: Scoring;
}

export const loadSources = (root = REPO_ROOT): LexiconSources => ({
  locales: LOCALES.map((locale) => readLexiconFile(`locales/${locale}.json`, root)),
  vetoes: readLexiconFile("vetoes.json", root),
  scoring: readLexiconFile("scoring.json", root),
});

/** The lexicon as the reference classifier uses it, with all languages at once. */
export const buildLexicon = ({ locales, vetoes, scoring }: LexiconSources): Lexicon => ({
  scoring,
  keywords: buildKeywordTable(locales, vetoes),
  vetoRules: vetoes.categories,
});

export const loadVectors = (locale: Locale, root = REPO_ROOT) =>
  readLexiconFile<VectorFile>(`vectors/${locale}.json`, root);
