import { describe, expect, it } from "vitest";
import { type Catalogs, loadCatalogs } from "../build/i18n/catalog.ts";
import { argumentsOf, parseMessage, pluralCategories } from "../build/i18n/message.ts";
import { type CheckOptions, checkCatalogs, coverage } from "../build/i18n/validate.ts";
import { loadRegistry } from "../build/icons/registry.ts";
import { LOCALES } from "../build/locales.ts";

type Mutable<T> = T extends (infer U)[]
  ? U[]
  : T extends object
    ? { -readonly [K in keyof T]: Mutable<T[K]> }
    : T;

/** The errors of a small valid pair of catalogs after a change. */
function check(
  change: (catalogs: {
    en: Record<string, string>;
    pl: Record<string, string>;
    meta: Mutable<Catalogs["meta"]["keys"]>;
  }) => void,
  options: CheckOptions = {},
): string[] {
  const entry = (tags: string[] = []) => ({ description: "Context", tags, machine: [] });
  const meta: Record<string, ReturnType<typeof entry>> = {
    "agent.fill.notice": entry(["security"]),
    "fill.confirm.crossOrigin": entry(["security"]),
    "import.itemsImported": entry(),
    "action.save": entry(),
  };
  const en: Record<string, string> = {
    "agent.fill.notice": "Filled by agent via Oriel",
    "fill.confirm.crossOrigin": "This belongs to {frameHost}, not {topHost}.",
    "import.itemsImported": "{count, plural, one {# item} other {# items}}",
    "action.save": "Save",
  };
  const pl: Record<string, string> = {
    "agent.fill.notice": "Wypełnione przez agenta za pomocą Oriel",
    "fill.confirm.crossOrigin": "To należy do {frameHost}, a nie do {topHost}.",
    "import.itemsImported":
      "{count, plural, one {# element} few {# elementy} many {# elementów} other {# elementu}}",
    "action.save": "Zapisz",
  };
  change({ en, pl, meta: meta as never });
  const catalogs = { meta: { schemaVersion: 1, keys: meta }, locales: { en, pl } } as Catalogs;
  return checkCatalogs(catalogs, { locales: ["en", "pl"], ...options });
}

it("accepts complete catalogs", () => {
  expect(check(() => {})).toEqual([]);
  expect(check(() => {}, { release: true })).toEqual([]);
});

describe("translations", () => {
  it("names the locale, key and placeholder that a translation drops", () => {
    const errors = check(({ pl }) => {
      pl["fill.confirm.crossOrigin"] = "To nie należy do {topHost}.";
    });
    expect(errors).toEqual(["pl: fill.confirm.crossOrigin: missing placeholder {frameHost}"]);
  });

  it.each([
    ["an unknown placeholder", "Zapisz {host}", "action.save: unknown placeholder {host}"],
    ["a straight apostrophe", "Zapisz 'to'", "typographic apostrophe"],
    ["unbalanced braces", "Zapisz {", "unsupported or unbalanced braces"],
    ["an unsupported format", "Zapisz {n, number}", "unsupported or unbalanced braces"],
    ["an empty text", "", "empty or padded text"],
    ["a bidirectional override", "Zapisz\u202e", "control or invisible character"],
  ])("rejects %s", (_, text, reason) => {
    const errors = check(({ pl }) => {
      pl["action.save"] = text;
    });
    expect(errors.join("\n")).toContain(reason);
  });

  it("rejects a key that English does not have", () => {
    const errors = check(({ pl }) => {
      pl["action.old"] = "Stare";
    });
    expect(errors).toEqual(["pl: action.old: unknown key"]);
  });
});

describe("plurals", () => {
  const withPlural = (text: string) =>
    check(({ pl }) => {
      pl["import.itemsImported"] = text;
    }).join("\n");

  it.each([
    ["{count, plural, one {# a} other {# b}}", 'missing plural case "few"'],
    ["{count, plural, one {# a} few {# b} two {# x} many {# c} other {# d}}", 'case "two"'],
    [
      "{count, plural, one {jeden} few {# b} many {# c} other {# d}}",
      'case "one" omits the number',
    ],
    ["{n, plural, one {# a} few {# b} many {# c} other {# d}}", 'argument must be "count"'],
    ["{count} elementów", "must be a plural message"],
    ["{count, plural, one {# a} one {# b} other {# c}}", 'case "one" is repeated'],
    ["{count, plural, =1 {a} other {# c}}", "cannot read plural cases"],
  ])("rejects %s", (text, reason) => {
    expect(withPlural(text)).toContain(reason);
  });

  it("knows the categories of the launch languages", () => {
    expect(pluralCategories("en")).toEqual(["one", "other"]);
    expect(pluralCategories("pl")).toEqual(["one", "few", "many", "other"]);
    expect(pluralCategories("ru")).toEqual(["one", "few", "many", "other"]);
    expect(pluralCategories("fr")).toEqual(["one", "many", "other"]);
    expect(pluralCategories("ja")).toEqual(["other"]);
  });
});

describe("release", () => {
  const release = { release: true };

  it("fails when security copy is missing, but not during development", () => {
    const remove = ({ pl }: { pl: Record<string, string> }) => {
      delete pl["agent.fill.notice"];
    };
    expect(check(remove)).toEqual([]);
    expect(check(remove, release)).toEqual([
      "pl: agent.fill.notice: security copy is not translated",
    ]);
  });

  it("fails when security copy is still in English", () => {
    const errors = check(({ en, pl }) => {
      pl["agent.fill.notice"] = en["agent.fill.notice"] as string;
    }, release);
    expect(errors).toEqual(["pl: agent.fill.notice: security copy is not translated"]);
  });

  it("fails while security copy carries the machine mark", () => {
    const mark = (key: string) =>
      check(({ meta }) => {
        meta[key]?.machine.push("pl");
      }, release);
    expect(mark("agent.fill.notice")).toEqual([
      "pl: agent.fill.notice: security copy has not been reviewed",
    ]);
    expect(mark("action.save")).toEqual([]);
  });

  it("accepts a missing ordinary key", () => {
    const errors = check(({ pl }) => {
      delete pl["action.save"];
    }, release);
    expect(errors).toEqual([]);
  });
});

describe("metadata", () => {
  it.each([
    ["a missing entry", { "action.save": undefined }, "meta: action.save: has no entry"],
    [
      "an entry without description",
      { "action.save": { description: "", tags: [], machine: [] } },
      "has no description",
    ],
    [
      "an unknown tag",
      { "action.save": { description: "x", tags: ["secure"], machine: [] } },
      'unknown tag "secure"',
    ],
    [
      "a mark without translation",
      { "action.save": { description: "x", tags: [], machine: ["ja"] } },
      'machine mark for "ja"',
    ],
  ])("rejects %s", (_, patch, reason) => {
    const errors = check(({ meta }) => {
      for (const [key, value] of Object.entries(patch)) {
        if (value === undefined) delete meta[key];
        else meta[key] = value as never;
      }
    });
    expect(errors.join("\n")).toContain(reason);
  });

  it("keeps the agent-fill notice exactly as specified", () => {
    const errors = check(({ en }) => {
      en["agent.fill.notice"] = "Filled by AI";
    });
    expect(errors).toEqual(['en: agent.fill.notice: must read "Filled by agent via Oriel"']);
  });

  it("requires a name for every item type", () => {
    expect(check(() => {}, { itemTypes: ["login"] })).toEqual([
      'en: item.type.login: item type "login" has no name',
    ]);
  });
});

describe("shipped catalogs", () => {
  const catalogs = loadCatalogs();

  it("are valid in all thirteen languages", () => {
    expect(checkCatalogs(catalogs, { itemTypes: loadRegistry().itemTypes })).toEqual([]);
    expect(Object.keys(catalogs.locales).sort()).toEqual([...LOCALES].sort());
  });

  it("are ready for a release", () => {
    expect(checkCatalogs(catalogs, { release: true })).toEqual([]);
  });

  it("report the keys that fall back to English", () => {
    const { "action.save": _, ...ko } = catalogs.locales.ko ?? {};
    const report = coverage({ ...catalogs, locales: { ...catalogs.locales, ko } });
    expect(report.ko?.missing).toEqual(["action.save"]);
    expect(report.ko?.translated).toBe((report.ko?.total ?? 0) - 1);
  });
});

it("lists arguments in order of first use", () => {
  expect(argumentsOf(parseMessage("{b} and {a} and {b}"))).toEqual(["b", "a"]);
  expect(argumentsOf(parseMessage("{n, plural, one {# {a}} other {# {a}}}"))).toEqual(["n", "a"]);
});

describe("approval prompts", () => {
  it.each(LOCALES)("keep the names in %s apart, so none can blend into the next", (locale) => {
    const catalog = loadCatalogs().locales[locale] ?? {};
    const adjacent = Object.entries(catalog).filter(([, text]) => /\}\s*\{/.test(text));
    expect(adjacent.filter(([, text]) => !text.includes(", plural, "))).toEqual([]);
  });
});
