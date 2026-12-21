import { existsSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { classify, type Lexicon } from "../../lexicon/reference/score.ts";
import { type Locale, localesFromArguments } from "../locales.ts";
import { isMain, REPO_ROOT } from "../paths.ts";
import { buildLexicon, loadSources, loadVectors, type Vector } from "./data.ts";

const comparable = ({ ambiguous, ...expected }: Vector["expected"]) =>
  JSON.stringify([
    Object.entries(expected.tokens).sort(([a], [b]) => (a < b ? -1 : 1)),
    [expected.kind, expected.score, expected.veto, ambiguous ?? false],
  ]);

/** Compares every vector with the classifier. Each difference names the vector and both results. */
export function checkVectors(vectors: readonly Vector[], lexicon: Lexicon): string[] {
  return vectors.flatMap(({ id, input, expected }) => {
    const actual = classify(input, lexicon);
    if (comparable(actual) === comparable(expected)) return [];
    return [`${id}: expected ${JSON.stringify(expected)}, got ${JSON.stringify(actual)}`];
  });
}

/** Fills in tokens and score. Kind, veto and ambiguity stay the author's decision. */
function update(locale: Locale, lexicon: Lexicon): void {
  const file = loadVectors(locale);
  const vectors = file.vectors.map((vector) => {
    const { tokens, kind, score, veto } = classify(vector.input, lexicon);
    const intended = vector.expected;
    return {
      ...vector,
      expected: {
        tokens,
        kind: intended.kind,
        score: kind === intended.kind && veto === intended.veto ? score : intended.score,
        veto: intended.veto,
        ...(intended.ambiguous === true ? { ambiguous: true } : {}),
      },
    };
  });
  const path = join(REPO_ROOT, "lexicon/vectors", `${locale}.json`);
  writeFileSync(path, `${JSON.stringify({ ...file, vectors }, null, 2)}\n`);
}

if (isMain(import.meta.url)) {
  const lexicon = buildLexicon(loadSources());
  const errors: string[] = [];
  let checked = 0;
  for (const locale of localesFromArguments()) {
    if (!existsSync(join(REPO_ROOT, "lexicon/vectors", `${locale}.json`))) {
      errors.push(`${locale}: has no vectors`);
      continue;
    }
    if (process.argv.includes("--update")) update(locale, lexicon);
    const { vectors } = loadVectors(locale);
    checked += vectors.length;
    errors.push(...checkVectors(vectors, lexicon));
  }
  for (const error of errors) console.error(error);
  console.log(`vectors: ${checked} checked, ${errors.length} errors`);
  if (errors.length > 0) process.exitCode = 1;
}
