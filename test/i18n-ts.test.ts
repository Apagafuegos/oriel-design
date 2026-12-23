import { describe, expect, it } from "vitest";
import { catalogEntries } from "../build/i18n/entries.ts";
import { renderTs } from "../build/i18n/ts.ts";
import { en } from "../generated/i18n/ts/en.ts";
import { formatMessage } from "../generated/i18n/ts/index.ts";
import { pl } from "../generated/i18n/ts/pl.ts";
import { ru } from "../generated/i18n/ts/ru.ts";
import { catalogs } from "./i18n-helpers.ts";

it.each([
  [pl, 1, "Zaimportowano 1 element"],
  [pl, 2, "Zaimportowano 2 elementy"],
  [pl, 5, "Zaimportowano 5 elementów"],
  [pl, 22, "Zaimportowano 22 elementy"],
  [ru, 1, "Импортирована 1 запись"],
  [ru, 2, "Импортированы 2 записи"],
  [ru, 5, "Импортировано 5 записей"],
  [ru, 21, "Импортирована 21 запись"],
])("selects the plural form ($1.locale)", (catalog, count, text) => {
  expect(formatMessage(catalog, "import.itemsImported", { count })).toBe(text);
});

it("fills arguments in one pass and without interpreting them", () => {
  const args = { frameHost: "{topHost}$&", topHost: "shop.example" };
  expect(formatMessage(en, "fill.confirm.crossOrigin", args)).toBe(
    "This form belongs to {topHost}$&, but you are on shop.example. Fill it only if you trust {topHost}$&.",
  );
});

it("states the fixed agent-fill notice", () => {
  expect(formatMessage(en, "agent.fill.notice")).toBe("Filled by agent via Oriel");
});

describe("types", () => {
  it("require the arguments of each message", () => {
    // @ts-expect-error: the count is missing
    expect(formatMessage(en, "import.itemsImported", {})).toBeTypeOf("string");
    // @ts-expect-error: this message takes no arguments
    expect(formatMessage(en, "action.save", { host: "x" })).toBe("Save");
  });
});

it("gives consumers the English text of an untranslated key", () => {
  const { "action.save": _, ...ko } = catalogs.locales.ko ?? {};
  const entries = catalogEntries({ ...catalogs, locales: { ...catalogs.locales, ko } });
  expect(renderTs(entries).get("ko.ts")).toContain('"action.save": "Save"');
});
