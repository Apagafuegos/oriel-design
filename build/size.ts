import { readFileSync } from "node:fs";
import { join } from "node:path";
import { gzipSync } from "node:zlib";
import { COMPACT_LEXICON, compileCompact } from "./lexicon/compile.ts";
import { loadSources } from "./lexicon/data.ts";
import { isMain, REPO_ROOT } from "./paths.ts";

export interface SizeLimit {
  readonly name: string;
  readonly path: string;
  /** Bytes after `gzip -9`. */
  readonly limit: number;
}

export const gzipSize = (content: string | Buffer) => gzipSync(content, { level: 9 }).length;

/** Size of the content-script form with one language alone, largest first. */
export function sizePerLocale(root = REPO_ROOT): [locale: string, bytes: number][] {
  const sources = loadSources(root);
  return sources.locales
    .map((vocabulary): [string, number] => {
      const { locale } = vocabulary;
      const categories = Object.fromEntries(
        Object.entries(sources.vetoes.categories).map(([name, rule]) => [
          name,
          { ...rule, keywords: { [locale]: rule.keywords[locale] ?? [] } },
        ]),
      ) as unknown as typeof sources.vetoes.categories;
      const alone = compileCompact({ ...sources, locales: [vocabulary], vetoes: { categories } });
      return [locale, gzipSize(JSON.stringify(alone.keys))];
    })
    .sort(([, a], [, b]) => b - a);
}

/** Measures the committed files. Reports the size per language when the content-script form is too big. */
export function checkSizes(limits: readonly SizeLimit[], root = REPO_ROOT) {
  const errors: string[] = [];
  const report = limits.map(({ name, path, limit }) => {
    const size = gzipSize(readFileSync(join(root, path)));
    if (size > limit) {
      const locales = path === COMPACT_LEXICON ? sizePerLocale(root) : [];
      const detail = locales.map(([locale, bytes]) => `${locale} ${bytes}`).join(", ");
      errors.push(
        `${path}: ${size} bytes gzipped, ${size - limit} over the limit of ${limit}` +
          (detail === "" ? "" : `; keywords per locale: ${detail}`),
      );
    }
    return `${name}: ${size} of ${limit} bytes gzipped`;
  });
  return { report, errors };
}

if (isMain(import.meta.url)) {
  const limits = JSON.parse(readFileSync(join(REPO_ROOT, "size-limit.json"), "utf8"));
  const { report, errors } = checkSizes(limits);
  for (const line of report) console.log(line);
  for (const error of errors) console.error(error);
  if (errors.length > 0) process.exitCode = 1;
}
