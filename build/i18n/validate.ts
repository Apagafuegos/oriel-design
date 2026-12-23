import { loadRegistry } from "../icons/registry.ts";
import { isLocale, LOCALES, type Locale, localesFromArguments } from "../locales.ts";
import { isMain } from "../paths.ts";
import { type Catalogs, isSecurity, loadCatalogs } from "./catalog.ts";
import {
  argumentsOf,
  COUNT,
  type Message,
  MessageError,
  parseMessage,
  pluralCategories,
} from "./message.ts";

/** Fixed by the specification: every client shows exactly this text for an agent fill. */
const FIXED_ENGLISH: Readonly<Record<string, string>> = {
  "agent.fill.notice": "Filled by agent via Oriel",
};
const TAGS = ["security"];
const META_KEYS = ["description", "tags", "machine"];

export interface Coverage {
  readonly total: number;
  readonly translated: number;
  /** Keys that consumers receive in English. */
  readonly missing: readonly string[];
  /** Keys whose translation awaits review. */
  readonly unreviewed: readonly string[];
}

export interface CheckOptions {
  readonly locales?: readonly Locale[];
  readonly release?: boolean;
  readonly itemTypes?: readonly string[];
}

const difference = (a: readonly string[], b: readonly string[]) =>
  a.filter((name) => !b.includes(name));

function compareMessages(locale: Locale, message: Message, source: Message): string[] {
  const errors: string[] = [];
  const [own, expected] = [argumentsOf(message), argumentsOf(source)];
  for (const name of difference(expected, own)) errors.push(`missing placeholder {${name}}`);
  for (const name of difference(own, expected)) errors.push(`unknown placeholder {${name}}`);
  if (message.kind !== source.kind) return [...errors, `must be a ${source.kind} message`];
  if (message.kind === "plural" && source.kind === "plural") {
    if (message.arg !== source.arg) errors.push(`plural argument must be "${source.arg}"`);
    const [cases, required] = [Object.keys(message.cases), pluralCategories(locale)];
    for (const name of difference(required, cases)) errors.push(`missing plural case "${name}"`);
    for (const name of difference(cases, required)) errors.push(`unused plural case "${name}"`);
    for (const [name, parts] of Object.entries(message.cases)) {
      // Even "one" covers more than 1 in some languages, such as 21 in Russian.
      const hasCount = parts.some((part) => typeof part !== "string" && part.arg === COUNT);
      if (!hasCount) errors.push(`plural case "${name}" omits the number #`);
    }
  }
  return errors;
}

function checkMeta({ meta, locales }: Catalogs, itemTypes: readonly string[]): string[] {
  const errors: string[] = [];
  const english = locales.en ?? {};
  for (const key of difference(Object.keys(english), Object.keys(meta.keys))) {
    errors.push(`meta: ${key}: has no entry`);
  }
  for (const key of difference(Object.keys(meta.keys), Object.keys(english))) {
    errors.push(`en: ${key}: has no text`);
  }
  for (const type of itemTypes) {
    if (english[`item.type.${type}`] === undefined) {
      errors.push(`en: item.type.${type}: item type "${type}" has no name`);
    }
  }
  for (const [key, entry] of Object.entries(meta.keys)) {
    if (!/^[a-z][a-zA-Z]*(?:\.[a-z][a-zA-Z]*)+$/.test(key)) errors.push(`meta: ${key}: bad key`);
    if (!entry.description?.trim()) errors.push(`meta: ${key}: has no description`);
    for (const name of difference(Object.keys(entry), META_KEYS)) {
      errors.push(`meta: ${key}: unknown property "${name}"`);
    }
    for (const tag of difference(entry.tags, TAGS)) {
      errors.push(`meta: ${key}: unknown tag "${tag}"`);
    }
    for (const locale of entry.machine) {
      if (!isLocale(locale) || locale === "en" || locales[locale]?.[key] === undefined) {
        errors.push(`meta: ${key}: machine mark for "${locale}", which has no translation`);
      }
    }
  }
  return errors;
}

/** Checks the selected locales against English. A release also needs reviewed security copy. */
export function checkCatalogs(
  catalogs: Catalogs,
  { locales = LOCALES, release = false, itemTypes = [] }: CheckOptions = {},
): string[] {
  const { meta } = catalogs;
  const errors = checkMeta(catalogs, itemTypes);
  const sources = new Map<string, Message>();
  const parse = (locale: Locale, key: string, text: string): Message | undefined => {
    try {
      return parseMessage(text);
    } catch (error) {
      if (!(error instanceof MessageError)) throw error;
      errors.push(`${locale}: ${key}: ${error.message}`);
      return undefined;
    }
  };
  const english = catalogs.locales.en ?? {};
  for (const [key, text] of Object.entries(english)) {
    const message = parse("en", key, text);
    if (message !== undefined) sources.set(key, message);
    if (FIXED_ENGLISH[key] !== undefined && text !== FIXED_ENGLISH[key]) {
      errors.push(`en: ${key}: must read "${FIXED_ENGLISH[key]}"`);
    }
  }
  for (const key of difference(Object.keys(FIXED_ENGLISH), Object.keys(english))) {
    errors.push(`en: ${key}: is required`);
  }

  for (const locale of locales) {
    const catalog = catalogs.locales[locale];
    if (catalog === undefined) {
      errors.push(`${locale}: has no catalog`);
      continue;
    }
    for (const [key, text] of Object.entries(catalog)) {
      const source = sources.get(key);
      if (english[key] === undefined) errors.push(`${locale}: ${key}: unknown key`);
      if (source === undefined) continue;
      const message = locale === "en" ? source : parse(locale, key, text);
      if (message === undefined) continue;
      errors.push(
        ...compareMessages(locale, message, source).map((it) => `${locale}: ${key}: ${it}`),
      );
    }
    if (!release || locale === "en") continue;
    for (const key of Object.keys(english).filter((name) => isSecurity(meta, name))) {
      if (catalog[key] === undefined || catalog[key] === english[key]) {
        errors.push(`${locale}: ${key}: security copy is not translated`);
      } else if (meta.keys[key]?.machine.includes(locale)) {
        errors.push(`${locale}: ${key}: security copy has not been reviewed`);
      }
    }
  }
  return errors;
}

/** State of every locale except English. Published with the catalogs. */
export function coverage({ meta, locales }: Catalogs): Partial<Record<Locale, Coverage>> {
  const keys = Object.keys(locales.en ?? {});
  return Object.fromEntries(
    LOCALES.filter((locale) => locale !== "en").map((locale) => {
      const missing = keys.filter((key) => locales[locale]?.[key] === undefined);
      const unreviewed = keys.filter((key) => meta.keys[key]?.machine.includes(locale));
      return [
        locale,
        { total: keys.length, translated: keys.length - missing.length, missing, unreviewed },
      ];
    }),
  );
}

if (isMain(import.meta.url)) {
  const catalogs = loadCatalogs();
  const locales = localesFromArguments();
  const errors = checkCatalogs(catalogs, {
    locales,
    release: process.argv.includes("--release"),
    itemTypes: loadRegistry().itemTypes,
  });
  for (const error of errors) console.error(error);
  for (const [locale, { total, translated, unreviewed }] of Object.entries(coverage(catalogs))) {
    if (!locales.includes(locale as Locale)) continue;
    console.log(`${locale}: ${translated}/${total} translated, ${unreviewed.length} unreviewed`);
  }
  console.log(`i18n:check: ${locales.length} locales, ${errors.length} errors`);
  if (errors.length > 0) process.exitCode = 1;
}
