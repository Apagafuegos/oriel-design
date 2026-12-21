import { describe, expect, it } from "vitest";
import {
  type ContrastPairs,
  checkContrast,
  contrastRatio,
  loadContrastPairs,
} from "../build/contrast.ts";
import { loadTokenFiles } from "../build/token-source.ts";
import { copyTokenFiles, patchToken } from "./token-helpers.ts";

const pairs = loadContrastPairs();
const withPairs = (extra: ContrastPairs["pairs"]): ContrastPairs => ({
  ...pairs,
  pairs: { ...pairs.pairs, ...extra },
});

it("accepts the committed palette in every mode", () => {
  const { errors, measurements } = checkContrast(loadTokenFiles(), pairs);
  expect(errors).toEqual([]);
  expect(new Set(measurements.map(({ mode }) => mode)).size).toBe(3);
});

describe("ratios agreed in design.md", () => {
  const { measurements } = checkContrast(loadTokenFiles(), pairs);
  const fg = "color.action.primary.fg";

  it.each([
    ["light", "color.text.default", "color.surface.base", 19.9],
    ["dark", "color.text.default", "color.surface.base", 19.06],
    ["light", "color.text.muted", "color.surface.base", 7.73],
    ["light", "color.text.muted", "color.surface.subtle", 7.03],
    ["dark", "color.text.muted", "color.surface.base", 7.76],
    ["dark", "color.text.muted", "color.surface.subtle", 5.81],
    ["light", fg, "color.action.primary.bg", 5.02],
    ["dark", fg, "color.action.primary.bg", 6.54],
    ["light", fg, "color.action.primary.hover", 7.13],
    ["dark", fg, "color.action.primary.hover", 8.55],
    ["light", fg, "color.action.primary.pressed", 9.11],
    ["dark", fg, "color.action.primary.pressed", 4.52],
    ["light", "color.text.brand", "color.surface.base", 5.02],
    ["light", "color.text.brand", "color.surface.raised", 4.81],
    ["light", "color.text.brand", "color.surface.subtle", 4.56],
    ["dark", "color.text.brand", "color.surface.base", 8.73],
    ["dark", "color.text.brand", "color.surface.raised", 7.78],
    ["light", "color.border.control", "color.surface.base", 4.83],
    ["dark", "color.border.control", "color.surface.raised", 3.67],
    ["dark", "color.border.control", "color.surface.base", 4.12],
    ["light", "color.status.danger.fg", "color.surface.base", 6.47],
    ["dark", "color.status.danger.fg", "color.surface.base", 7.19],
    ["dark", "color.status.danger.fg", "color.surface.raised", 6.4],
    ["light", "color.status.warning.fg", "color.surface.base", 5.02],
    ["dark", "color.status.warning.fg", "color.surface.base", 11.92],
  ])("%s %s on %s", (mode, foreground, background, expected) => {
    const found = measurements.find(
      (m) => m.mode === mode && m.foreground === foreground && m.background === background,
    );
    expect(found?.ratio).toBeCloseTo(expected, 2);
  });
});

it("rejects body text on the brand anchor with both ratios and the pair", () => {
  const { errors } = checkContrast(
    loadTokenFiles(),
    withPairs({ "color.surface.base": { role: "text", on: ["color.brand.anchor"] } }),
  );
  expect(errors).toContain(
    'color.surface.base (#ffffff) on color.brand.anchor (#16a34a) in mode "light": measured 3.2957:1, required 4.5:1',
  );
});

it("compares unrounded ratios", () => {
  // #777777 on white is 4.478:1, which one-decimal rounding would accept as 4.5.
  expect(contrastRatio("#777777", "#ffffff")).toBeCloseTo(4.478, 3);
  const files = copyTokenFiles();
  patchToken(files, "color", "color.zinc.600", { $value: "#777777" });
  expect(checkContrast(files, pairs).errors.join()).toContain("measured 4.4781:1, required 4.5:1");
});

it("holds high-contrast text to 7:1", () => {
  const files = copyTokenFiles();
  patchToken(files, "high-contrast", "color.text.muted", { $value: "{color.zinc.500}" });
  expect(checkContrast(files, pairs).errors.join()).toMatch(/high-contrast.*required 7:1/);
});

it("rejects a foreground without a declared background", () => {
  const files = copyTokenFiles();
  for (const mode of ["light", "dark", "high-contrast"]) {
    patchToken(files, mode, "color.status.info.fg", { $value: "{color.green.700}" });
  }
  expect(checkContrast(files, pairs).errors).toEqual([
    "color.status.info.fg: no declared background pair",
  ]);
  const empty = withPairs({ "color.text.muted": { role: "text", on: [] } });
  expect(checkContrast(loadTokenFiles(), empty).errors).toEqual([
    "color.text.muted: no declared background pair",
  ]);
});

it("rejects a translucent color in a pair", () => {
  const { errors } = checkContrast(
    loadTokenFiles(),
    withPairs({ "color.focus.glow": { role: "ui", on: ["color.surface.base"] } }),
  );
  expect(errors.join()).toContain("color.focus.glow: #16a34a66 is not opaque");
});

it("rejects names that no longer exist", () => {
  const stale = withPairs({ "color.text.gone": { role: "text", on: ["color.surface.base"] } });
  expect(checkContrast(loadTokenFiles(), stale).errors.join()).toContain(
    "color.text.gone: declared in contrast-pairs.json but not defined",
  );
});
