import type { Leaf, LeafValues } from "../leaves.ts";
import {
  camel,
  hexColor,
  indent,
  inGroup,
  LINE_COMMENT_HEADER,
  type PlatformFormat,
  parseWith,
  plainGroups,
  rgbaDigits,
  snake,
  textStyles,
} from "./format.ts";

const VARIANTS: Record<NonNullable<Leaf["scope"]>, string> = {
  light: "LIGHT",
  dark: "DARK",
  highContrast: "HIGH_CONTRAST",
  full: "MOTION",
  reduced: "MOTION_REDUCED",
};

const TYPES: Partial<Record<Leaf["type"], string>> = {
  color: "Rgba8",
  dimension: "Px",
  integer: "i32",
  duration: "Duration",
  easing: "CubicBezier",
  shadow: "Shadow",
};

const float = (value: number) => (Number.isInteger(value) ? `${value}.0` : String(value));
const px = (value: number) => `Px(${float(value)})`;
const color = (hex: string) =>
  `Rgba8::new(${(rgbaDigits(hex).match(/../g) ?? []).map((byte) => `0x${byte}`).join(", ")})`;

const FLOAT = "(-?\\d+\\.\\d+)";
const PX = `Px\\(${FLOAT}\\)`;
const RGBA = "Rgba8::new\\(0x(\\w\\w), 0x(\\w\\w), 0x(\\w\\w), 0x(\\w\\w)\\)";

const screaming = (path: readonly string[]) => snake(path).toUpperCase();

export const rustFormat: PlatformFormat = {
  platform: "rust",
  file: "oriel_theme.rs",
  packageCopy: "packages/oriel-theme/src/tokens.rs",
  literals: {
    color,
    dimension: px,
    textDimension: px,
    lineHeight: float,
    integer: String,
    duration: (value) => `Duration::from_millis(${value})`,
    easing: (points) => `CubicBezier::new(${points.map(float).join(", ")})`,
    fontFamily: (names) => `&[${names.map((name) => `"${name}"`).join(", ")}]`,
    fontWeight: String,
    fontFeatures: (features) =>
      `&[${Object.entries(features)
        .map(([tag, value]) => `("${tag}", ${value})`)
        .join(", ")}]`,
    shadow: (shadow) =>
      `Shadow { color: ${color(shadow.color)}, offset_x: ${px(shadow.offsetX)}, ` +
      `offset_y: ${px(shadow.offsetY)}, blur: ${px(shadow.blur)}, spread: ${px(shadow.spread)} }`,
  },
  parsers: {
    color: parseWith(new RegExp(`^${RGBA}$`), (...bytes) => hexColor(bytes.join(""))),
    dimension: parseWith(new RegExp(`^${PX}$`), Number),
    textDimension: parseWith(new RegExp(`^${PX}$`), Number),
    lineHeight: parseWith(new RegExp(`^${FLOAT}$`), Number),
    integer: parseWith(/^(-?\d+)$/, Number),
    duration: parseWith(/^Duration::from_millis\((\d+)\)$/, Number),
    easing: parseWith(
      new RegExp(`^CubicBezier::new\\(${FLOAT}, ${FLOAT}, ${FLOAT}, ${FLOAT}\\)$`),
      (...points) => points.map(Number) as unknown as LeafValues["easing"],
    ),
    fontFamily: parseWith(/^&\[(.*)\]$/, (list = "") =>
      Array.from(list.matchAll(/"([^"]+)"/g), ([, name = ""]) => name),
    ),
    fontWeight: parseWith(/^(\d{3})$/, Number),
    fontFeatures: parseWith(/^&\[(.*)\]$/, (list = "") =>
      Object.fromEntries(
        Array.from(list.matchAll(/\("(\w{4})", (\d+)\)/g), ([, tag, value]) => [
          tag,
          Number(value),
        ]),
      ),
    ),
    shadow: parseWith(
      new RegExp(
        `^Shadow \\{ color: ${RGBA}, offset_x: ${PX}, offset_y: ${PX}, blur: ${PX}, spread: ${PX} \\}$`,
      ),
      (r, g, b, a, x, y, blur, spread) => ({
        color: hexColor([r, g, b, a].join("")),
        offsetX: Number(x),
        offsetY: Number(y),
        blur: Number(blur),
        spread: Number(spread),
      }),
    ),
  },
  blockName: /^pub (?:const|mod|struct) (\w+)/,
  entries: [/^pub const (\w+): [^=]+ = (.+);$/, /^(\w+): (.+),$/],
  locations: ({ group, scope, path }) => {
    if (scope !== undefined) return [`${VARIANTS[scope]}/${snake(path)}`];
    if (group === "typography") {
      const [style = "", ...property] = path;
      return [`typography/${screaming([style])}/${snake(property)}`];
    }
    return [`${snake([group])}/${screaming(path)}`];
  },

  render(leaves, literal) {
    const struct = (name: string, doc: string, members: readonly Leaf[]) =>
      `/// ${doc}\n#[derive(Clone, Copy, Debug, PartialEq)]\npub struct ${name} {\n${indent(
        members.flatMap((leaf) => [
          `/// ${leaf.description}`,
          `pub ${snake(leaf.path)}: ${TYPES[leaf.type]},`,
        ]),
      )}}\n`;
    const fields = (members: readonly Leaf[], path: (leaf: Leaf) => readonly string[]) =>
      members.map((leaf) => `${snake(path(leaf))}: ${literal(leaf)},`);
    const constant = (type: string, scope: NonNullable<Leaf["scope"]>, doc: string) =>
      `/// ${doc}\npub const ${VARIANTS[scope]}: ${type} = ${type} {\n${indent(
        fields(
          leaves.filter((leaf) => leaf.scope === scope),
          (leaf) => leaf.path,
        ),
      )}};\n`;

    const modules = plainGroups(leaves).map((group) => {
      const members = inGroup(leaves, group);
      if (group === "typography") {
        const styles = [...textStyles(leaves)].flatMap(([name, style]) => [
          "",
          `/// ${style[0]?.description}`,
          `pub const ${screaming([name])}: TextStyle = TextStyle {`,
          ...fields(style, (leaf) => leaf.path.slice(1)).map((line) => `    ${line}`),
          "};",
        ]);
        return `/// Text styles.\npub mod typography {\n${indent(["use crate::{Px, TextStyle};", ...styles])}}\n`;
      }
      const types = new Set(members.map((leaf) => TYPES[leaf.type] as string));
      const imports = [...(types.has("Shadow") ? ["Px", "Rgba8", "Shadow"] : types)].filter(
        (type) => type !== "i32",
      );
      const use =
        imports.length === 0
          ? []
          : [`use crate::${imports.length === 1 ? imports[0] : `{${imports.join(", ")}}`};`, ""];
      return `/// The \`${camel([group])}\` tokens.\npub mod ${snake([group])} {\n${indent([
        ...use,
        ...members.flatMap((leaf) => [
          `/// ${leaf.description}`,
          `pub const ${screaming(leaf.path)}: ${TYPES[leaf.type]} = ${literal(leaf)};`,
        ]),
      ])}}\n`;
    });

    return [
      `${LINE_COMMENT_HEADER}\nuse core::time::Duration;\n`,
      "use crate::{CubicBezier, Rgba8};\n",
      struct("Theme", "Semantic colors of one mode.", inGroup(leaves, "color", "light")),
      constant("Theme", "light", "Light mode."),
      constant("Theme", "dark", "Dark mode."),
      constant("Theme", "highContrast", "High-contrast mode, on black surfaces."),
      struct("Motion", "Durations and easings.", inGroup(leaves, "motion", "full")),
      constant("Motion", "full", "Default motion."),
      constant("Motion", "reduced", "Motion when the system asks to reduce it."),
      ...modules,
    ].join("\n");
  },
};
