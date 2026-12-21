import type { Locale } from "../locales.ts";

/** Literal text, or the name of an argument. `#` is the number of the enclosing plural. */
export type Part = string | { readonly arg: string };
export type PluralCategory = Intl.LDMLPluralRule;

export type Message =
  | { readonly kind: "text"; readonly parts: readonly Part[] }
  | {
      readonly kind: "plural";
      readonly arg: string;
      readonly cases: Readonly<Partial<Record<PluralCategory, readonly Part[]>>>;
    };

export class MessageError extends Error {}

/** Name used for `#` in the parts of a plural case. */
export const COUNT = "#";

const CATEGORIES: readonly string[] = ["zero", "one", "two", "few", "many", "other"];

function parseParts(text: string, inPlural: boolean): Part[] {
  const parts: Part[] = [];
  const pattern = inPlural ? /\{([a-z][a-zA-Z]*)\}|(#)/g : /\{([a-z][a-zA-Z]*)\}/g;
  let end = 0;
  for (const match of text.matchAll(pattern)) {
    if (match.index > end) parts.push(text.slice(end, match.index));
    parts.push({ arg: match[1] ?? COUNT });
    end = match.index + match[0].length;
  }
  if (end < text.length) parts.push(text.slice(end));
  if (parts.some((part) => typeof part === "string" && /[{}]/.test(part))) {
    throw new MessageError("unsupported or unbalanced braces");
  }
  return parts;
}

/**
 * Parses the part of ICU MessageFormat that every platform can express: `{name}` arguments, or one
 * plural that spans the whole message. Whole sentences per plural case also translate better.
 */
export function parseMessage(text: string): Message {
  // In ICU a straight apostrophe can start quoted text, and platforms disagree on when.
  if (text.includes("'")) throw new MessageError("use the typographic apostrophe ’");
  if (text === "" || text !== text.trim()) throw new MessageError("empty or padded text");
  if (/[\p{Cc}\p{Cf}]/u.test(text)) throw new MessageError("control or invisible character");

  const plural = /^\{([a-z][a-zA-Z]*), plural, (.+)\}$/.exec(text);
  if (plural === null) return { kind: "text", parts: parseParts(text, false) };

  const [, arg, body] = plural as unknown as [string, string, string];
  const cases: Partial<Record<PluralCategory, readonly Part[]>> = {};
  let rest = body;
  while (rest !== "") {
    const found = /^([a-z]+) \{((?:[^{}]|\{[^{}]*\})*)\}(?: (?=\S)|$)/.exec(rest);
    const [matched, category, content] = found ?? [];
    if (matched === undefined || category === undefined || !CATEGORIES.includes(category)) {
      throw new MessageError(`cannot read plural cases at "${rest.slice(0, 20)}"`);
    }
    if (category in cases) throw new MessageError(`plural case "${category}" is repeated`);
    cases[category as PluralCategory] = parseParts(content as string, true);
    rest = rest.slice(matched.length);
  }
  return { kind: "plural", arg, cases };
}

/** Argument names in order of first use. `#` counts as the plural argument. */
export function argumentsOf(message: Message): string[] {
  const parts = message.kind === "text" ? message.parts : Object.values(message.cases).flat();
  const names = parts.flatMap((part) => (typeof part === "string" ? [] : [part.arg]));
  return message.kind === "text"
    ? [...new Set(names)]
    : [...new Set([message.arg, ...names.filter((name) => name !== COUNT)])];
}

/** Plural categories that whole numbers can have in a language, `other` last. */
export function pluralCategories(locale: Locale): PluralCategory[] {
  const rules = new Intl.PluralRules(locale);
  const samples = [...Array.from({ length: 201 }, (_, index) => index), 1_000_000];
  const found = new Set(samples.map((count) => rules.select(count)));
  return CATEGORIES.filter(
    (category) => category === "other" || found.has(category as PluralCategory),
  ) as PluralCategory[];
}
