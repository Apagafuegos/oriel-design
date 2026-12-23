import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { REPO_ROOT } from "../build/paths.ts";
import { MANIFEST, renderChecksums } from "../build/release/checksums.ts";
import {
  checkRelease,
  dryRunTag,
  parseTag,
  previousTag,
  readSurface,
  type Surface,
} from "../build/release/semver-check.ts";

const surface: Surface = {
  token: ["light/color.text.default", "space.x1"],
  icon: ["item.login"],
  "copy key": ["common.cancel()", "send.expires(count: number)"],
};
const release = (tag: string, change: Partial<Surface> = {}) => ({
  tag,
  surface: { ...surface, ...change },
});

describe("tags", () => {
  it.each(["v0.1.0", "v1.20.300"])("accepts %s", (tag) => expect(parseTag(tag)).toBeDefined());

  it.each(["1.2.3", "v1.2", "v1.2.3-rc.1", "v01.2.3", "v1.2.3\n", ""])("rejects %j", (tag) => {
    expect(parseTag(tag)).toBeUndefined();
    expect(checkRelease(release(tag), undefined)).toHaveLength(1);
  });

  it("compares versions as numbers, not as text", () => {
    const tags = ["v0.9.0", "v0.10.0", "v0.2.0", "v1.0.0", "nightly"];
    expect(previousTag(tags, [0, 11, 0])).toBe("v0.10.0");
    expect(previousTag(tags, [0, 1, 0])).toBeUndefined();
  });

  it("uses a new major version for dry runs, so that a removal does not fail them", () => {
    expect(dryRunTag([])).toBe("v0.1.0");
    expect(dryRunTag(["v0.1.0", "v1.4.2"])).toBe("v2.0.0");
  });
});

describe("breaking changes", () => {
  it("accepts the first release and releases that only add names", () => {
    expect(checkRelease(release("v0.1.0"), undefined)).toEqual([]);
    const added = release("v1.0.1", { icon: ["item.login", "item.passkey"] });
    expect(checkRelease(added, release("v1.0.0"))).toEqual([]);
  });

  it.each([
    ["token", { token: ["space.x1"] }, "token light/color.text.default"],
    ["icon", { icon: [] }, "icon item.login"],
    ["copy key", { "copy key": ["common.cancel()"] }, "copy key send.expires(count: number)"],
  ])("lists a removed %s", (_, change, name) => {
    for (const tag of ["v1.0.1", "v1.1.0"]) {
      expect(checkRelease(release(tag, change), release("v1.0.0"))).toEqual([
        `${name} was removed after v1.0.0; this needs v2.0.0`,
      ]);
    }
    expect(checkRelease(release("v2.0.0", change), release("v1.0.0"))).toEqual([]);
  });

  it("treats a rename as a removal", () => {
    const renamed = release("v1.1.0", { token: ["light/color.text.primary", "space.x1"] });
    expect(checkRelease(renamed, release("v1.0.0")).join()).toContain("light/color.text.default");
  });

  it("treats a changed argument as a removal", () => {
    const changed = release("v1.1.0", { "copy key": ["common.cancel()", "send.expires()"] });
    expect(checkRelease(changed, release("v1.0.0"))).toHaveLength(1);
  });

  it("requires a new major version before 1.0 as well", () => {
    const removed = { icon: [] };
    expect(checkRelease(release("v0.2.0", removed), release("v0.1.0"))).toHaveLength(1);
    expect(checkRelease(release("v1.0.0", removed), release("v0.1.0"))).toEqual([]);
  });
});

it("reads every token, icon and copy key of the repository", () => {
  const read = (path: string) => readFileSync(join(REPO_ROOT, path), "utf8");
  const current = readSurface(read);
  expect(current.token).toContain("light/color.text.default");
  expect(current.icon).toContain("item.login");
  expect(current["copy key"]).toHaveLength(Object.keys(JSON.parse(read("i18n/en.json"))).length);
  expect(current["copy key"].filter((key) => key.includes(": number"))).not.toEqual([]);
});

describe("checksums", () => {
  let directory: string;
  beforeEach(() => {
    directory = mkdtempSync(join(tmpdir(), "oriel-design-"));
  });
  afterEach(() => rmSync(directory, { recursive: true, force: true }));

  it("writes a sorted manifest that sha256sum accepts", () => {
    writeFileSync(join(directory, "b.tgz"), "b");
    writeFileSync(join(directory, "a.crate"), "a");
    writeFileSync(join(directory, MANIFEST), "old");
    const manifest = renderChecksums(directory);
    expect(manifest.split("\n").map((line) => line.slice(66))).toEqual(["a.crate", "b.tgz", ""]);
    writeFileSync(join(directory, MANIFEST), manifest);
    const output = execFileSync("sha256sum", ["--check", "--strict", MANIFEST], {
      cwd: directory,
      encoding: "utf8",
    });
    expect(output).toBe("a.crate: OK\nb.tgz: OK\n");
  });

  it("refuses an empty directory and anything that is not a file", () => {
    expect(() => renderChecksums(directory)).toThrow("has no files");
    mkdirSync(join(directory, "folder"));
    expect(() => renderChecksums(directory)).toThrow("folder is not a file");
  });
});
