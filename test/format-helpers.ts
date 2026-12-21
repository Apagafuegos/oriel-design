import { expect, it } from "vitest";
import { renderTokens } from "../build/build-tokens.ts";
import { type Dump, expectedDump, readDump } from "../build/dump.ts";
import {
  HEADER_LINES,
  type LiteralTable,
  type PlatformFormat,
  renderFormat,
} from "../build/formats/format.ts";
import { sourceLeaves } from "../build/leaves.ts";
import { loadTokenFiles } from "../build/token-source.ts";

export interface FormatOutput {
  readonly text: string;
  readonly dump: Dump;
}

export async function buildFormat(format: PlatformFormat): Promise<FormatOutput> {
  const outputs = await renderTokens(loadTokenFiles(), [format]);
  const read = (file: string) => outputs.get(`generated/${format.platform}/${file}`) as string;
  return { text: read(format.file), dump: JSON.parse(read("tokens.normalized.json")) };
}

/** Dump of a generator whose literal writers were replaced. */
export function dumpWithLiterals(format: PlatformFormat, broken: Partial<LiteralTable>): Dump {
  const leaves = sourceLeaves(loadTokenFiles(), format.platform);
  const literals = { ...format.literals, ...broken };
  return readDump(format, renderFormat({ ...format, literals }, leaves), leaves);
}

/** Guarantees that every platform format shares. */
export function itFollowsTheReferencePattern(format: PlatformFormat): void {
  it("starts with the do-not-edit header", async () => {
    const { text } = await buildFormat(format);
    const head = text.split("\n").slice(0, 4).join("\n");
    for (const line of HEADER_LINES) expect(head).toContain(line);
  });

  it("states the source value of every token in the generated file", async () => {
    const { dump } = await buildFormat(format);
    expect(dump).toEqual(expectedDump(sourceLeaves(loadTokenFiles(), format.platform)));
  });

  it("resolves the agreed primary action", async () => {
    const { dump } = await buildFormat(format);
    expect(dump).toMatchObject({
      "light/color.action.primary.bg": "#15803dff",
      "light/color.action.primary.fg": "#ffffffff",
      "dark/color.action.primary.bg": "#22c55eff",
      "dark/color.action.primary.fg": "#052e16ff",
    });
  });

  it("notices a hand-edited, removed or added entry", async () => {
    const { text, dump } = await buildFormat(format);
    const leaves = sourceLeaves(loadTokenFiles(), format.platform);
    const lines = text.split("\n");
    const index = lines.findIndex((line) => /9999/.test(line));
    const edit = (...replacement: string[]) =>
      readDump(format, lines.toSpliced(index, 1, ...replacement).join("\n"), leaves);
    const line = lines[index] as string;

    expect(edit(line)).toEqual(dump);
    expect(edit(line.replace("9999", "999"))["radius.full"]).toBe("999px");
    expect(edit()["radius.full"]).toBe("(missing)");
    const added = edit(
      line,
      line.replace(/full/i, (name) => `${name}er`),
    );
    expect(Object.keys(added).filter((id) => id.startsWith("unmapped:"))).toHaveLength(1);
  });
}
