import { keyOf } from "../../lexicon/reference/keywords.ts";
import { containsCjk } from "../../lexicon/reference/normalize.ts";
import type { LocaleVocabulary, VetoVocabulary } from "../../lexicon/reference/types.ts";

/** Shorter words are too common in other languages: "il" is a province and an article. */
const MIN_STRONG_LENGTH = 3;

interface Use {
  readonly locale: string;
  readonly keyword: string;
  /** What a strong match decides, such as `fields.username`. */
  readonly target: string;
}

const describe = ({ locale, keyword, target }: Use) => `"${keyword}" (${locale} ${target})`;

/** Reports a key that decides between two targets, once per pair of targets. */
function findConflicts(uses: readonly Use[]): string[] {
  const errors: string[] = [];
  for (const group of Map.groupBy(uses, ({ keyword }) => keyOf(keyword)).values()) {
    const [first, ...others] = [...new Map(group.map((use) => [use.target, use])).values()];
    for (const other of others) {
      errors.push(
        `lexicon: strong keyword ${describe(first as Use)} is also ${describe(other)}; demote one to weak or remove it`,
      );
    }
  }
  return errors;
}

/**
 * Checks what a JSON Schema cannot. All languages share one table at run time, so a strong keyword
 * must mean the same field kind in every language, not only within its own.
 */
export function checkVocabulary(
  locales: readonly LocaleVocabulary[],
  vetoes?: VetoVocabulary,
): string[] {
  const errors: string[] = [];
  const decisive: Use[] = [];
  const actions: Use[] = [];

  /** Keywords of one list that normalize to nothing or to the same key. */
  const checkList = (place: string, keywords: readonly string[]) => {
    const keys = new Map<string, string>();
    for (const keyword of keywords) {
      const key = keyOf(keyword);
      const earlier = keys.get(key);
      if (key === "") errors.push(`${place}: "${keyword}" has no letters or digits`);
      else if (earlier !== undefined) {
        errors.push(`${place}: "${keyword}" matches the same text as "${earlier}"`);
      }
      keys.set(key, keyword);
    }
  };

  for (const { locale, script, fields, actions: verbs } of locales) {
    const words = Object.values(fields).flatMap(({ strong, weak }) => [...strong, ...weak]);
    if (words.some(containsCjk) !== (script === "cjk")) {
      errors.push(`lexicon/locales/${locale}.json: script "${script}" does not fit the keywords`);
    }
    for (const [kind, { strong, weak }] of Object.entries(fields)) {
      const target = `fields.${kind}`;
      checkList(`lexicon/locales/${locale}.json: ${target}`, [...strong, ...weak]);
      for (const keyword of strong) {
        decisive.push({ locale, keyword, target });
        const key = keyOf(keyword);
        if (key.length < MIN_STRONG_LENGTH && !containsCjk(key)) {
          errors.push(`lexicon/locales/${locale}.json: ${target}: "${keyword}" is too short`);
        }
      }
    }
    for (const [action, keywords] of Object.entries(verbs)) {
      const target = `actions.${action}`;
      checkList(`lexicon/locales/${locale}.json: ${target}`, keywords);
      for (const keyword of keywords) actions.push({ locale, keyword, target });
    }
  }
  for (const [category, { keywords }] of Object.entries(vetoes?.categories ?? {})) {
    for (const [locale, list] of Object.entries(keywords)) {
      const target = `vetoes.${category}`;
      checkList(`lexicon/vetoes.json: ${category}.${locale}`, list);
      for (const keyword of list) decisive.push({ locale, keyword, target });
    }
  }
  return [...errors, ...findConflicts(decisive), ...findConflicts(actions)];
}
