import { expect, it } from "vitest";
import { rustFormat } from "../build/formats/rust.ts";
import { buildFormat, itFollowsTheReferencePattern } from "./format-helpers.ts";

itFollowsTheReferencePattern(rustFormat);

it("emits one plain constant per mode and scale step", async () => {
  const { text } = await buildFormat(rustFormat);
  expect(text).toContain("pub const LIGHT: Theme = Theme {");
  expect(text).toContain("    focus_glow: Rgba8::new(0x16, 0xa3, 0x4a, 0x66),");
  expect(text).toContain("    pub const MD: Px = Px(6.0);");
  expect(text).toContain("    pub const PAGE_OVERLAY: i32 = 2147483647;");
});

it("depends on nothing but core", async () => {
  const { text } = await buildFormat(rustFormat);
  const imports = Array.from(text.matchAll(/\buse (\w+)/g), ([, root]) => root);
  expect(new Set(imports)).toEqual(new Set(["core", "crate"]));
});
