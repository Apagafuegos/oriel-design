import { randomBytes } from "node:crypto";
import { gzipSync } from "node:zlib";
import { describe, expect, it } from "vitest";
import { standaloneIcons } from "../build/icons/index.ts";
import { assetName, drawableName, loadRegistry } from "../build/icons/registry.ts";
import { renderSprite, SPRITE_LIMIT_BYTES } from "../build/icons/sprite.ts";
import { ICON_LIMIT_BYTES, renderStandalone } from "../build/icons/standalone.ts";

const icons = standaloneIcons(loadRegistry());
const noisyPath = (length: number) =>
  `<path d="M${[...randomBytes(length)].map((byte) => (byte % 24) + 0.5).join(" ")}"/>`;
const master = (content: string) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor">${content}</svg>`;

describe("standalone icons", () => {
  it.each([...icons])("%s keeps within the size limit and inherits the color", (_, svg) => {
    expect(Buffer.byteLength(svg)).toBeLessThanOrEqual(ICON_LIMIT_BYTES);
    expect(svg).toContain("currentColor");
    expect(svg).not.toMatch(/class=|<!--/);
  });

  it("rejects an icon above the limit", () => {
    expect(() => renderStandalone("item.big", master(noisyPath(2000)))).toThrow(
      /item\.big: \d+ bytes exceed the limit of 2048/,
    );
  });
});

describe("sprite", () => {
  it("has one symbol per registry icon", () => {
    const ids = [...renderSprite(icons).matchAll(/<symbol id="([^"]+)"/g)].map(([, id]) => id);
    expect(ids).toEqual(Object.keys(loadRegistry().icons).map(assetName));
    expect(gzipSync(renderSprite(icons)).length).toBeLessThan(SPRITE_LIMIT_BYTES);
  });

  it("rejects a sprite above the limit", () => {
    const heavy = new Map(
      Array.from({ length: 300 }, (_, index) => [`item.i${index}`, `${master(noisyPath(400))}\n`]),
    );
    expect(() => renderSprite(heavy)).toThrow(/sprite: \d+ bytes gzipped exceed the limit/);
  });
});

it("derives platform names from the semantic name", () => {
  expect(assetName("item.apiKey")).toBe("oriel-item-api-key");
  expect(drawableName("item.apiKey")).toBe("oriel_ic_item_api_key");
});
