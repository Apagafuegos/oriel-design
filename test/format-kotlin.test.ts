import { expect, it } from "vitest";
import { kotlinFormat } from "../build/formats/kotlin.ts";
import { buildFormat, itFollowsTheReferencePattern } from "./format-helpers.ts";

itFollowsTheReferencePattern(kotlinFormat);

it("puts the alpha channel first, as Compose reads it", async () => {
  const { text } = await buildFormat(kotlinFormat);
  expect(text).toContain("focusGlow = Color(0x6616A34A),");
});

it("uses Dp for lengths, scalable sp for text and em for line height", async () => {
  const { text } = await buildFormat(kotlinFormat);
  expect(text).toContain("public val md: Dp = 6.dp\n");
  expect(text).toContain("fontSize = 14.sp,");
  expect(text).toContain("lineHeight = 1.5.em,");
});

it("maps interface text to Roboto Flex and secrets to JetBrains Mono", async () => {
  const { dump, text } = await buildFormat(kotlinFormat);
  expect(dump["typography.body.fontFamily"]).toBe("Roboto Flex|sans-serif");
  expect(dump["typography.secret.fontFamily"]).toBe("JetBrains Mono|monospace");
  expect(text).toContain(`fontFeatures = "'liga' 0, 'clig' 0, 'calt' 0",`);
});
