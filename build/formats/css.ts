import type { Leaf, LeafValues } from "../leaves.ts";
import {
  HEADER_LINES,
  inGroup,
  kebab,
  type LiteralTable,
  type ParserTable,
  type PlatformFormat,
  parseWith,
} from "./format.ts";

const BASE = ":root, :host";
const DARK_QUERY = "@media (prefers-color-scheme: dark)";
const REDUCED_QUERY = "@media (prefers-reduced-motion: reduce)";
/** Follows the system scheme until the client selects a theme. */
const UNSET_THEME = ":root:not([data-oriel-theme]), :host(:not([data-oriel-theme]))";
const selected = (attribute: string) => `:root[${attribute}], :host([${attribute}])`;
const DARK = selected('data-oriel-theme="dark"');
const HIGH_CONTRAST = selected('data-oriel-theme="high-contrast"');
const REDUCED = selected('data-oriel-motion="reduced"');

const SCOPE_BLOCKS: Record<NonNullable<Leaf["scope"]>, string[]> = {
  light: [BASE],
  dark: [`${DARK_QUERY}/${UNSET_THEME}`, DARK],
  highContrast: [HIGH_CONTRAST],
  full: [BASE],
  reduced: [`${REDUCED_QUERY}/${BASE}`, REDUCED],
};

/** Also used by the TypeScript format, whose values are CSS strings. */
export const cssLiterals: LiteralTable = {
  color: (hex) => hex,
  dimension: (value) => `${value}px`,
  // px rather than rem: overlays run inside pages that control the root font size.
  textDimension: (value) => `${value}px`,
  lineHeight: String,
  integer: String,
  duration: (value) => `${value}ms`,
  easing: (points) => `cubic-bezier(${points.join(", ")})`,
  fontFamily: (names) =>
    names.map((name) => (/^[a-z-]+$/.test(name) ? name : `"${name}"`)).join(", "),
  fontWeight: String,
  fontFeatures: (features) =>
    Object.entries(features)
      .map(([tag, value]) => `"${tag}" ${value}`)
      .join(", ") || "normal",
  shadow: ({ color, offsetX, offsetY, blur, spread }) =>
    `${offsetX}px ${offsetY}px ${blur}px ${spread}px ${color}`,
};

const COLOR = "#[0-9a-f]{6}(?:[0-9a-f]{2})?";
const PX = "(-?[\\d.]+)px";

export const cssParsers: ParserTable = {
  color: parseWith(new RegExp(`^(${COLOR})$`), (hex) => hex),
  dimension: parseWith(new RegExp(`^${PX}$`), Number),
  textDimension: parseWith(new RegExp(`^${PX}$`), Number),
  lineHeight: parseWith(/^([\d.]+)$/, Number),
  integer: parseWith(/^(-?\d+)$/, Number),
  duration: parseWith(/^(\d+)ms$/, Number),
  easing: parseWith(
    /^cubic-bezier\(([\d.]+), ([\d.]+), ([\d.]+), ([\d.]+)\)$/,
    (...points) => points.map(Number) as unknown as LeafValues["easing"],
  ),
  fontFamily: (literal) => literal.split(", ").map((name) => name.replace(/^"(.*)"$/, "$1")),
  fontWeight: parseWith(/^(\d{3})$/, Number),
  fontFeatures: (literal) =>
    literal === "normal"
      ? {}
      : Object.fromEntries(
          Array.from(literal.matchAll(/"(\w{4})" (\d+)/g), ([, tag, value]) => [
            tag,
            Number(value),
          ]),
        ),
  shadow: parseWith(
    new RegExp(`^${PX} ${PX} ${PX} ${PX} (${COLOR})$`),
    (x, y, blur, spread, color = "") => ({
      color,
      offsetX: Number(x),
      offsetY: Number(y),
      blur: Number(blur),
      spread: Number(spread),
    }),
  ),
};

const property = (leaf: Leaf) => `--oriel-${kebab([leaf.group, ...leaf.path])}`;

export const cssFormat: PlatformFormat = {
  platform: "css",
  file: "tokens.css",
  literals: cssLiterals,
  parsers: cssParsers,
  blockName: /^(.+) \{$/,
  entries: [/^(--oriel-[a-z0-9-]+): (.+);$/],
  locations: (leaf) =>
    (leaf.scope === undefined ? [BASE] : SCOPE_BLOCKS[leaf.scope]).map(
      (block) => `${block}/${property(leaf)}`,
    ),

  render(leaves, literal) {
    const declare = (leaf: Leaf) => `${property(leaf)}: ${literal(leaf)};`;
    const block = (selector: string, lines: string[], depth = 0) => {
      const pad = "  ".repeat(depth);
      const body = lines.map((line) => `${pad}  ${line}\n`).join("");
      return `${pad}${selector} {\n${body}${pad}}\n`;
    };
    const colors = (scope: Leaf["scope"], scheme: string) => [
      `color-scheme: ${scheme};`,
      ...inGroup(leaves, "color", scope).map(declare),
    ];
    const dark = colors("dark", "dark");
    const reduced = inGroup(leaves, "motion", "reduced").map(declare);
    return [
      `/*\n${HEADER_LINES.map((line) => ` * ${line}\n`).join("")} */\n`,
      block(BASE, [
        ...colors("light", "light"),
        ...leaves.filter((leaf) => leaf.scope === undefined).map(declare),
        ...inGroup(leaves, "motion", "full").map(declare),
      ]),
      `${DARK_QUERY} {\n${block(UNSET_THEME, dark, 1)}}\n`,
      block(DARK, dark),
      block(HIGH_CONTRAST, colors("highContrast", "dark")),
      `${REDUCED_QUERY} {\n${block(BASE, reduced, 1)}}\n`,
      block(REDUCED, reduced),
    ].join("\n");
  },
};
