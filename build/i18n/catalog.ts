import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { LOCALES, type Locale } from "../locales.ts";
import { REPO_ROOT } from "../paths.ts";

export interface KeyMeta {
  /** Context for translators. */
  readonly description: string;
  /** `security` keys must be translated and reviewed in every locale before a release. */
  readonly tags: readonly string[];
  /** Locales whose translation of this key no person or Master has reviewed. */
  readonly machine: readonly Locale[];
}
export interface Meta {
  readonly schemaVersion: 1;
  readonly keys: Readonly<Record<string, KeyMeta>>;
}
export type Catalog = Readonly<Record<string, string>>;

export interface Catalogs {
  readonly meta: Meta;
  readonly locales: Readonly<Partial<Record<Locale, Catalog>>>;
}

export function loadCatalogs(root = REPO_ROOT): Catalogs {
  const read = (name: string) => JSON.parse(readFileSync(join(root, "i18n", name), "utf8"));
  const present = LOCALES.filter((locale) => existsSync(join(root, "i18n", `${locale}.json`)));
  return {
    meta: read("meta.json"),
    locales: Object.fromEntries(present.map((locale) => [locale, read(`${locale}.json`)])),
  };
}

export const isSecurity = (meta: Meta, key: string) =>
  meta.keys[key]?.tags.includes("security") ?? false;
