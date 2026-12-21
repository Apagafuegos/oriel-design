import { expect, it } from "vitest";
import { renderApple } from "../build/i18n/apple.ts";
import type { Entry } from "../build/i18n/entries.ts";
import { LOCALES, type Locale } from "../build/locales.ts";
import { entries, entryOf, reference, samples, TRICKY } from "./i18n-helpers.ts";

interface Unit {
  readonly stringUnit: { readonly state: string; readonly value: string };
}
type Localization = Unit | { readonly variations: { readonly plural: Record<string, Unit> } };
interface StringCatalog {
  readonly sourceLanguage: string;
  readonly strings: Record<
    string,
    { comment: string; localizations: Record<string, Localization> }
  >;
}

const parse = (list: readonly Entry[]): StringCatalog => JSON.parse(renderApple(list));
const catalog = parse(entries);
const localization = (key: string, locale: Locale) =>
  catalog.strings[key]?.localizations[locale === "zh" ? "zh-Hans" : locale] as Localization;

/** `String(localized:)` followed by `String(format:)`. */
function read(key: string, locale: Locale, values: readonly (string | number)[], count?: number) {
  const entry = localization(key, locale);
  const unit =
    "variations" in entry
      ? entry.variations.plural[new Intl.PluralRules(locale).select(count as number)]
      : entry;
  const text = unit?.stringUnit.value as string;
  if (values.length === 0) return text;
  return text.replace(/%(?:%|(\d)\$(@|lld))/g, (match, position?: string, type?: string) => {
    if (match === "%%") return "%";
    const value = values[Number(position) - 1];
    expect(typeof value).toBe(type === "lld" ? "number" : "string");
    return String(value);
  });
}

it.each(LOCALES)("shows the same text as TypeScript in %s", async (locale) => {
  for (const { entry, count, args } of samples(locale)) {
    const values = entry.args.map((name) => args[name] as string | number);
    expect(read(entry.key, locale, values, count)).toBe(await reference(entry.key, locale, args));
  }
});

it.each([
  ["pl", 1, "Zaimportowano 1 element"],
  ["pl", 2, "Zaimportowano 2 elementy"],
  ["pl", 5, "Zaimportowano 5 elementów"],
  ["ru", 1, "Импортирована 1 запись"],
  ["ru", 2, "Импортированы 2 записи"],
  ["ru", 5, "Импортировано 5 записей"],
] as const)("selects the plural form in %s for %i", (locale, count, text) => {
  expect(read("import.itemsImported", locale, [count], count)).toBe(text);
});

it("escapes percent signs of format strings only", () => {
  const unit = parse([TRICKY]).strings["test.tricky"]?.localizations.en as Unit;
  expect(unit.stringUnit.value).toBe(`@ 100%% "a" 'b' \\ <c> & \u00a0%1$@`);
});

it("tells translators which strings await review", () => {
  const state = (key: string) => (localization(key, "de") as Unit).stringUnit.state;
  expect(entryOf("agent.fill.notice").unreviewed).toEqual([]);
  expect(state("agent.fill.notice")).toBe("translated");
  expect(state("action.save")).toBe("needs_review");
  expect(catalog.strings["action.save"]?.comment).toBe("Button");
});
