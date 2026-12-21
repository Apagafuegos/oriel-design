import { existsSync, globSync, readFileSync } from "node:fs";
import { basename, join } from "node:path";
import { Ajv2020, type ErrorObject, type ValidateFunction } from "ajv/dist/2020.js";
import type { LocaleVocabulary, VetoVocabulary } from "../lexicon/reference/types.ts";
import { checkFrames, type FrameFile } from "./lexicon/frames.ts";
import { checkQuirks, type QuirkFile } from "./lexicon/quirks.ts";
import { checkVocabulary } from "./lexicon/vocabulary.ts";
import { LOCALES } from "./locales.ts";
import { isMain, REPO_ROOT } from "./paths.ts";

export const SCHEMA_NAMES = ["locale", "vetoes", "scoring", "frames", "quirks", "vectors"] as const;
export type SchemaName = (typeof SCHEMA_NAMES)[number];

export interface ValidationResult {
  readonly checked: string[];
  readonly errors: string[];
}

function readJson(file: string): unknown {
  return JSON.parse(readFileSync(file, "utf8"));
}

export function loadValidators(root = REPO_ROOT): Record<SchemaName, ValidateFunction> {
  // strictRequired cannot see that `anyOf: [{ required }]` refers to the enclosing properties.
  const ajv = new Ajv2020({ allErrors: true, strict: true, strictRequired: false });
  const read = (name: string) =>
    readJson(join(root, "lexicon/schema", `${name}.schema.json`)) as object;
  ajv.addSchema(read("common"));
  return Object.fromEntries(
    SCHEMA_NAMES.map((name) => [name, ajv.compile(read(name))]),
  ) as unknown as Record<SchemaName, ValidateFunction>;
}

export function describeError(error: ErrorObject): string {
  const at = error.instancePath || "/";
  const extra = error.params as { additionalProperty?: string; allowedValues?: unknown[] };
  if (extra.additionalProperty !== undefined) {
    return `${at}: unknown property "${extra.additionalProperty}"`;
  }
  if (extra.allowedValues !== undefined) {
    return `${at}: must be one of ${extra.allowedValues.join(", ")}`;
  }
  return `${at}: ${error.message}`;
}

/** Schema for a path relative to `lexicon/`, or undefined when no schema covers it. */
function schemaFor(file: string): SchemaName | undefined {
  if (/^locales\/[^/]+\.json$/.test(file)) return "locale";
  if (/^vectors\/[^/]+\.json$/.test(file)) return "vectors";
  const name = /^(vetoes|scoring|frames|quirks)\.json$/.exec(file)?.[1];
  return name as SchemaName | undefined;
}

function requiredFiles(): string[] {
  return [
    "vetoes.json",
    "scoring.json",
    "frames.json",
    "quirks.json",
    ...LOCALES.flatMap((locale) => [`locales/${locale}.json`, `vectors/${locale}.json`]),
  ];
}

export interface ValidateOptions {
  /** Also require every file and a review of each frame within the last year. */
  readonly release?: boolean;
  /** Date that frame reviews are compared with. */
  readonly today?: Date;
}

/**
 * Validates every JSON file under `lexicon/`. A file without a schema is an error, so new data
 * cannot ship unvalidated. With `release`, every required file must also exist.
 */
export function validateLexicon(
  root = REPO_ROOT,
  { release = false, today = new Date() }: ValidateOptions = {},
): ValidationResult {
  const validators = loadValidators(root);
  const lexicon = join(root, "lexicon");
  const checked: string[] = [];
  const errors: string[] = [];
  const vocabularies: LocaleVocabulary[] = [];
  let vetoes: VetoVocabulary | undefined;
  const files = globSync("**/*.json", { cwd: lexicon })
    .filter((file) => !file.startsWith("schema/"))
    .sort();

  for (const file of files) {
    const label = `lexicon/${file}`;
    const name = schemaFor(file);
    if (name === undefined) {
      errors.push(`${label}: no schema covers this file`);
      continue;
    }
    checked.push(label);
    let data: unknown;
    try {
      data = readJson(join(lexicon, file));
    } catch (error) {
      errors.push(`${label}: ${(error as Error).message}`);
      continue;
    }
    const validate = validators[name];
    if (!validate(data)) {
      errors.push(...(validate.errors ?? []).map((error) => `${label}: ${describeError(error)}`));
      continue;
    }
    const locale = (data as { locale?: string }).locale;
    if (locale !== undefined && locale !== basename(file, ".json")) {
      errors.push(`${label}: locale "${locale}" does not match the file name`);
    }
    // The schema has just confirmed these shapes.
    if (name === "locale") vocabularies.push(data as LocaleVocabulary);
    if (name === "vetoes") vetoes = data as VetoVocabulary;
    const semantic =
      name === "frames"
        ? checkFrames(data as FrameFile, today, { release })
        : name === "quirks"
          ? checkQuirks(data as QuirkFile)
          : [];
    errors.push(...semantic.map((error) => `${label}: ${error}`));
  }

  errors.push(...checkVocabulary(vocabularies, vetoes));

  if (release) {
    for (const file of requiredFiles()) {
      if (!existsSync(join(lexicon, file))) errors.push(`lexicon/${file}: required for release`);
    }
  }
  return { checked, errors };
}

if (isMain(import.meta.url)) {
  const { checked, errors } = validateLexicon(REPO_ROOT, {
    release: process.argv.includes("--release"),
  });
  for (const error of errors) console.error(error);
  console.log(
    `validate: ${SCHEMA_NAMES.length} schemas compiled, ${checked.length} data files checked, ${errors.length} errors`,
  );
  if (errors.length > 0) process.exitCode = 1;
}
