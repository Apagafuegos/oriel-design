import {
  type Mode,
  type OrielExtension,
  type Platform,
  primitiveTokens,
  resolveValue,
  semanticTokens,
  type Token,
  type TokenFile,
  tokenValue,
} from "./token-source.ts";

export interface Shadow {
  readonly color: string;
  readonly offsetX: number;
  readonly offsetY: number;
  readonly blur: number;
  readonly spread: number;
}

/** Platform-neutral value of each leaf type. Lengths are in px and durations in ms. */
export interface LeafValues {
  color: string;
  dimension: number;
  /** A length that follows the user's text size, such as a font size. */
  textDimension: number;
  /** Multiple of the font size. */
  lineHeight: number;
  integer: number;
  duration: number;
  easing: readonly [number, number, number, number];
  fontFamily: readonly string[];
  fontWeight: number;
  fontFeatures: Readonly<Record<string, number>>;
  shadow: Shadow;
}

export type LeafType = keyof LeafValues;
export type ColorScope = "light" | "dark" | "highContrast";
export type MotionScope = "full" | "reduced";

interface LeafBase {
  /** Stable key used by the normalized dumps, such as `light/color.text.default`. */
  readonly id: string;
  /** First path segment: `color`, `motion`, `space`, ... */
  readonly group: string;
  /** Variant the client selects at run time. Only colors and motion have one. */
  readonly scope?: ColorScope | MotionScope;
  /** Path below the group and scope. */
  readonly path: readonly string[];
  readonly description: string;
}

export type Leaf = {
  [T in LeafType]: LeafBase & { readonly type: T; readonly value: LeafValues[T] };
}[LeafType];

/** A token whose aliases are all resolved. Semantic tokens carry their mode. */
export interface ResolvedToken {
  readonly path: readonly string[];
  readonly mode?: Mode;
  readonly type: string;
  readonly value: unknown;
  readonly description: string;
  readonly extension: OrielExtension;
}

export const SCOPE_OF_MODE: Record<Mode, ColorScope> = {
  light: "light",
  dark: "dark",
  "high-contrast": "highContrast",
};

/** Raw scales that clients reach only through semantic colors and text styles. */
const INTERNAL_GROUPS = new Set(["color", "font"]);

const px = (value: unknown) => Number.parseFloat(value as string);

function toShadow(value: unknown): Shadow {
  const raw = value as Record<keyof Shadow, string>;
  return {
    color: raw.color,
    offsetX: px(raw.offsetX),
    offsetY: px(raw.offsetY),
    blur: px(raw.blur),
    spread: px(raw.spread),
  };
}

function toLeaves(token: ResolvedToken): Leaf[] {
  const [group = "", ...rest] = token.path;
  let scope: Leaf["scope"];
  let path = rest;
  if (token.mode !== undefined) {
    scope = SCOPE_OF_MODE[token.mode];
  } else if (INTERNAL_GROUPS.has(group)) {
    return [];
  } else if (group === "motion") {
    scope = rest[0] as MotionScope;
    path = rest.slice(1);
  }

  const leaf = <T extends LeafType>(type: T, value: LeafValues[T], ...property: string[]): Leaf =>
    ({
      id: `${scope === undefined ? "" : `${scope}/`}${[group, ...path, ...property].join(".")}`,
      group,
      ...(scope === undefined ? {} : { scope }),
      path: [...path, ...property],
      description: token.description,
      type,
      value,
    }) as Leaf;

  switch (token.type) {
    case "color":
      return [leaf("color", token.value as string)];
    case "dimension":
      return [leaf("dimension", px(token.value))];
    case "duration":
      return [leaf("duration", px(token.value))];
    case "number":
      return [leaf("integer", token.value as number)];
    case "cubicBezier":
      return [leaf("easing", token.value as LeafValues["easing"])];
    case "shadow":
      return [leaf("shadow", toShadow(token.value))];
    case "typography": {
      const style = token.value as Record<string, unknown>;
      return [
        leaf("fontFamily", style.fontFamily as string[], "fontFamily"),
        leaf("textDimension", px(style.fontSize), "fontSize"),
        leaf("fontWeight", style.fontWeight as number, "fontWeight"),
        leaf("lineHeight", style.lineHeight as number, "lineHeight"),
        leaf("textDimension", px(style.letterSpacing), "letterSpacing"),
        leaf("fontFeatures", token.extension.fontFeatures ?? {}, "fontFeatures"),
      ];
    }
    default:
      throw new Error(`${token.path.join(".")}: no output is defined for $type "${token.type}"`);
  }
}

export function leavesOf(tokens: readonly ResolvedToken[]): Leaf[] {
  return tokens.flatMap(toLeaves);
}

/** Leaves computed straight from the sources, without Style Dictionary. */
export function sourceLeaves(files: readonly TokenFile[], platform: Platform): Leaf[] {
  const primitives = primitiveTokens(files);
  const resolve = (token: Token, mode?: Mode): ResolvedToken => ({
    ...token,
    ...(mode === undefined ? {} : { mode }),
    value: resolveValue(tokenValue(token, platform), primitives, platform),
  });
  const modes = files.flatMap((file) => file.mode ?? []);
  return leavesOf([
    ...modes.flatMap((mode) =>
      Array.from(semanticTokens(files, mode).values(), (token) => resolve(token, mode)),
    ),
    ...Array.from(primitives.values(), (token) => resolve(token)),
  ]);
}

/** Canonical spellings shared by all five dumps. */
export const canonical: { readonly [T in LeafType]: (value: LeafValues[T]) => string } = {
  color: (hex) => (hex.length === 7 ? `${hex}ff` : hex),
  dimension: (value) => `${value}px`,
  textDimension: (value) => `${value}px`,
  lineHeight: String,
  integer: String,
  duration: (value) => `${value}ms`,
  easing: (points) => points.join(","),
  fontFamily: (names) => names.join("|"),
  fontWeight: String,
  fontFeatures: (features) =>
    Object.entries(features)
      .map(([tag, value]) => `${tag}=${value}`)
      .sort()
      .join("|"),
  shadow: ({ color, offsetX, offsetY, blur, spread }) =>
    `${offsetX}px ${offsetY}px ${blur}px ${spread}px ${canonical.color(color)}`,
};

export function canonicalLeaf(leaf: Leaf): string {
  return (canonical[leaf.type] as (value: Leaf["value"]) => string)(leaf.value);
}
