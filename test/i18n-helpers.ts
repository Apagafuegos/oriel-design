import { loadCatalogs } from "../build/i18n/catalog.ts";
import { catalogEntries, type Entry, messageFor } from "../build/i18n/entries.ts";
import type { Locale } from "../build/locales.ts";
import type { MessageKey } from "../generated/i18n/ts/index.ts";
import * as runtime from "../generated/i18n/ts/index.ts";

export const catalogs = loadCatalogs();
export const entries = catalogEntries(catalogs);
export const COUNTS = [0, 1, 2, 5, 12, 21, 22, 25, 1_000_000];

export const entryOf = (key: string) => entries.find((entry) => entry.key === key) as Entry;

/** Sample arguments, with characters that each format has to escape. */
export function sampleArgs(entry: Entry, count = 3): Record<string, string | number> {
  return Object.fromEntries(
    entry.args.map((name) => [name, name === entry.pluralArg ? count : `<${name} 100%>`]),
  );
}

/** The text of the TypeScript export, which the other platforms must equal. */
export async function reference(
  key: string,
  locale: Locale,
  args: Record<string, string | number>,
): Promise<string> {
  const module = await import(`../generated/i18n/ts/${locale}.ts`);
  const format = runtime.formatMessage as (
    catalog: runtime.Catalog,
    key: MessageKey,
    args?: unknown,
  ) => string;
  return format(module[locale], key as MessageKey, args);
}

/** Every message once, plural messages once per count. */
export const samples = (locale: Locale) =>
  entries.flatMap((entry) =>
    (messageFor(entry, locale).kind === "plural" ? COUNTS : [undefined]).map((count) => ({
      entry,
      count,
      args: sampleArgs(entry, count),
    })),
  );

/** An entry whose English text needs every escape. */
export const TRICKY: Entry = {
  key: "test.tricky",
  description: "Escapes",
  args: ["host"],
  pluralArg: undefined,
  messages: {
    en: { kind: "text", parts: [`@ 100% "a" 'b' \\ <c> & \u00a0`, { arg: "host" }] },
  },
  unreviewed: [],
};
