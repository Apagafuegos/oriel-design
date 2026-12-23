import { readFileSync } from "node:fs";
import { join } from "node:path";
import { REPO_ROOT } from "../paths.ts";
import { assetName, type Registry } from "./registry.ts";

export interface SfSymbol {
  readonly symbol: string;
  readonly minIos: string;
  readonly minMacos: string;
  /** Asset in the OrielDesign package that draws the same registry icon. */
  readonly fallback: string;
}
export interface SfSymbolMap {
  readonly schemaVersion: 1;
  readonly symbols: Readonly<Record<string, SfSymbol>>;
}

/** Oldest supported systems. They match packages/apple/Package.swift. */
const DEPLOYMENT = { ios: 17, macos: 14 };
const KEYS = ["symbol", "minIos", "minMacos", "fallback"];

export function loadSfSymbols(root = REPO_ROOT): SfSymbolMap {
  return JSON.parse(readFileSync(join(root, "icons/sf-symbols.json"), "utf8"));
}

export function checkSfSymbols(map: SfSymbolMap, registry: Registry): string[] {
  const errors: string[] = [];
  for (const name of Object.keys(registry.icons)) {
    if (map.symbols[name] === undefined) errors.push(`${name}: has no SF Symbol`);
  }
  for (const [name, entry] of Object.entries(map.symbols)) {
    if (registry.icons[name] === undefined) errors.push(`${name}: SF Symbol without registry icon`);
    const unknown = Object.keys(entry).filter((key) => !KEYS.includes(key));
    if (unknown.length > 0) errors.push(`${name}: unknown property "${unknown[0]}"`);
    if (!/^[a-z0-9]+(?:\.[a-z0-9]+)*$/.test(entry.symbol ?? "")) {
      errors.push(`${name}: invalid SF Symbol name "${entry.symbol}"`);
    }
    for (const key of ["minIos", "minMacos"] as const) {
      if (!/^\d{2}\.\d$/.test(entry[key] ?? "")) errors.push(`${name}: invalid ${key}`);
    }
    if (entry.fallback !== assetName(name)) {
      errors.push(`${name}: fallback must be "${assetName(name)}"`);
    }
  }
  return errors;
}

/** Map for clients. `available` is false when a supported system lacks the symbol. */
export function renderSfSymbols(map: SfSymbolMap): string {
  const symbols = Object.entries(map.symbols).map(([name, entry]) => [
    name,
    {
      ...entry,
      available:
        Number(entry.minIos) <= DEPLOYMENT.ios && Number(entry.minMacos) <= DEPLOYMENT.macos,
    },
  ]);
  return `${JSON.stringify({ ...map, symbols: Object.fromEntries(symbols) }, null, 2)}\n`;
}
