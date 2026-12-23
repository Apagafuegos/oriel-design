import { LOCALES, type Locale } from "../locales.ts";
import { type Entry, I18N_SOURCE, messageFor, templateOf } from "./entries.ts";
import type { Message } from "./message.ts";

const pascal = (name: string) => name.charAt(0).toUpperCase() + name.slice(1);
const variant = (key: string) => key.split(".").map(pascal).join("");
const string = (text: string) => `"${text.replace(/["\\]/g, "\\$&")}"`;

function renderText(message: Message): string {
  if (message.kind === "text") return `Text::Plain(${string(templateOf(message.parts))})`;
  const cases = Object.entries(message.cases).map(
    ([category, parts]) => `(Category::${pascal(category)}, ${string(templateOf(parts))})`,
  );
  return `Text::Plural(${string(message.arg)}, &[${cases.join(", ")}])`;
}

/** Counts that reach every category of every launch language. */
const SAMPLE_COUNTS = [0, 1, 2, 4, 5, 11, 12, 14, 20, 21, 22, 25, 100, 101, 111, 112, 1_000_000];

/** Clippy wants separators in long numbers. */
const digits = (count: number) => count.toLocaleString("en").replaceAll(",", "_");

/** Categories as the JavaScript engine selects them. The crate's own rules are tested with them. */
function renderSamples(): string[] {
  return LOCALES.flatMap((locale) => {
    const rules = new Intl.PluralRules(locale);
    return SAMPLE_COUNTS.map(
      (count) =>
        `    (super::Locale::${pascal(locale)}, ${digits(count)}, Category::${pascal(rules.select(count))}),\n`,
    );
  });
}

/** Lookup table of the `oriel-theme` crate. The types it uses are written by hand in `i18n.rs`. */
export function renderRust(entries: readonly Entry[]): string {
  const table = (locale: Locale) =>
    [
      `    // ${locale}`,
      "    [",
      ...entries.map((entry) => `        ${renderText(messageFor(entry, locale))},`),
      "    ],",
    ].join("\n");
  return `// ${I18N_SOURCE}

use super::{Category, Text};

/// Key of a shared message.
#[derive(Clone, Copy, Debug, PartialEq, Eq, Hash)]
pub enum Message {
${entries.map(({ key, description }) => `    /// \`${key}\`: ${description}.\n    ${variant(key)},\n`).join("")}}

impl Message {
    /// Every message, in declaration order.
    pub const ALL: &[Self] = &[
${entries.map(({ key }) => `        Self::${variant(key)},\n`).join("")}    ];
}

/// Messages by locale, then by key, both in declaration order.
pub(super) static CATALOG: [[Text; ${entries.length}]; ${LOCALES.length}] = [
${LOCALES.map(table).join("\n")}
];

#[cfg(test)]
pub(super) const PLURAL_SAMPLES: &[(super::Locale, u64, Category)] = &[
${renderSamples().join("")}];
`;
}
