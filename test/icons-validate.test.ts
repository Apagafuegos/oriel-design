import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { BuildError } from "../build/errors.ts";
import { checkRegistry, loadRegistry, masterPath, type Registry } from "../build/icons/registry.ts";
import { checkSfSymbols, loadSfSymbols, renderSfSymbols } from "../build/icons/sf-symbols.ts";
import { renderStandalone } from "../build/icons/standalone.ts";
import { svgProblems } from "../build/icons/validate.ts";

const svg = (content: string, attributes = "") =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor"${attributes}>${content}</svg>`;
const PATH = '<path d="M4 4h16v16z"/>';
const registry = loadRegistry();
const withIcons = (icons: Record<string, unknown>): Registry =>
  ({ ...registry, icons: { ...registry.icons, ...icons } }) as Registry;

describe("SVG safety", () => {
  it("accepts plain geometry that inherits the text color", () => {
    expect(svgProblems(svg(PATH))).toEqual([]);
  });

  it.each([
    ["a script", svg(`${PATH}<script>alert(1)</script>`), "scripts are not allowed"],
    ["a root event handler", svg(PATH, ' onload="alert(1)"'), 'event handler "onload"'],
    ["a shape event handler", svg('<path d="M4 4h1" onclick="x()"/>'), 'event handler "onclick"'],
    ["an oddly cased handler", svg(PATH, ' onLoad="alert(1)"'), 'event handler "onLoad"'],
    ["foreignObject", svg(`${PATH}<foreignObject/>`), "foreignObject is not allowed"],
    ["an external use", svg(`${PATH}<use href="https://evil.example/a.svg#x"/>`), '"href"'],
    [
      "an xlink reference",
      svg(`${PATH}<use xlink:href="#x"/>`, ' xmlns:xlink="http://www.w3.org/1999/xlink"'),
      '"xlink:href"',
    ],
    ["a link", svg(`<a href="javascript:alert(1)">${PATH}</a>`), "<a>"],
    ["an embedded image", svg(`${PATH}<image href="data:image/png;base64,AA"/>`), "images"],
    ["a style element", svg(`<style>path{fill:red}</style>${PATH}`), "style elements"],
    ["a style attribute", svg('<path d="M4 4h1" style="fill:red"/>'), 'attribute "style"'],
    ["an animated attribute", svg('<path d="M4 4"><set attributeName="d"/></path>'), "<set>"],
    ["an external paint", svg('<path d="M4 4" fill="url(https://evil.example/#a)"/>'), "url("],
    ["a fixed color", svg('<path d="M4 4" fill="#ff0000"/>'), "does not inherit the text color"],
    ["an entity declaration", `<!DOCTYPE svg [<!ENTITY a "b">]>${svg(PATH)}`, "document type"],
    ["a processing instruction", `<?xml-stylesheet href="a.css"?>${svg(PATH)}`, "processing"],
    ["text", svg(`${PATH}<text>Oriel</text>`), "<text>"],
    ["another viewport", svg(PATH).replace("0 0 24 24", "0 0 512 512"), 'value for "viewBox"'],
    ["an empty drawing", svg(""), "draws nothing"],
    ["another namespace", svg(PATH).replace("2000/svg", "1999/xhtml"), "namespace"],
    ["malformed markup", "<svg><path></svg>", "not well-formed"],
  ])("rejects %s", (_, source, reason) => {
    expect(svgProblems(source).join("\n")).toContain(reason);
    expect(() => renderStandalone("item.bad", source)).toThrow(BuildError);
  });
});

describe("registry", () => {
  it("is valid", () => {
    expect(checkRegistry(registry)).toEqual([]);
  });

  it("covers the oriel-domain item types", () => {
    expect(registry.itemTypes).toEqual([
      ...["login", "passkey", "apiKey", "paymentCard", "identity", "secureNote", "sshKey"],
      ...["customField", "attachment", "folder", "collection", "send"],
    ]);
  });

  it("names the missing icon of a new item type", () => {
    const grown = { ...registry, itemTypes: [...registry.itemTypes, "wifi"] };
    expect(checkRegistry(grown)).toEqual(['item.wifi: item type "wifi" has no icon']);
  });

  it("fails when Lucide no longer has a glyph", () => {
    const entry = { lucide: "renamed-upstream", description: "Login" };
    expect(checkRegistry(withIcons({ "item.login": entry }))).toEqual([
      'item.login: Lucide glyph "renamed-upstream" does not exist',
    ]);
  });

  it.each([
    ["a path as glyph", { lucide: "../../secret", description: "x" }, "invalid glyph name"],
    ["two sources", { lucide: "x", firstParty: "x", description: "x" }, "exactly one"],
    ["no source", { description: "x" }, "exactly one"],
  ])("rejects %s", (_, entry, reason) => {
    expect(checkRegistry(withIcons({ "item.login": entry })).join()).toContain(reason);
  });

  it("uses a different glyph for every icon", () => {
    const glyphs = Object.values(registry.icons).map((entry) =>
      readFileSync(masterPath(entry), "utf8"),
    );
    expect(new Set(glyphs).size).toBe(glyphs.length);
  });
});

describe("SF Symbols", () => {
  const map = loadSfSymbols();
  const withLogin = (patch: object) => ({
    ...map,
    symbols: { ...map.symbols, "item.login": { ...map.symbols["item.login"], ...patch } },
  });
  type Rendered = { symbols: Record<string, { available: boolean; fallback: string }> };
  const render = (patch: object): Rendered =>
    JSON.parse(renderSfSymbols(withLogin(patch) as typeof map));

  it("maps every registry icon", () => {
    expect(checkSfSymbols(map, registry)).toEqual([]);
    const { "item.login": _, ...rest } = map.symbols;
    expect(checkSfSymbols({ ...map, symbols: rest }, registry)).toEqual([
      "item.login: has no SF Symbol",
    ]);
  });

  it.each([
    [{ minIos: "18.0" }, false],
    [{ minMacos: "14.1" }, false],
    [{ minIos: "17.0", minMacos: "14.0" }, true],
  ])("marks availability on iOS 17 and macOS 14 for %o", (patch, available) => {
    expect(render(patch).symbols["item.login"]).toMatchObject({
      available,
      fallback: "oriel-item-login",
    });
  });
});
