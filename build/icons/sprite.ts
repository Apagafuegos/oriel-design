import { gzipSync } from "node:zlib";
import { BuildError } from "../errors.ts";
import { assetName } from "./registry.ts";
import { splitIcon } from "./standalone.ts";

/** Upper limit of the gzipped sprite. */
export const SPRITE_LIMIT_BYTES = 40 * 1024;

/** One `<symbol>` per icon, used as `<svg><use href="#oriel-item-login"/></svg>`. */
export function renderSprite(icons: ReadonlyMap<string, string>): string {
  const symbols = [...icons].map(([name, svg]) => {
    const { presentation, shapes } = splitIcon(svg);
    return `<symbol id="${assetName(name)}" viewBox="0 0 24 24" ${presentation}>${shapes}</symbol>\n`;
  });
  const sprite = `<svg xmlns="http://www.w3.org/2000/svg">\n${symbols.join("")}</svg>\n`;
  const size = gzipSync(sprite, { level: 9 }).length;
  if (size > SPRITE_LIMIT_BYTES) {
    throw new BuildError([
      `sprite: ${size} bytes gzipped exceed the limit of ${SPRITE_LIMIT_BYTES}`,
    ]);
  }
  return sprite;
}
