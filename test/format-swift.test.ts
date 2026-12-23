import { expect, it } from "vitest";
import { swiftFormat } from "../build/formats/swift.ts";
import { buildFormat, itFollowsTheReferencePattern } from "./format-helpers.ts";

itFollowsTheReferencePattern(swiftFormat);

it("maps interface text to SF Pro and secrets to JetBrains Mono", async () => {
  const { dump, text } = await buildFormat(swiftFormat);
  expect(dump["typography.body.fontFamily"]).toBe("SF Pro|Helvetica Neue");
  expect(dump["typography.secret.fontFamily"]).toBe("JetBrains Mono|Menlo");
  expect(text).toContain('fontFeatures: ["liga": 0, "clig": 0, "calt": 0]');
});

it("lets every semantic color follow the system appearance", async () => {
  const { text } = await buildFormat(swiftFormat);
  const declared = text.match(/public let \w+: Color/g) ?? [];
  const adaptive =
    text.match(/self\.(\w+) = Color\(orielLight: light\.\1, dark: dark\.\1\)/g) ?? [];
  expect(adaptive).toHaveLength(declared.length);
});

it("ends no argument list with a comma", async () => {
  const { text } = await buildFormat(swiftFormat);
  expect(text).not.toMatch(/,\n\s*\)/);
});
