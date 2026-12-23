import { LOCALES, type Locale } from "../locales.ts";
import { type Entry, I18N_SOURCE, joinParts } from "./entries.ts";
import { COUNT, type Part } from "./message.ts";

/** `fill.confirm.crossOrigin` to `oriel_fill_confirm_cross_origin`. */
export const resourceName = (key: string) =>
  `oriel_${key.replaceAll(".", "_").replace(/[A-Z]/g, (letter) => `_${letter.toLowerCase()}`)}`;

/** Escapes for XML and for the Android resource compiler. */
function escapeText(text: string, formatted: boolean): string {
  const escaped = text
    .replace(/[\\'"]/g, "\\$&")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    // The compiler collapses unquoted white space.
    .replaceAll("\u00a0", "\\u00A0");
  // Only strings with arguments are used as format strings.
  return formatted ? escaped.replaceAll("%", "%%") : escaped;
}

function renderParts(parts: readonly Part[], entry: Entry): string {
  const placeholder = (name: string) =>
    name === COUNT || name === entry.pluralArg
      ? `%${entry.args.indexOf(entry.pluralArg as string) + 1}$d`
      : `%${entry.args.indexOf(name) + 1}$s`;
  const text = joinParts(
    parts,
    (literal) => escapeText(literal, entry.args.length > 0),
    placeholder,
  );
  // A leading @ or ? would be read as a reference.
  return text.replace(/^[@?]/, "\\$&");
}

function renderLocale(entries: readonly Entry[], locale: Locale): string {
  const resources = entries.flatMap((entry) => {
    const message = entry.messages[locale];
    // Android falls back to the English file by itself.
    if (message === undefined) return [];
    const name = resourceName(entry.key);
    const comment = locale === "en" ? [`    <!-- ${entry.description} -->`] : [];
    if (message.kind === "text") {
      return [
        ...comment,
        `    <string name="${name}">${renderParts(message.parts, entry)}</string>`,
      ];
    }
    return [
      ...comment,
      `    <plurals name="${name}">`,
      ...Object.entries(message.cases).map(
        ([category, parts]) =>
          `        <item quantity="${category}">${renderParts(parts, entry)}</item>`,
      ),
      "    </plurals>",
    ];
  });
  return [
    '<?xml version="1.0" encoding="utf-8"?>',
    `<!-- ${I18N_SOURCE} -->`,
    "<resources>",
    ...resources,
    "</resources>",
    "",
  ].join("\n");
}

/** Path below `res/` to content. */
export function renderAndroid(entries: readonly Entry[]): Map<string, string> {
  return new Map(
    LOCALES.map((locale) => [
      `${locale === "en" ? "values" : `values-${locale}`}/strings.xml`,
      renderLocale(entries, locale),
    ]),
  );
}
