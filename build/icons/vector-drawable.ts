import svg2vectordrawable from "svg2vectordrawable";
import { splitIcon } from "./standalone.ts";

const HEADER = "<!-- Do not edit. Generated from icons/ by `pnpm icons:build`. -->";

/**
 * Converts an optimized icon. The converter ignores presentation attributes on `<svg>` and does not
 * know `currentColor`, so both are rewritten first. Android then tints the opaque black shapes with
 * the text color of the theme, or of the Compose `Icon` that draws them. Its strict mode is unusable:
 * it fails on every `stroke-linecap`. The visual test finds what it drops.
 */
export async function renderVectorDrawable(svg: string): Promise<string> {
  const { presentation, shapes } = splitIcon(svg);
  const source = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><g ${presentation}>${shapes}</g></svg>`;
  const xml = await svg2vectordrawable(source.replaceAll("currentColor", "#000000"), {
    floatPrecision: 3,
    tint: "?android:attr/textColorPrimary",
  });
  return `${HEADER}\n${xml.trim()}\n`;
}
