import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { REPO_ROOT } from "../paths.ts";

export type IconSource = { readonly lucide: string } | { readonly firstParty: string };
export type RegistryEntry = IconSource & { readonly description: string };

export interface Registry {
  readonly schemaVersion: 1;
  /** Vault item types of the oriel-domain schema. Each needs an `item.<type>` icon. */
  readonly itemTypes: readonly string[];
  readonly icons: Readonly<Record<string, RegistryEntry>>;
}

const LUCIDE_ICONS = join(REPO_ROOT, "node_modules/lucide-static/icons");

export function loadRegistry(root = REPO_ROOT): Registry {
  return JSON.parse(readFileSync(join(root, "icons/registry.json"), "utf8"));
}

/** Path of the master SVG. Names are restricted, so an entry cannot point outside its directory. */
export function masterPath(source: IconSource, root = REPO_ROOT): string {
  return "lucide" in source
    ? join(LUCIDE_ICONS, `${source.lucide}.svg`)
    : join(root, "icons/first-party", `${source.firstParty}.svg`);
}

/** Checks names and sources. Every problem starts with the semantic icon name. */
export function checkRegistry(registry: Registry, root = REPO_ROOT): string[] {
  const errors: string[] = [];
  for (const type of registry.itemTypes) {
    if (registry.icons[`item.${type}`] === undefined) {
      errors.push(`item.${type}: item type "${type}" has no icon`);
    }
  }
  for (const [name, entry] of Object.entries(registry.icons)) {
    if (!/^(?:item|vault|state|action)\.[a-z][a-zA-Z]*$/.test(name)) {
      errors.push(`${name}: not a semantic icon name`);
    }
    if (!entry.description) errors.push(`${name}: has no description`);
    const { lucide, firstParty } = entry as { lucide?: string; firstParty?: string };
    const glyph = lucide ?? firstParty;
    if ((lucide === undefined) === (firstParty === undefined) || glyph === undefined) {
      errors.push(`${name}: needs exactly one of "lucide" and "firstParty"`);
    } else if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(glyph)) {
      errors.push(`${name}: invalid glyph name "${glyph}"`);
    } else if (!existsSync(masterPath(entry, root))) {
      errors.push(`${name}: ${lucide ? "Lucide" : "first-party"} glyph "${glyph}" does not exist`);
    }
  }
  return errors;
}

const words = (name: string, separator: string) =>
  name
    .replace(/[A-Z]/g, (letter) => `.${letter.toLowerCase()}`)
    .split(".")
    .join(separator);

/** `item.apiKey` to `oriel-item-api-key`: sprite symbol, SVG file and Apple asset name. */
export const assetName = (name: string) => `oriel-${words(name, "-")}`;
/** `item.apiKey` to `oriel_ic_item_api_key`: Android drawable name. */
export const drawableName = (name: string) => `oriel_ic_${words(name, "_")}`;
