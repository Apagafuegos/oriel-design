import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { BuildError } from "../errors.ts";
import { REPO_ROOT } from "../paths.ts";
import {
  assetName,
  checkRegistry,
  drawableName,
  loadRegistry,
  masterPath,
  type Registry,
} from "./registry.ts";
import { checkSfSymbols, loadSfSymbols, renderSfSymbols } from "./sf-symbols.ts";
import { renderSprite } from "./sprite.ts";
import { renderStandalone } from "./standalone.ts";
import { renderVectorDrawable } from "./vector-drawable.ts";

export const DRAWABLES = "generated/android/res/drawable";
export const APPLE_ICONS = "packages/apple/Sources/OrielDesign/Resources/Icons.xcassets";
export const RUST_ICONS = "packages/oriel-theme/src/icons.rs";
/** Lucide's license must travel with every copy of its glyphs. */
export const ICON_LICENSES = [
  "generated/icons/LICENSE",
  "packages/apple/LICENSE-lucide",
  "packages/oriel-theme/LICENSE-lucide",
];

const LUCIDE_LICENSE = join(dirname(masterPath({ lucide: "x" })), "../LICENSE");
const SOURCE = "Do not edit. Generated from icons/ by `pnpm icons:build`.";
const CATALOG_INFO = { author: "xcode", version: 1 };

const json = (data: unknown) => `${JSON.stringify(data, null, 2)}\n`;

/** Optimized SVG of every registry icon, by semantic name. */
export function standaloneIcons(registry: Registry, root = REPO_ROOT): Map<string, string> {
  return new Map(
    Object.entries(registry.icons).map(([name, entry]) => [
      name,
      renderStandalone(name, readFileSync(masterPath(entry, root), "utf8")),
    ]),
  );
}

function renderTypes(names: readonly string[]): string {
  return [
    `// ${SOURCE}`,
    "",
    "/** Semantic icon names mapped to their symbol in the sprite. */",
    "export const iconSymbols = {",
    ...names.map((name) => `  "${name}": "${assetName(name)}",`),
    "} as const;",
    "",
    "export type IconName = keyof typeof iconSymbols;",
    "",
  ].join("\n");
}

function renderRust(icons: ReadonlyMap<string, string>): string {
  // Sorted, so that lookups can use a binary search.
  const entries = [...icons].sort(([a], [b]) => (a < b ? -1 : 1));
  return [
    `// ${SOURCE}`,
    "",
    "/// Optimized SVG documents, sorted by semantic icon name.",
    "pub(crate) const ICONS: &[(&str, &str)] = &[",
    ...entries.flatMap(([name, svg]) => [
      "    (",
      `        "${name}",`,
      `        r#"${svg.trim()}"#,`,
      "    ),",
    ]),
    "];",
    "",
  ].join("\n");
}

/** Returns every icon output by repository-relative path. Any unsafe icon stops all of them. */
export async function renderIcons(root = REPO_ROOT): Promise<Map<string, string>> {
  const registry = loadRegistry(root);
  const symbols = loadSfSymbols(root);
  const problems = [...checkRegistry(registry, root), ...checkSfSymbols(symbols, registry)];
  if (problems.length > 0) throw new BuildError(problems);

  const icons = standaloneIcons(registry, root);
  const outputs = new Map<string, string>([
    ["generated/icons/sprite.svg", renderSprite(icons)],
    ["generated/icons/icons.ts", renderTypes([...icons.keys()])],
    ["generated/icons/sf-symbols.json", renderSfSymbols(symbols)],
    ...ICON_LICENSES.map((path) => [path, readFileSync(LUCIDE_LICENSE, "utf8")] as const),
    [RUST_ICONS, renderRust(icons)],
    [`${APPLE_ICONS}/Contents.json`, json({ info: CATALOG_INFO })],
  ]);
  for (const [name, svg] of icons) {
    const asset = assetName(name);
    outputs.set(`generated/icons/svg/${asset}.svg`, svg);
    outputs.set(`${DRAWABLES}/${drawableName(name)}.xml`, await renderVectorDrawable(svg));
    outputs.set(`${APPLE_ICONS}/${asset}.imageset/${asset}.svg`, svg);
    outputs.set(
      `${APPLE_ICONS}/${asset}.imageset/Contents.json`,
      json({
        images: [{ filename: `${asset}.svg`, idiom: "universal" }],
        info: CATALOG_INFO,
        properties: {
          "preserves-vector-representation": true,
          "template-rendering-intent": "template",
        },
      }),
    );
  }
  return outputs;
}
