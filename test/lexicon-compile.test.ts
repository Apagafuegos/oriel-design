import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { gzipSync } from "node:zlib";
import { describe, expect, it } from "vitest";
import {
  COMPACT_LEXICON,
  compileCompact,
  FULL_LEXICON,
  renderLexicon,
} from "../build/lexicon/compile.ts";
import { buildLexicon, loadSources, loadVectors } from "../build/lexicon/data.ts";
import { checkVectors } from "../build/lexicon/vectors.ts";
import { LOCALES } from "../build/locales.ts";
import { REPO_ROOT } from "../build/paths.ts";
import { checkSizes, type SizeLimit, sizePerLocale } from "../build/size.ts";
import { type CompactLexicon, decodeLexicon, encodeMeaning } from "../lexicon/reference/compact.ts";
import type { Lexicon } from "../lexicon/reference/score.ts";

const readJson = <T>(path: string): T => JSON.parse(readFileSync(join(REPO_ROOT, path), "utf8"));

const sources = loadSources();
const reference = buildLexicon(sources);
const compact = readJson<CompactLexicon>(COMPACT_LEXICON);
const decoded = decodeLexicon(compact);

const entries = ({ keywords }: Lexicon) =>
  [...keywords]
    .map(([key, meanings]) => `${key} ${meanings.map(encodeMeaning).sort().join(" ")}`)
    .sort();

describe("content-script form", () => {
  it("restores every keyword with its meanings", () => {
    expect(entries(decoded)).toEqual(entries(reference));
  });

  it("keeps the thresholds, the weights and the veto rules", () => {
    const { schemaVersion, dataVersion, tieBreak, ...scoring } =
      readJson<Record<string, unknown>>("lexicon/scoring.json");
    expect(decoded.scoring).toEqual(scoring);
    for (const [category, { scope, absolute }] of Object.entries(sources.vetoes.categories)) {
      expect(decoded.vetoRules).toHaveProperty(category, { scope, absolute });
    }
  });

  it.each(LOCALES)("classifies the vectors of %s like the reference", (locale) => {
    expect(checkVectors(loadVectors(locale).vectors, decoded)).toEqual([]);
  });

  it("does not depend on the order of the sources", () => {
    const reversed = compileCompact({ ...sources, locales: sources.locales.toReversed() });
    expect(reversed).toEqual(compact);
  });
});

it("ships the whole data set in the full package", () => {
  const full = JSON.parse(renderLexicon(REPO_ROOT).get(FULL_LEXICON) as string);
  expect(full.locales).toHaveLength(LOCALES.length);
  for (const name of ["scoring", "vetoes"]) {
    expect(full[name]).toEqual(readJson(`lexicon/${name}.json`));
  }
  expect(full.frames).toEqual(readJson<{ frames: unknown }>("lexicon/frames.json").frames);
  expect(full.quirks).toEqual(readJson<{ quirks: unknown }>("lexicon/quirks.json").quirks);
});

describe("size gate", () => {
  const limits = readJson<SizeLimit[]>("size-limit.json");

  it("keeps the agreed budgets of 12 KB and 60 KB", () => {
    expect(limits.map(({ path, limit }) => [path, limit])).toEqual([
      [COMPACT_LEXICON, 12 * 1024],
      [FULL_LEXICON, 60 * 1024],
    ]);
    expect(checkSizes(limits).errors).toEqual([]);
  });

  it("names the excess and the size per locale when the content-script form is too big", () => {
    const size = gzipSync(readFileSync(join(REPO_ROOT, COMPACT_LEXICON)), { level: 9 }).length;
    const { errors } = checkSizes([{ name: "x", path: COMPACT_LEXICON, limit: size - 1 }]);
    expect(errors).toHaveLength(1);
    expect(errors[0]).toContain(`${size} bytes gzipped, 1 over the limit of ${size - 1}`);
    for (const locale of LOCALES) expect(errors[0]).toMatch(new RegExp(`\\b${locale} \\d{3,4}\\b`));
  });

  it("measures the size after compression", () => {
    const root = mkdtempSync(join(tmpdir(), "oriel-design-"));
    try {
      const path = "generated/file.json";
      mkdirSync(dirname(join(root, path)));
      writeFileSync(join(root, path), "a".repeat(10_000));
      expect(checkSizes([{ name: "x", path, limit: 100 }], root).errors).toEqual([]);
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  });

  it("lists the largest language first", () => {
    const sizes = sizePerLocale().map(([, bytes]) => bytes);
    expect(sizes).toEqual(sizes.toSorted((a, b) => b - a));
  });
});
