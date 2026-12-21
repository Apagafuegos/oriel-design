import { isMain } from "./paths.ts";
import {
  aliasTarget,
  flatten,
  isRecord,
  loadTokenFiles,
  MODES,
  primitiveTokens,
  resolveValue,
  semanticTokens,
  TokenError,
  type TokenFile,
  type TokenMap,
  type TokenTree,
} from "./token-source.ts";

const COLOR = /^#(?:[0-9a-f]{6}|[0-9a-f]{8})$/;
const DIMENSION = /^-?\d+(?:\.\d+)?px$/;
const DURATION = /^\d+ms$/;
const COLOR_FILE = "tokens/primitive/color.json";
const TOKEN_KEYS = new Set(["$type", "$value", "$description", "$extensions"]);
const GROUP_KEYS = new Set(["$description"]);

const isNumber = (value: unknown): value is number =>
  typeof value === "number" && Number.isFinite(value);
const matches = (pattern: RegExp) => (value: unknown) =>
  typeof value === "string" && pattern.test(value);
const hasShape = (shape: Record<string, (value: unknown) => boolean>) => (value: unknown) =>
  isRecord(value) &&
  Object.keys(value).length === Object.keys(shape).length &&
  Object.entries(shape).every(([key, check]) => check(value[key]));

/** Checks a fully resolved value against its `$type`. */
const VALUE_CHECKS: Record<string, (value: unknown) => boolean> = {
  color: matches(COLOR),
  dimension: matches(DIMENSION),
  duration: matches(DURATION),
  number: isNumber,
  fontWeight: (value) => isNumber(value) && value >= 100 && value <= 900 && value % 100 === 0,
  fontFamily: (value) =>
    Array.isArray(value) &&
    value.length > 1 &&
    value.every((name) => typeof name === "string" && /^[A-Za-z][A-Za-z -]*$/.test(name)),
  cubicBezier: (value) =>
    Array.isArray(value) &&
    value.length === 4 &&
    value.every(isNumber) &&
    value.every((point, index) => index % 2 === 1 || (point >= 0 && point <= 1)),
};
VALUE_CHECKS.shadow = hasShape({
  color: matches(COLOR),
  offsetX: matches(DIMENSION),
  offsetY: matches(DIMENSION),
  blur: matches(DIMENSION),
  spread: matches(DIMENSION),
});
VALUE_CHECKS.typography = hasShape({
  fontFamily: VALUE_CHECKS.fontFamily as (value: unknown) => boolean,
  fontSize: matches(DIMENSION),
  fontWeight: VALUE_CHECKS.fontWeight as (value: unknown) => boolean,
  lineHeight: isNumber,
  letterSpacing: matches(DIMENSION),
});

/** Reports nodes that are neither a complete token nor a group. */
function lintStructure(tree: TokenTree, path: readonly string[], report: Report): void {
  const isToken = "$value" in tree;
  const name = path.join(".") || "(root)";
  const allowed = isToken ? TOKEN_KEYS : GROUP_KEYS;
  if (isToken) {
    for (const key of ["$type", "$description"]) {
      const value = tree[key];
      if (typeof value !== "string" || value.trim() === "") report(name, `missing ${key}`);
    }
  }
  for (const [key, child] of Object.entries(tree)) {
    if (key.startsWith("$")) {
      if (!allowed.has(key)) {
        report(name, `${key} is not allowed on a ${isToken ? "token" : "group"}`);
      }
    } else if (isToken) {
      report(name, `token contains the nested key "${key}"`);
    } else if (!/^[a-z0-9][A-Za-z0-9]*$/.test(key)) {
      report([...path, key].join("."), "names must be camelCase letters and digits");
    } else if (!isRecord(child)) {
      report([...path, key].join("."), "expected a token or a group");
    } else {
      lintStructure(child, [...path, key], report);
    }
  }
}

type Report = (token: string, message: string) => void;

function lintValues(file: TokenFile, primitives: TokenMap, report: Report): void {
  for (const token of flatten(file.tree)) {
    const check = VALUE_CHECKS[token.type];
    if (check === undefined) {
      report(token.name, `unsupported $type "${token.type}"`);
      continue;
    }
    if (file.mode !== undefined) {
      const target = aliasTarget(token.value);
      if (target === undefined) {
        report(
          token.name,
          `semantic tokens must alias a primitive, found ${JSON.stringify(token.value)}`,
        );
        continue;
      }
      const type = primitives.get(target)?.type;
      if (type !== undefined && type !== token.type) {
        report(token.name, `is a ${token.type} but {${target}} is a ${type}`);
      }
    } else if (file.file !== COLOR_FILE && /"#/.test(JSON.stringify(token.value))) {
      report(token.name, `color literals belong in ${COLOR_FILE}`);
    }
    for (const value of [token.value, ...Object.values(token.extension.platforms ?? {})]) {
      try {
        const resolved = resolveValue(value, primitives);
        if (!check(resolved)) {
          report(token.name, `invalid ${token.type} value ${JSON.stringify(resolved)}`);
        }
      } catch (error) {
        if (!(error instanceof TokenError)) throw error;
        report(token.name, error.message);
      }
    }
  }
}

/** Every mode must define the same semantic names, and no name may shadow a primitive. */
function lintModes(files: readonly TokenFile[], primitives: TokenMap): string[] {
  const names = new Map(MODES.map((mode) => [mode, semanticTokens(files, mode)]));
  const union = new Set([...names.values()].flatMap((tokens) => [...tokens.keys()]));
  const errors: string[] = [];
  for (const name of union) {
    if (primitives.has(name)) errors.push(`${name}: semantic name collides with a primitive`);
    for (const mode of MODES) {
      if (!names.get(mode)?.has(name)) errors.push(`${name}: missing in mode "${mode}"`);
    }
  }
  return errors;
}

/** Guarantees that the design-tokens spec makes about scales, targets, motion and secrets. */
function lintPolicy(primitives: TokenMap): string[] {
  const errors: string[] = [];
  const px = (value: unknown) => Number.parseFloat(String(value));
  const minimums = { pointer: 24, touchAndroid: 48, touchApple: 44 };

  for (const [name, minimum] of Object.entries(minimums)) {
    const target = primitives.get(`target.${name}`);
    if (target === undefined) errors.push(`target.${name}: required`);
    else if (!(px(target.value) >= minimum)) {
      errors.push(`target.${name}: ${target.value} is below the ${minimum}px minimum`);
    }
  }

  for (const token of primitives.values()) {
    const [group, variant, ...rest] = token.path;
    if (group === "space" && px(token.value) % 4 !== 0) {
      errors.push(`${token.name}: ${token.value} is not a multiple of 4px`);
    }
    if (group === "motion") {
      const other = { full: "reduced", reduced: "full" }[variant ?? ""];
      if (other === undefined) {
        errors.push(`${token.name}: motion tokens belong to "full" or "reduced"`);
      } else if (!primitives.has(["motion", other, ...rest].join("."))) {
        errors.push(`${token.name}: has no "${other}" variant`);
      }
      if (variant === "reduced" && token.type === "duration" && token.value !== "0ms") {
        errors.push(`${token.name}: reduced motion must be 0ms, found ${token.value}`);
      }
    }
    if (group === "typography" && variant?.startsWith("secret")) {
      errors.push(...lintSecret(token.name, primitives));
    }
  }
  if (!primitives.has("typography.secret")) errors.push("typography.secret: required");
  return errors;
}

function lintSecret(name: string, primitives: TokenMap): string[] {
  const token = primitives.get(name);
  const family = isRecord(token?.value) ? aliasTarget(token.value.fontFamily) : undefined;
  const source = family === undefined ? undefined : primitives.get(family);
  if (token === undefined || source === undefined) {
    return [`${name}: fontFamily must alias a font family token`];
  }
  const errors: string[] = [];
  for (const value of [source.value, ...Object.values(source.extension.platforms ?? {})]) {
    if (!Array.isArray(value) || value[0] !== "JetBrains Mono") {
      errors.push(`${name}: secrets must use JetBrains Mono, found ${JSON.stringify(value)}`);
    }
  }
  for (const feature of ["liga", "clig", "calt"]) {
    if (token.extension.fontFeatures?.[feature] !== 0) {
      errors.push(`${name}: secrets must disable the "${feature}" font feature`);
    }
  }
  return errors;
}

/** Returns one message per problem. An empty list means the sources may be built. */
export function lintTokens(files: readonly TokenFile[]): string[] {
  const errors: string[] = [];
  const primitives = primitiveTokens(files);
  const definedIn = new Map<string, string>();
  for (const file of files) {
    const report: Report = (token, message) => errors.push(`${file.file}: ${token}: ${message}`);
    for (const { name } of file.mode === undefined ? flatten(file.tree) : []) {
      const first = definedIn.get(name);
      if (first !== undefined) report(name, `already defined in ${first}`);
      definedIn.set(name, file.file);
    }
    lintStructure(file.tree, [], report);
    lintValues(file, primitives, report);
  }
  errors.push(...lintModes(files, primitives), ...lintPolicy(primitives));
  return errors;
}

if (isMain(import.meta.url)) {
  const files = loadTokenFiles();
  const errors = lintTokens(files);
  for (const error of errors) console.error(error);
  const count = files.reduce((total, file) => total + flatten(file.tree).length, 0);
  console.log(`tokens:lint: ${count} tokens in ${files.length} files, ${errors.length} errors`);
  if (errors.length > 0) process.exitCode = 1;
}
