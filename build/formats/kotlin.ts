import type { Leaf, LeafValues } from "../leaves.ts";
import {
  camel,
  hexColor,
  indent,
  inGroup,
  LINE_COMMENT_HEADER,
  type PlatformFormat,
  parseWith,
  pascal,
  plainGroups,
  rgbaDigits,
  textStyles,
} from "./format.ts";

const TYPES: Partial<Record<Leaf["type"], string>> = {
  color: "Color",
  dimension: "Dp",
  integer: "Int",
  duration: "Duration",
  easing: "OrielCubicBezier",
  shadow: "OrielShadow",
};

const VARIANTS: Record<NonNullable<Leaf["scope"]>, string> = {
  light: "light",
  dark: "dark",
  highContrast: "highContrast",
  full: "motion",
  reduced: "reducedMotion",
};

const IMPORTS = [
  "androidx.compose.ui.graphics.Color",
  "androidx.compose.ui.text.font.FontWeight",
  "androidx.compose.ui.unit.Dp",
  "androidx.compose.ui.unit.dp",
  "androidx.compose.ui.unit.em",
  "androidx.compose.ui.unit.sp",
  "kotlin.time.Duration",
  "kotlin.time.Duration.Companion.milliseconds",
];

/** Compose reads `0xAARRGGBB`. */
const color = (hex: string) => {
  const digits = rgbaDigits(hex).toUpperCase();
  return `Color(0x${digits.slice(6)}${digits.slice(0, 6)})`;
};
const dp = (value: number) => `${value}.dp`;

const COLOR = "Color\\(0x([0-9A-F]{2})([0-9A-F]{6})\\)";
const NUMBER = "(-?\\d+(?:\\.\\d+)?)";
const DP = `${NUMBER}\\.dp`;

export const kotlinFormat: PlatformFormat = {
  platform: "kotlin",
  file: "OrielTokens.kt",
  literals: {
    color,
    dimension: dp,
    textDimension: (value) => `${value}.sp`,
    lineHeight: (value) => `${value}.em`,
    integer: String,
    duration: (value) => `${value}.milliseconds`,
    easing: (points) => `OrielCubicBezier(${points.map((point) => `${point}f`).join(", ")})`,
    fontFamily: (names) => `listOf(${names.map((name) => `"${name}"`).join(", ")})`,
    fontWeight: (value) => `FontWeight(${value})`,
    // Compose takes the CSS font-feature-settings syntax.
    fontFeatures: (features) =>
      `"${Object.entries(features)
        .map(([tag, value]) => `'${tag}' ${value}`)
        .join(", ")}"`,
    shadow: (shadow) =>
      `OrielShadow(color = ${color(shadow.color)}, offsetX = ${dp(shadow.offsetX)}, ` +
      `offsetY = ${dp(shadow.offsetY)}, blur = ${dp(shadow.blur)}, spread = ${dp(shadow.spread)})`,
  },
  parsers: {
    color: parseWith(new RegExp(`^${COLOR}$`), (alpha = "", rgb = "") => hexColor(rgb + alpha)),
    dimension: parseWith(new RegExp(`^${DP}$`), Number),
    textDimension: parseWith(new RegExp(`^${NUMBER}\\.sp$`), Number),
    lineHeight: parseWith(new RegExp(`^${NUMBER}\\.em$`), Number),
    integer: parseWith(/^(-?\d+)$/, Number),
    duration: parseWith(/^(\d+)\.milliseconds$/, Number),
    easing: parseWith(
      /^OrielCubicBezier\(([\d.]+)f, ([\d.]+)f, ([\d.]+)f, ([\d.]+)f\)$/,
      (...points) => points.map(Number) as unknown as LeafValues["easing"],
    ),
    fontFamily: parseWith(/^listOf\((.*)\)$/, (list = "") =>
      Array.from(list.matchAll(/"([^"]+)"/g), ([, name = ""]) => name),
    ),
    fontWeight: parseWith(/^FontWeight\((\d{3})\)$/, Number),
    fontFeatures: parseWith(/^"(.*)"$/, (list = "") =>
      Object.fromEntries(
        Array.from(list.matchAll(/'(\w{4})' (\d+)/g), ([, tag, value]) => [tag, Number(value)]),
      ),
    ),
    shadow: parseWith(
      new RegExp(
        `^OrielShadow\\(color = ${COLOR}, offsetX = ${DP}, offsetY = ${DP}, blur = ${DP}, spread = ${DP}\\)$`,
      ),
      (alpha = "", rgb = "", x, y, blur, spread) => ({
        color: hexColor(rgb + alpha),
        offsetX: Number(x),
        offsetY: Number(y),
        blur: Number(blur),
        spread: Number(spread),
      }),
    ),
  },
  blockName: /^public (?:val|object|data class) (\w+)/,
  entries: [/^public val (\w+): [^=]+ = (.+)$/, /^(\w+) = (.+),$/],
  locations: ({ group, scope, path }) => {
    if (scope !== undefined) return [`OrielTokens/${VARIANTS[scope]}/${camel(path)}`];
    if (group === "typography") {
      const [style = "", ...property] = path;
      return [`OrielTokens/Typography/${style}/${camel(property)}`];
    }
    return [`OrielTokens/${pascal([group])}/${camel(path)}`];
  },

  render(leaves, literal) {
    const dataClass = (name: string, doc: string, members: readonly Leaf[]) =>
      `/** ${doc} */\npublic data class ${name}(\n${indent(
        members.flatMap((leaf) => [
          `/** ${leaf.description} */`,
          `val ${camel(leaf.path)}: ${TYPES[leaf.type]},`,
        ]),
      )})\n`;
    const instance = (type: string, scope: NonNullable<Leaf["scope"]>, doc: string) => [
      `/** ${doc} */`,
      `public val ${VARIANTS[scope]}: ${type} = ${type}(`,
      ...leaves
        .filter((leaf) => leaf.scope === scope)
        .map((leaf) => `    ${camel(leaf.path)} = ${literal(leaf)},`),
      ")",
      "",
    ];
    const objects = plainGroups(leaves).flatMap((group, index) => {
      const body =
        group === "typography"
          ? [...textStyles(leaves)].flatMap(([name, style]) => [
              `/** ${style[0]?.description} */`,
              `public val ${name}: OrielTextStyle = OrielTextStyle(`,
              ...style.map((leaf) => `    ${camel(leaf.path.slice(1))} = ${literal(leaf)},`),
              ")",
            ])
          : inGroup(leaves, group).flatMap((leaf) => [
              `/** ${leaf.description} */`,
              `public val ${camel(leaf.path)}: ${TYPES[leaf.type]} = ${literal(leaf)}`,
            ]);
      return [
        ...(index === 0 ? [] : [""]),
        `/** The \`${group}\` tokens. */`,
        `public object ${pascal([group])} {`,
        ...body.map((line) => `    ${line}`),
        "}",
      ];
    });

    return [
      `${LINE_COMMENT_HEADER}\npackage com.oriel.design\n`,
      IMPORTS.map((name) => `import ${name}\n`).join(""),
      dataClass("OrielColors", "Semantic colors of one mode.", inGroup(leaves, "color", "light")),
      dataClass("OrielMotion", "Durations and easings.", inGroup(leaves, "motion", "full")),
      `/** Every design token. */\npublic object OrielTokens {\n${indent([
        ...instance("OrielColors", "light", "Light mode."),
        ...instance("OrielColors", "dark", "Dark mode."),
        ...instance("OrielColors", "highContrast", "High-contrast mode, on black surfaces."),
        ...instance("OrielMotion", "full", "Default motion."),
        ...instance("OrielMotion", "reduced", "Motion when the system asks to reduce it."),
        ...objects,
      ])}}\n`,
    ].join("\n");
  },
};
