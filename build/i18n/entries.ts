import { LOCALES, type Locale } from "../locales.ts";
import type { Catalogs } from "./catalog.ts";
import { argumentsOf, COUNT, type Message, type Part, parseMessage } from "./message.ts";

/** One key with everything an exporter needs. */
export interface Entry {
  readonly key: string;
  readonly description: string;
  /** Argument names in the order of the English text, which fixes their position everywhere. */
  readonly args: readonly string[];
  /** Name of the argument that selects the plural case. */
  readonly pluralArg: string | undefined;
  readonly messages: Readonly<Partial<Record<Locale, Message>>>;
  readonly unreviewed: readonly Locale[];
}

export function catalogEntries({ meta, locales }: Catalogs): Entry[] {
  return Object.entries(locales.en ?? {}).map(([key, english]) => {
    const source = parseMessage(english);
    const translated = LOCALES.flatMap((locale) => {
      const text = locales[locale]?.[key];
      return text === undefined ? [] : [[locale, parseMessage(text)] as const];
    });
    return {
      key,
      description: meta.keys[key]?.description ?? "",
      args: argumentsOf(source),
      pluralArg: source.kind === "plural" ? source.arg : undefined,
      messages: Object.fromEntries(translated),
      unreviewed: meta.keys[key]?.machine ?? [],
    };
  });
}

/** The message a client shows: the translation, or English when there is none. */
export const messageFor = (entry: Entry, locale: Locale) =>
  (entry.messages[locale] ?? entry.messages.en) as Message;

/** Joins parts, with separate treatment of literal text and arguments. */
export function joinParts(
  parts: readonly Part[],
  text: (literal: string) => string,
  argument: (name: string) => string,
): string {
  return parts.map((part) => (typeof part === "string" ? text(part) : argument(part.arg))).join("");
}

/** Text with `{name}` arguments and `#` for the plural number, as in the sources. */
export const templateOf = (parts: readonly Part[]) =>
  joinParts(
    parts,
    (literal) => literal,
    (name) => (name === COUNT ? "#" : `{${name}}`),
  );

export const I18N_SOURCE = "Do not edit. Generated from i18n/ by `pnpm i18n:build`.";
