import { expect, it } from "vitest";
import { tsFormat } from "../build/formats/ts.ts";
import { color, motion, radius, typography } from "../generated/ts/tokens.ts";
import { itFollowsTheReferencePattern } from "./format-helpers.ts";

itFollowsTheReferencePattern(tsFormat);

it("exports typed constants for every mode and motion variant", () => {
  expect(color.light.action.primary.bg).toBe("#1e4258");
  expect(color.dark.action.primary.bg).toBe("#a9d0e3");
  expect(color.highContrast.surface.base).toBe("#000000");
  expect(radius.md).toBe("8px");
  expect(Object.values(motion.reduced.duration)).toEqual(["0ms", "0ms", "0ms", "0ms"]);
});

it("emits text styles that apply to an element unchanged", () => {
  expect(typography.secret).toEqual({
    fontFamily: '"JetBrains Mono", ui-monospace, monospace',
    fontSize: "15px",
    fontWeight: 400,
    lineHeight: 1.5,
    letterSpacing: "0px",
    fontFeatureSettings: '"liga" 0, "clig" 0, "calt" 0',
  });
});
