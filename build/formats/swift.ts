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
  duration: "Duration",
  easing: "OrielCubicBezier",
};

const VARIANTS: Record<NonNullable<Leaf["scope"]>, string> = {
  light: "light",
  dark: "dark",
  highContrast: "highContrast",
  full: "motion",
  reduced: "reducedMotion",
};

/** SwiftUI names its weights instead of numbering them. */
const WEIGHTS: ReadonlyMap<number, string> = new Map([
  [100, "ultraLight"],
  [200, "thin"],
  [300, "light"],
  [400, "regular"],
  [500, "medium"],
  [600, "semibold"],
  [700, "bold"],
  [800, "heavy"],
  [900, "black"],
]);

const color = (hex: string) => `Color(orielRGBA: 0x${rgbaDigits(hex).toUpperCase()})`;
const points = (value: number) => `CGFloat(${value})`;

const COLOR = "Color\\(orielRGBA: 0x([0-9A-F]{8})\\)";
const NUMBER = "(-?\\d+(?:\\.\\d+)?)";
const POINTS = `CGFloat\\(${NUMBER}\\)`;

export const swiftFormat: PlatformFormat = {
  platform: "swift",
  file: "OrielTokens.swift",
  // SwiftPM rejects target paths outside the package root.
  packageCopy: "packages/apple/Sources/OrielDesign/OrielTokens.swift",
  literals: {
    color,
    dimension: points,
    textDimension: points,
    lineHeight: (value) => `CGFloat(${value})`,
    integer: String,
    duration: (value) => `Duration.milliseconds(${value})`,
    easing: ([x1, y1, x2, y2]) => `OrielCubicBezier(x1: ${x1}, y1: ${y1}, x2: ${x2}, y2: ${y2})`,
    fontFamily: (names) => `[${names.map((name) => `"${name}"`).join(", ")}]`,
    fontWeight: (value) => `Font.Weight.${WEIGHTS.get(value)}`,
    fontFeatures: (features) => {
      const entries = Object.entries(features).map(([tag, value]) => `"${tag}": ${value}`);
      return entries.length === 0 ? "[:]" : `[${entries.join(", ")}]`;
    },
    shadow: (shadow) =>
      `OrielShadow(color: ${color(shadow.color)}, offsetX: ${points(shadow.offsetX)}, ` +
      `offsetY: ${points(shadow.offsetY)}, blur: ${points(shadow.blur)}, spread: ${points(shadow.spread)})`,
  },
  parsers: {
    color: parseWith(new RegExp(`^${COLOR}$`), (rgba = "") => hexColor(rgba)),
    dimension: parseWith(new RegExp(`^${POINTS}$`), Number),
    textDimension: parseWith(new RegExp(`^${POINTS}$`), Number),
    lineHeight: parseWith(new RegExp(`^${POINTS}$`), Number),
    integer: parseWith(/^(-?\d+)$/, Number),
    duration: parseWith(/^Duration\.milliseconds\((\d+)\)$/, Number),
    easing: parseWith(
      /^OrielCubicBezier\(x1: ([\d.]+), y1: ([\d.]+), x2: ([\d.]+), y2: ([\d.]+)\)$/,
      (...values) => values.map(Number) as unknown as LeafValues["easing"],
    ),
    fontFamily: parseWith(/^\[(.*)\]$/, (list = "") =>
      Array.from(list.matchAll(/"([^"]+)"/g), ([, name = ""]) => name),
    ),
    fontWeight: (literal) =>
      [...WEIGHTS].find(([, name]) => literal === `Font.Weight.${name}`)?.[0],
    fontFeatures: parseWith(/^\[(.+)\]$/, (list = "") =>
      Object.fromEntries(
        Array.from(list.matchAll(/"(\w{4})": (\d+)/g), ([, tag, value]) => [tag, Number(value)]),
      ),
    ),
    shadow: parseWith(
      new RegExp(
        `^OrielShadow\\(color: ${COLOR}, offsetX: ${POINTS}, offsetY: ${POINTS}, blur: ${POINTS}, spread: ${POINTS}\\)$`,
      ),
      (rgba = "", x, y, blur, spread) => ({
        color: hexColor(rgba),
        offsetX: Number(x),
        offsetY: Number(y),
        blur: Number(blur),
        spread: Number(spread),
      }),
    ),
  },
  blockName: /^public (?:static let|enum|struct) (\w+)/,
  entries: [/^public static let (\w+) = (.+)$/, /^(\w+): (.+?),?$/],
  locations: ({ group, scope, path }) => {
    if (scope !== undefined) return [`OrielTokens/${VARIANTS[scope]}/${camel(path)}`];
    if (group === "typography") {
      const [style = "", ...property] = path;
      return [`OrielTokens/Typography/${style}/${camel(property)}`];
    }
    return [`OrielTokens/${pascal([group])}/${camel(path)}`];
  },

  render(leaves, literal) {
    const colors = inGroup(leaves, "color", "light");
    const struct = (name: string, doc: string, members: readonly Leaf[]) =>
      `/// ${doc}\npublic struct ${name}: Sendable, Equatable {\n${indent(
        members.flatMap((leaf) => [
          `/// ${leaf.description}`,
          `public let ${camel(leaf.path)}: ${TYPES[leaf.type]}`,
        ]),
      )}}\n`;
    /** Swift before 6.1 rejects a trailing comma in a call. */
    const call = (name: string, type: string, args: readonly string[]) => [
      `public static let ${name} = ${type}(`,
      ...args.map((arg, index) => `    ${arg}${index === args.length - 1 ? "" : ","}`),
      ")",
    ];
    const instance = (type: string, scope: NonNullable<Leaf["scope"]>, doc: string) => [
      `/// ${doc}`,
      ...call(
        VARIANTS[scope],
        type,
        leaves
          .filter((leaf) => leaf.scope === scope)
          .map((leaf) => `${camel(leaf.path)}: ${literal(leaf)}`),
      ),
      "",
    ];
    const enums = plainGroups(leaves).flatMap((group, index) => {
      const body =
        group === "typography"
          ? [...textStyles(leaves)].flatMap(([name, style]) => [
              `/// ${style[0]?.description}`,
              ...call(
                name,
                "OrielTextStyle",
                style.map((leaf) => `${camel(leaf.path.slice(1))}: ${literal(leaf)}`),
              ),
            ])
          : inGroup(leaves, group).flatMap((leaf) => [
              `/// ${leaf.description}`,
              `public static let ${camel(leaf.path)} = ${literal(leaf)}`,
            ]);
      return [
        ...(index === 0 ? [] : [""]),
        `/// The \`${group}\` tokens.`,
        `public enum ${pascal([group])} {`,
        ...body.map((line) => `    ${line}`),
        "}",
      ];
    });

    return [
      `${LINE_COMMENT_HEADER}\nimport SwiftUI\n`,
      struct("OrielColors", "Semantic colors of one mode.", colors),
      `extension OrielColors {\n${indent([
        "/// Colors that follow the light or dark appearance of the view they are used in.",
        "public init(light: OrielColors, dark: OrielColors) {",
        ...colors.map(({ path }) => {
          const name = camel(path);
          return `    self.${name} = Color(orielLight: light.${name}, dark: dark.${name})`;
        }),
        "}",
      ])}}\n`,
      struct("OrielMotion", "Durations and easings.", inGroup(leaves, "motion", "full")),
      `/// Every design token.\npublic enum OrielTokens {\n${indent([
        ...instance("OrielColors", "light", "Light mode."),
        ...instance("OrielColors", "dark", "Dark mode."),
        ...instance("OrielColors", "highContrast", "High-contrast mode, on black surfaces."),
        ...instance("OrielMotion", "full", "Default motion."),
        ...instance("OrielMotion", "reduced", "Motion when the system asks to reduce it."),
        ...enums,
      ])}}\n`,
    ].join("\n");
  },
};
