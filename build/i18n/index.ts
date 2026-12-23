import { BuildError } from "../errors.ts";
import { loadRegistry } from "../icons/registry.ts";
import { LOCALES } from "../locales.ts";
import { REPO_ROOT } from "../paths.ts";
import { renderAndroid } from "./android.ts";
import { renderApple } from "./apple.ts";
import { loadCatalogs } from "./catalog.ts";
import { catalogEntries } from "./entries.ts";
import { renderRust } from "./rust.ts";
import { renderTs } from "./ts.ts";
import { checkCatalogs, coverage } from "./validate.ts";

const ANDROID_RES = "generated/android/res";
const APPLE_CATALOG = "packages/apple/Sources/OrielDesign/Resources/Localizable.xcstrings";
const RUST_MESSAGES = "packages/oriel-theme/src/i18n/messages.rs";

/** Returns every catalog export by repository-relative path. */
export function renderI18n(root = REPO_ROOT): Map<string, string> {
  const catalogs = loadCatalogs(root);
  const problems = checkCatalogs(catalogs, { itemTypes: loadRegistry(root).itemTypes });
  if (problems.length > 0) throw new BuildError(problems);

  const entries = catalogEntries(catalogs);
  return new Map([
    ...[...renderTs(entries)].map(([file, text]) => [`generated/i18n/ts/${file}`, text] as const),
    ...[...renderAndroid(entries)].map(([file, text]) => [`${ANDROID_RES}/${file}`, text] as const),
    ["generated/i18n/coverage.json", `${JSON.stringify(coverage(catalogs), null, 2)}\n`],
    [APPLE_CATALOG, renderApple(entries)],
    [RUST_MESSAGES, renderRust(entries)],
  ]);
}

export const I18N_OWNS = [
  "generated/i18n",
  `${ANDROID_RES}/values`,
  ...LOCALES.map((locale) => `${ANDROID_RES}/values-${locale}`),
  APPLE_CATALOG,
  RUST_MESSAGES,
];
