import { describe, expect, it } from "vitest";
import { loadSources } from "../build/lexicon/data.ts";
import { checkVocabulary } from "../build/lexicon/vocabulary.ts";
import type { FieldKind } from "../lexicon/reference/types.ts";

const { locales, vetoes } = loadSources();

type Lists = Partial<Record<FieldKind, { strong?: string[]; weak?: string[] }>>;

/** The shipped vocabulary of one language with extra keywords. */
function extend(name: string, lists: Lists) {
  return locales.map((vocabulary) => {
    if (vocabulary.locale !== name) return vocabulary;
    const fields = { ...vocabulary.fields };
    for (const [kind, { strong = [], weak = [] }] of Object.entries(lists)) {
      const field = fields[kind as FieldKind];
      fields[kind as FieldKind] = {
        strong: [...field.strong, ...strong],
        weak: [...field.weak, ...weak],
      };
    }
    return { ...vocabulary, fields };
  });
}

it("accepts the shipped vocabulary", () => {
  expect(checkVocabulary(locales, vetoes)).toEqual([]);
});

describe("strong keywords across field kinds", () => {
  it("rejects a duplicate within one language, however it is written", () => {
    const [error, ...others] = checkVocabulary(extend("de", { city: { strong: ["PASSWORT"] } }));
    expect(error).toContain('"passwort" (de fields.currentPassword)');
    expect(error).toContain('"PASSWORT" (de fields.city)');
    expect(others).toEqual([]);
  });

  it("rejects a duplicate between two languages, because they share one table", () => {
    const [error] = checkVocabulary(extend("fr", { region: { strong: ["Passwort"] } }));
    expect(error).toContain("(de fields.currentPassword)");
    expect(error).toContain("(fr fields.region)");
  });

  it("accepts the duplicate when one of the entries is weak", () => {
    expect(checkVocabulary(extend("de", { city: { weak: ["passwort"] } }))).toEqual([]);
  });

  it("rejects a field keyword that is also a veto", () => {
    const errors = checkVocabulary(extend("en", { company: { strong: ["captcha"] } }), vetoes);
    expect(errors.join()).toContain("vetoes.captcha");
  });
});

it.each([
  ["matches the same text as", { city: { weak: ["Ciudad", "ciudad"] } }],
  ["has no letters or digits", { city: { weak: ["***"] } }],
  ["is too short", { city: { strong: ["cd"] } }],
  ['script "latin" does not fit', { city: { weak: ["城市"] } }],
])("reports a keyword that %s", (reason, lists) => {
  expect(checkVocabulary(extend("es", lists)).join("\n")).toContain(reason);
});
