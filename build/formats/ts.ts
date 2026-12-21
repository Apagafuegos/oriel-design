import type { Leaf, LeafType } from "../leaves.ts";
import { cssLiterals, cssParsers } from "./css.ts";
import {
  inGroup,
  LINE_COMMENT_HEADER,
  type LiteralTable,
  type ParserTable,
  type PlatformFormat,
  plainGroups,
} from "./format.ts";

const TYPES = `export type HexColor = \`#\${string}\`;
export type Px = \`\${number}px\`;
export type Ms = \`\${number}ms\`;
/** CSS easing function. */
export type Easing = \`cubic-bezier(\${string})\`;

/** Text style whose properties can be assigned to an element's style as they are. */
export interface TextStyle {
  readonly fontFamily: string;
  readonly fontSize: Px;
  readonly fontWeight: number;
  readonly lineHeight: number;
  readonly letterSpacing: Px;
  readonly fontFeatureSettings: string;
}
`;

const TYPE_NAMES: Partial<Record<LeafType, string>> = {
  color: "HexColor",
  duration: "Ms",
  easing: "Easing",
};

const NUMERIC = new Set<LeafType>(["lineHeight", "integer", "fontWeight"]);
const quoted = (type: LeafType) => !NUMERIC.has(type);

const mapTable = <T extends LiteralTable | ParserTable>(
  table: T,
  wrap: (type: LeafType, convert: (input: never) => unknown) => unknown,
): T =>
  Object.fromEntries(
    Object.entries(table).map(([type, convert]) => [type, wrap(type as LeafType, convert)]),
  ) as unknown as T;

/** Path inside the exported constant. */
const segments = (leaf: Leaf) => [
  ...(leaf.scope === undefined ? [] : [leaf.scope]),
  ...leaf.path.map((name) => (name === "fontFeatures" ? "fontFeatureSettings" : name)),
];

/** Prints leaves as nested braces, one entry per line. */
function nest(
  leaves: readonly Leaf[],
  entry: (name: string, leaf: Leaf) => string[],
  open: (name: string) => string,
  close: string,
  path: (leaf: Leaf) => readonly string[],
  depth = 0,
): string {
  const pad = "  ".repeat(depth + 1);
  let text = "";
  for (const [name, group] of Map.groupBy(leaves, (leaf) => path(leaf)[depth] as string)) {
    const [first] = group as [Leaf];
    if (path(first).length === depth + 1) {
      text += entry(name, first)
        .map((line) => `${pad}${line}\n`)
        .join("");
    } else {
      text += `${pad}${open(name)}\n${nest(group, entry, open, close, path, depth + 1)}${pad}${close}\n`;
    }
  }
  return text;
}

export const tsFormat: PlatformFormat = {
  platform: "ts",
  file: "tokens.ts",
  literals: mapTable(cssLiterals, (type, convert) =>
    quoted(type) ? (value: never) => JSON.stringify(convert(value)) : convert,
  ),
  parsers: mapTable(cssParsers, (type, convert) => (literal: string) => {
    if (!quoted(type)) return convert(literal as never);
    return literal.startsWith('"') ? convert(JSON.parse(literal) as never) : undefined;
  }),
  blockName: /^(?:export const )?(\w+)(?:: \w+ =|:| =) \{$/,
  entries: [/^(\w+): (.+),$/],
  locations: (leaf) => [[leaf.group, ...segments(leaf)].join("/")],

  render(leaves, literal) {
    const values = (group: readonly Leaf[]) =>
      nest(
        group,
        (name, leaf) => [`${name}: ${literal(leaf)},`],
        (name) => `${name}: {`,
        "},",
        segments,
      );
    const members = (group: readonly Leaf[]) =>
      nest(
        group,
        (name, leaf) => [
          `/** ${leaf.description} */`,
          `readonly ${name}: ${TYPE_NAMES[leaf.type]};`,
        ],
        (name) => `readonly ${name}: {`,
        "};",
        (leaf) => leaf.path,
      );
    const variants = (
      group: string,
      name: string,
      setName: string,
      scopes: NonNullable<Leaf["scope"]>[],
    ) =>
      [
        `export interface ${name} {\n${members(inGroup(leaves, group, scopes[0]))}}\n`,
        `export interface ${setName} {\n${scopes.map((scope) => `  readonly ${scope}: ${name};\n`).join("")}}\n`,
        `export const ${group}: ${setName} = {\n${values(leaves.filter((leaf) => leaf.group === group))}};\n`,
      ].join("\n");
    const plain = plainGroups(leaves).map((group) => {
      const type = group === "typography" ? " satisfies Record<string, TextStyle>" : "";
      return `export const ${group} = {\n${values(inGroup(leaves, group))}} as const${type};\n`;
    });
    return [
      LINE_COMMENT_HEADER,
      TYPES,
      variants("color", "SemanticColors", "ColorModes", ["light", "dark", "highContrast"]),
      variants("motion", "Motion", "MotionVariants", ["full", "reduced"]),
      ...plain,
    ].join("\n");
  },
};
