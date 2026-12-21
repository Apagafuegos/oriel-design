import { readFileSync } from "node:fs";
import { join } from "node:path";
import { isMain, REPO_ROOT } from "./paths.ts";
import {
  loadTokenFiles,
  MODES,
  type Mode,
  primitiveTokens,
  resolveValue,
  semanticTokens,
  type TokenFile,
} from "./token-source.ts";

export interface ContrastPairs {
  /** Foreground token to the backgrounds it may sit on. */
  readonly pairs: Readonly<
    Record<string, { readonly role: "text" | "ui"; readonly on: readonly string[] }>
  >;
  /** Tokens without a contrast duty, each with the reason. */
  readonly decorative: Readonly<Record<string, string>>;
}

export interface Measurement {
  readonly mode: Mode;
  readonly foreground: string;
  readonly background: string;
  readonly ratio: number;
  readonly required: number;
}

export interface ContrastReport {
  readonly measurements: Measurement[];
  readonly errors: string[];
}

export function loadContrastPairs(root = REPO_ROOT): ContrastPairs {
  return JSON.parse(readFileSync(join(root, "tokens/contrast-pairs.json"), "utf8"));
}

function relativeLuminance(hex: string): number {
  const [r, g, b] = [1, 3, 5].map((start) => {
    const channel = Number.parseInt(hex.slice(start, start + 2), 16) / 255;
    return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
  }) as [number, number, number];
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** WCAG 2.2 contrast ratio of two opaque `#rrggbb` colors, unrounded. */
export function contrastRatio(a: string, b: string): number {
  const [low, high] = [relativeLuminance(a), relativeLuminance(b)].sort((x, y) => x - y) as [
    number,
    number,
  ];
  return (high + 0.05) / (low + 0.05);
}

export function requiredRatio(role: "text" | "ui", mode: Mode): number {
  if (role === "ui") return 3;
  return mode === "high-contrast" ? 7 : 4.5;
}

export function checkContrast(
  files: readonly TokenFile[],
  { pairs, decorative }: ContrastPairs,
): ContrastReport {
  const primitives = primitiveTokens(files);
  const measurements: Measurement[] = [];
  const errors = new Set<string>();
  const backgrounds = new Set(Object.values(pairs).flatMap(({ on }) => on));

  for (const mode of MODES) {
    const tokens = semanticTokens(files, mode);
    const colorOf = (name: string): string | undefined => {
      const token = tokens.get(name);
      if (token === undefined) {
        errors.add(`${name}: declared in contrast-pairs.json but not defined in mode "${mode}"`);
        return undefined;
      }
      const color = String(resolveValue(token.value, primitives));
      if (/^#[0-9a-f]{6}$/.test(color)) return color;
      errors.add(`${name}: ${color} is not opaque, so its contrast in mode "${mode}" is undefined`);
      return undefined;
    };

    for (const [foreground, { role, on }] of Object.entries(pairs)) {
      const required = requiredRatio(role, mode);
      for (const background of on) {
        const colors = [colorOf(foreground), colorOf(background)] as const;
        if (colors[0] === undefined || colors[1] === undefined) continue;
        const ratio = contrastRatio(colors[0], colors[1]);
        measurements.push({ mode, foreground, background, ratio, required });
        if (ratio < required) {
          errors.add(
            `${foreground} (${colors[0]}) on ${background} (${colors[1]}) in mode "${mode}": ` +
              `measured ${ratio.toFixed(4)}:1, required ${required}:1`,
          );
        }
      }
    }

    for (const name of Object.keys(decorative)) {
      if (!tokens.has(name)) {
        errors.add(`${name}: declared decorative but not defined in mode "${mode}"`);
      }
    }
    for (const name of tokens.keys()) {
      if (!(name in pairs) && !(name in decorative) && !backgrounds.has(name)) {
        errors.add(`${name}: no declared background pair`);
      }
    }
  }

  for (const [name, { on }] of Object.entries(pairs)) {
    if (on.length === 0) errors.add(`${name}: no declared background pair`);
    if (name in decorative) errors.add(`${name}: declared both as a pair and as decorative`);
  }
  return { measurements, errors: [...errors] };
}

if (isMain(import.meta.url)) {
  const { measurements, errors } = checkContrast(loadTokenFiles(), loadContrastPairs());
  for (const { mode, foreground, background, ratio, required } of measurements) {
    console.log(
      `${mode.padEnd(13)} ${ratio.toFixed(2).padStart(5)} >= ${required.toFixed(1)}  ${foreground} on ${background}`,
    );
  }
  for (const error of errors) console.error(error);
  console.log(`tokens:contrast: ${measurements.length} pairs measured, ${errors.length} errors`);
  if (errors.length > 0) process.exitCode = 1;
}
