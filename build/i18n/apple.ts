import type { Locale } from "../locales.ts";
import { type Entry, joinParts } from "./entries.ts";
import { COUNT, type Part } from "./message.ts";

/** Apple tags the writing system of Chinese. The copy is in Simplified Chinese. */
const APPLE_LOCALES: Partial<Record<Locale, string>> = { zh: "zh-Hans" };

function renderParts(parts: readonly Part[], entry: Entry): string {
  const placeholder = (name: string) =>
    name === COUNT || name === entry.pluralArg
      ? `%${entry.args.indexOf(entry.pluralArg as string) + 1}$lld`
      : `%${entry.args.indexOf(name) + 1}$@`;
  // Only strings with arguments are used as format strings.
  const formatted = entry.args.length > 0;
  return joinParts(
    parts,
    (literal) => (formatted ? literal.replaceAll("%", "%%") : literal),
    placeholder,
  );
}

function localize(entry: Entry, locale: Locale) {
  const message = entry.messages[locale];
  if (message === undefined) return undefined;
  const state = entry.unreviewed.includes(locale) ? "needs_review" : "translated";
  const unit = (parts: readonly Part[]) => ({
    stringUnit: { state, value: renderParts(parts, entry) },
  });
  if (message.kind === "text") return unit(message.parts);
  const cases = Object.entries(message.cases).map(([category, parts]) => [category, unit(parts)]);
  return { variations: { plural: Object.fromEntries(cases) } };
}

/** String catalog (`.xcstrings`). A missing translation falls back to the source language. */
export function renderApple(entries: readonly Entry[]): string {
  const strings = entries.map((entry) => [
    entry.key,
    {
      comment: entry.description,
      extractionState: "manual",
      localizations: Object.fromEntries(
        Object.keys(entry.messages).map((locale) => [
          APPLE_LOCALES[locale as Locale] ?? locale,
          localize(entry, locale as Locale),
        ]),
      ),
    },
  ]);
  const catalog = { sourceLanguage: "en", strings: Object.fromEntries(strings), version: "1.0" };
  return `${JSON.stringify(catalog, null, 2)}\n`;
}
