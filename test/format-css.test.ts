import { expect, it } from "vitest";
import { renderTokens } from "../build/build-tokens.ts";
import { readDump } from "../build/dump.ts";
import { BuildError } from "../build/errors.ts";
import { cssFormat } from "../build/formats/css.ts";
import { sourceLeaves } from "../build/leaves.ts";
import { runStyleDictionary } from "../build/style-dictionary.ts";
import { buildFormat, itFollowsTheReferencePattern } from "./format-helpers.ts";
import { copyTokenFiles, patchToken } from "./token-helpers.ts";

itFollowsTheReferencePattern(cssFormat);

it("reports a dark value that differs between the system and the selected theme", async () => {
  const { text } = await buildFormat(cssFormat);
  const edited = text.replace(
    "--pk-color-surface-base: #09090b;",
    "--pk-color-surface-base: #09090c;",
  );
  const dump = readDump(cssFormat, edited, sourceLeaves(copyTokenFiles(), "css"));
  expect(dump["dark/color.surface.base"]).toBe("#09090cff / #09090bff");
});

it("switches ligatures off for secrets and falls back to a monospace family", async () => {
  const { text } = await buildFormat(cssFormat);
  expect(text).toContain(
    '--pk-typography-secret-font-family: "JetBrains Mono", ui-monospace, monospace;',
  );
  expect(text).toContain('--pk-typography-secret-font-features: "liga" 0, "clig" 0, "calt" 0;');
});

it("fails on a broken alias before returning any output", async () => {
  const files = copyTokenFiles();
  patchToken(files, "light", "color.text.brand", { $value: "{color.green.750}" });
  await expect(renderTokens(files)).rejects.toThrow(BuildError);
  // Style Dictionary refuses it too, even without the lint in front.
  await expect(runStyleDictionary(files, [cssFormat])).rejects.toThrow(/could not be found/);
});
