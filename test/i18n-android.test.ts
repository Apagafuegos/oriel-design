import { describe, expect, it } from "vitest";
import { renderAndroid, resourceName } from "../build/i18n/android.ts";
import { catalogEntries } from "../build/i18n/entries.ts";
import { LOCALES, type Locale } from "../build/locales.ts";
import { catalogs, entries, entryOf, reference, samples, TRICKY } from "./i18n-helpers.ts";

const files = renderAndroid(entries);
const fileOf = (locale: Locale) =>
  files.get(`${locale === "en" ? "values" : `values-${locale}`}/strings.xml`) as string;

/** Undoes XML and resource escapes, like the Android resource compiler. */
const decode = (text: string) =>
  text
    .replaceAll("&lt;", "<")
    .replaceAll("&gt;", ">")
    .replaceAll("&amp;", "&")
    .replace(/\\(?:u([0-9A-F]{4})|(.))/g, (_, hex?: string, character?: string) =>
      hex === undefined ? (character as string) : String.fromCharCode(Number.parseInt(hex, 16)),
    );

/** `Context.getString` or `Resources.getQuantityString`. */
function read(xml: string, name: string, values: readonly (string | number)[], count?: number) {
  let text: string | undefined;
  if (count === undefined) {
    text = new RegExp(`<string name="${name}">(.*)</string>`).exec(xml)?.[1];
  } else {
    const locale = LOCALES.find((it) => fileOf(it) === xml) as Locale;
    const block = new RegExp(`<plurals name="${name}">([\\s\\S]*?)</plurals>`).exec(xml)?.[1] ?? "";
    const category = new Intl.PluralRules(locale).select(count);
    text = new RegExp(`<item quantity="${category}">(.*)</item>`).exec(block)?.[1];
  }
  if (text === undefined) return undefined;
  if (values.length === 0) return decode(text);
  return decode(text).replace(/%(?:%|(\d)\$([sd]))/g, (match, position?: string, type?: string) => {
    if (match === "%%") return "%";
    const value = values[Number(position) - 1];
    expect(typeof value).toBe(type === "d" ? "number" : "string");
    return String(value);
  });
}

it.each(LOCALES)("shows the same text as TypeScript in %s", async (locale) => {
  for (const { entry, count, args } of samples(locale)) {
    const values = entry.args.map((name) => args[name] as string | number);
    expect(read(fileOf(locale), resourceName(entry.key), values, count)).toBe(
      await reference(entry.key, locale, args),
    );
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
  expect(read(fileOf(locale), "oriel_import_items_imported", [count], count)).toBe(text);
});

describe("escaping", () => {
  it("escapes for XML, the resource compiler and format strings", () => {
    const xml = renderAndroid([TRICKY]).get("values/strings.xml");
    expect(xml).toContain(
      `<string name="oriel_test_tricky">\\@ 100%% \\"a\\" \\'b\\' \\\\ &lt;c&gt; &amp; \\u00A0%1$s</string>`,
    );
  });

  it("leaves a percent sign alone when the string is not a format string", () => {
    const plain = { ...TRICKY, args: [], messages: { en: { kind: "text", parts: ["100%"] } } };
    expect(renderAndroid([plain as never]).get("values/strings.xml")).toContain(">100%<");
  });
});

it("numbers arguments by their position in English", () => {
  // Turkish names the hosts in the opposite order.
  const xml = fileOf("tr");
  const line = new RegExp(`.*${resourceName("fill.warn.originMismatch")}.*`).exec(xml)?.[0] ?? "";
  expect(line.indexOf("%2$s")).toBeLessThan(line.indexOf("%1$s"));
  expect(entryOf("fill.warn.originMismatch").args).toEqual(["savedHost", "currentHost"]);
});

it("omits an untranslated key, so that Android falls back to English", () => {
  const { "action.save": _, ...ko } = catalogs.locales.ko ?? {};
  const partial = catalogEntries({ ...catalogs, locales: { ...catalogs.locales, ko } });
  expect(renderAndroid(partial).get("values-ko/strings.xml")).not.toContain("oriel_action_save");
});
