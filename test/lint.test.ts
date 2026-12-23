import { expect, it } from "vitest";
import { lintTokens } from "../build/lint-tokens.ts";
import { loadTokenFiles } from "../build/token-source.ts";
import { copyTokenFiles, patchToken } from "./token-helpers.ts";

it("accepts the committed sources", () => {
  expect(lintTokens(loadTokenFiles())).toEqual([]);
});

const token = (type: string, value: unknown) => ({
  $type: type,
  $value: value,
  $description: "Test token.",
});

it.each<[string, string, string, Record<string, unknown> | undefined, string]>([
  [
    "a literal semantic value",
    "light",
    "color.action.primary.bg",
    { $value: "#15803d" },
    'tokens/semantic/light.json: color.action.primary.bg: semantic tokens must alias a primitive, found "#15803d"',
  ],
  [
    "a broken alias",
    "dark",
    "color.text.brand",
    { $value: "{color.steel.750}" },
    "tokens/semantic/dark.json: color.text.brand: alias {color.steel.750} does not exist",
  ],
  [
    "an alias to another semantic token",
    "light",
    "color.text.brand",
    { $value: "{color.action.primary.bg}" },
    "tokens/semantic/light.json: color.text.brand: alias {color.action.primary.bg} does not exist",
  ],
  [
    "an alias of the wrong type",
    "light",
    "color.text.brand",
    { $value: "{space.x1}" },
    "tokens/semantic/light.json: color.text.brand: is a color but {space.x1} is a dimension",
  ],
  [
    "a token missing in one mode",
    "dark",
    "color.status.danger.fg",
    undefined,
    'color.status.danger.fg: missing in mode "dark"',
  ],
  [
    "a missing description",
    "dimension",
    "radius.md",
    { $description: " " },
    "tokens/primitive/dimension.json: radius.md: missing $description",
  ],
  [
    "a missing type",
    "dimension",
    "radius.md",
    { $type: undefined },
    "tokens/primitive/dimension.json: radius.md: missing $type",
  ],
  [
    "a unit outside the format",
    "dimension",
    "radius.md",
    { $value: "6rem" },
    'tokens/primitive/dimension.json: radius.md: invalid dimension value "6rem"',
  ],
  [
    "a color literal outside color.json",
    "dimension",
    "elevation.low",
    {
      $value: { color: "#00000033", offsetX: "0px", offsetY: "1px", blur: "2px", spread: "0px" },
    },
    "tokens/primitive/dimension.json: elevation.low: color literals belong in tokens/primitive/color.json",
  ],
  [
    "a primitive defined twice",
    "motion",
    "radius.md",
    token("dimension", "6px"),
    "tokens/primitive/motion.json: radius.md: already defined in tokens/primitive/dimension.json",
  ],
  [
    "spacing off the 4 px grid",
    "dimension",
    "space.x1",
    { $value: "5px" },
    "space.x1: 5px is not a multiple of 4px",
  ],
  [
    "an undersized touch target",
    "dimension",
    "target.touchAndroid",
    { $value: "44px" },
    "target.touchAndroid: 44px is below the 48px minimum",
  ],
  [
    "a motion token without a reduced variant",
    "motion",
    "motion.reduced.duration.enter",
    undefined,
    'motion.full.duration.enter: has no "reduced" variant',
  ],
  [
    "reduced motion that still moves",
    "motion",
    "motion.reduced.duration.enter",
    { $value: "80ms" },
    "motion.reduced.duration.enter: reduced motion must be 0ms, found 80ms",
  ],
  [
    "secrets with ligatures",
    "typography",
    "typography.secret",
    { $extensions: {} },
    'typography.secret: secrets must disable the "calt" font feature',
  ],
  [
    "secrets in the interface family on one platform",
    "typography",
    "font.family.secret",
    { $extensions: { "com.oriel.design": { platforms: { swift: ["SF Pro", "Menlo"] } } } },
    'typography.secret: secrets must use JetBrains Mono, found ["SF Pro","Menlo"]',
  ],
])("rejects %s", (_, source, name, fields, message) => {
  const files = copyTokenFiles();
  patchToken(files, source, name, fields);
  expect(lintTokens(files)).toContain(message);
});

it("reports a circular alias instead of recursing", () => {
  const files = copyTokenFiles();
  patchToken(files, "dimension", "radius.sm", { $value: "{radius.md}" });
  patchToken(files, "dimension", "radius.md", { $value: "{radius.sm}" });
  expect(lintTokens(files)).toContain(
    "tokens/primitive/dimension.json: radius.sm: circular alias radius.md -> radius.sm -> radius.md",
  );
});
