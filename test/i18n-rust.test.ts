import { expect, it } from "vitest";
import { templateOf } from "../build/i18n/entries.ts";
import { renderRust } from "../build/i18n/rust.ts";
import { LOCALES } from "../build/locales.ts";
import { entries, TRICKY } from "./i18n-helpers.ts";

const text = renderRust(entries);

/** The table as text: one block per locale, one line per message. */
const blocks = [...text.matchAll(/^ {4}\/\/ (\w\w)\n {4}\[\n([\s\S]*?)\n {4}\],$/gm)].map(
  ([, locale, lines]) => [locale, (lines as string).split("\n")] as const,
);

it("lists every message of every locale in enum order", () => {
  expect(blocks.map(([locale]) => locale)).toEqual([...LOCALES]);
  for (const [, lines] of blocks) expect(lines).toHaveLength(entries.length);
  expect(text.match(/^ {8}Self::\w+,$/gm)).toHaveLength(entries.length);
  expect(text).toContain(`[[Text; ${entries.length}]; ${LOCALES.length}]`);
});

it.each(["pl", "ru"] as const)("keeps every plural case of %s", (locale) => {
  const lines = blocks.find(([name]) => name === locale)?.[1] ?? [];
  for (const [index, entry] of entries.entries()) {
    const message = entry.messages[locale];
    if (message?.kind !== "plural") continue;
    const cases = [...(lines[index] as string).matchAll(/\(Category::(\w+), "([^"]*)"\)/g)];
    expect(cases.map(([, category, template]) => [category?.toLowerCase(), template])).toEqual(
      Object.entries(message.cases).map(([category, parts]) => [category, templateOf(parts)]),
    );
    expect(cases.map(([, category]) => category)).toEqual(["One", "Few", "Many", "Other"]);
  }
});

it("exports the plural selection of the JavaScript engine for the crate's own test", () => {
  expect(text).toContain("(super::Locale::Pl, 22, Category::Few)");
  expect(text).toContain("(super::Locale::Ru, 21, Category::One)");
  expect(text).toContain("(super::Locale::Ru, 11, Category::Many)");
});

it("escapes string literals", () => {
  expect(renderRust([TRICKY])).toContain(
    `Text::Plain("@ 100% \\"a\\" 'b' \\\\ <c> & \u00a0{host}")`,
  );
});
