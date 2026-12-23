import { describe, expect, it } from "vitest";
import { renderTokens } from "../build/build-tokens.ts";
import { BuildError } from "../build/errors.ts";
import { FORMATS } from "../build/formats/index.ts";
import { compareDumps, expectedDumps, readCommittedDumps } from "../build/parity.ts";
import { loadTokenFiles, PLATFORMS, type Platform } from "../build/token-source.ts";
import { dumpWithLiterals } from "./format-helpers.ts";

const files = loadTokenFiles();
const expected = expectedDumps(files);
const formatOf = (platform: Platform) => {
  const format = FORMATS.find((candidate) => candidate.platform === platform);
  if (format === undefined) throw new Error(`no format for ${platform}`);
  return format;
};

it("finds the same value for every token in all five committed outputs", () => {
  expect(compareDumps(readCommittedDumps(), expected)).toEqual([]);
});

it("lets platforms differ only in declared font families", () => {
  const varying = Object.keys(expected.css).filter(
    (id) => new Set(PLATFORMS.map((platform) => expected[platform][id])).size > 1,
  );
  expect(varying.length).toBeGreaterThan(0);
  expect(varying.filter((id) => !/^typography\.\w+\.fontFamily$/.test(id))).toEqual([]);
});

describe("a wrong unit on one platform", () => {
  const brokenKotlin = { dimension: (value: number) => `${value}.sp` };

  it("is reported with the token, the platform and both values", () => {
    const dumps = {
      ...readCommittedDumps(),
      kotlin: dumpWithLiterals(formatOf("kotlin"), brokenKotlin),
    };
    const errors = compareDumps(dumps, expected);
    expect(errors).toContain('radius.md: kotlin emits "8.sp", expected "8px"');
    expect(errors.every((error) => error.includes("kotlin"))).toBe(true);
  });

  it("stops the build before it returns any output", async () => {
    const kotlin = formatOf("kotlin");
    const broken = { ...kotlin, literals: { ...kotlin.literals, ...brokenKotlin } };
    const formats = FORMATS.map((format) => (format === kotlin ? broken : format));
    await expect(renderTokens(files, formats)).rejects.toThrow(BuildError);
  });

  it.each<[Platform, (value: number) => string]>([
    ["css", (value) => `${value}rem`],
    ["ts", (value) => `"${value}rem"`],
    ["rust", (value) => `${value}.0`],
    ["swift", (value) => `Duration.milliseconds(${value})`],
  ])("is noticed on %s as well", (platform, dimension) => {
    const dump = dumpWithLiterals(formatOf(platform), { dimension });
    expect(dump["radius.md"]).not.toBe(expected[platform]["radius.md"]);
  });
});

it("reports a platform without a dump", () => {
  const { swift: _, ...others } = readCommittedDumps();
  expect(compareDumps(others, expected)).toEqual(["swift: no normalized dump"]);
});
