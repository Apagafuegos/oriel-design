import { Resvg } from "@resvg/resvg-js";
import { describe, expect, it } from "vitest";
import { standaloneIcons } from "../build/icons/index.ts";
import { assetName, loadRegistry } from "../build/icons/registry.ts";
import { renderSprite } from "../build/icons/sprite.ts";
import { renderVectorDrawable } from "../build/icons/vector-drawable.ts";

const SIZE = 24;
const THRESHOLD = 0.02;
/** Coverage difference, out of 255, above which a pixel counts as different. */
const TOLERANCE = 32;

const icons = standaloneIcons(loadRegistry());
const sprite = renderSprite(icons);

function alpha(svg: string): number[] {
  const { pixels, width, height } = new Resvg(svg, {
    fitTo: { mode: "width", value: SIZE },
  }).render();
  expect([width, height]).toEqual([SIZE, SIZE]);
  return Array.from({ length: SIZE * SIZE }, (_, index) => pixels[index * 4 + 3] as number);
}

function difference(a: readonly number[], b: readonly number[]): number {
  const different = a.filter((value, index) => Math.abs(value - (b[index] as number)) > TOLERANCE);
  return different.length / a.length;
}

const fromSprite = (name: string) =>
  sprite
    .replace(/<\/svg>\n$/, `<use href="#${assetName(name)}" width="24" height="24"/></svg>`)
    .replace("<svg ", '<svg viewBox="0 0 24 24" ');

/** Draws a VectorDrawable with Android's defaults: no fill, no stroke, butt caps, miter joins. */
function drawableToSvg(xml: string): string {
  const attributes = (text: string) =>
    Object.fromEntries([...text.matchAll(/android:(\w+)="([^"]*)"/g)].map(([, k, v]) => [k, v]));
  const color = (argb: string | undefined) => (argb === undefined ? "none" : `#${argb.slice(3)}`);
  const root = attributes(/<vector([^>]*)>/.exec(xml)?.[1] ?? "");
  expect(xml).not.toContain("<group");
  const paths = [...xml.matchAll(/<path([^>]*)\/>/g)].map(([, text]) => {
    const path = attributes(text as string);
    return `<path d="${path.pathData}" fill="${color(path.fillColor)}" stroke="${color(path.strokeColor)}" stroke-width="${path.strokeWidth ?? 0}" stroke-linecap="${path.strokeLineCap ?? "butt"}" stroke-linejoin="${path.strokeLineJoin ?? "miter"}" fill-rule="${path.fillType === "evenOdd" ? "evenodd" : "nonzero"}"/>`;
  });
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${root.viewportWidth} ${root.viewportHeight}">${paths.join("")}</svg>`;
}

describe.each([...icons])("%s at 24 px", (name, svg) => {
  it("looks the same as sprite symbol, standalone SVG and VectorDrawable", async () => {
    const standalone = alpha(svg);
    const symbol = alpha(fromSprite(name));
    const drawable = alpha(drawableToSvg(await renderVectorDrawable(svg)));
    expect(standalone.some((value) => value > 0)).toBe(true);
    expect(difference(standalone, symbol)).toBeLessThanOrEqual(THRESHOLD);
    expect(difference(standalone, drawable)).toBeLessThanOrEqual(THRESHOLD);
    expect(difference(symbol, drawable)).toBeLessThanOrEqual(THRESHOLD);
  });
});

it("notices a drawable that lost its strokes", async () => {
  const svg = icons.get("item.login") as string;
  const broken = (await renderVectorDrawable(svg)).replace(/android:strokeWidth="2"/g, "");
  expect(difference(alpha(svg), alpha(drawableToSvg(broken)))).toBeGreaterThan(THRESHOLD);
});
