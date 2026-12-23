import { execFileSync } from "node:child_process";
import { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, expect, it } from "vitest";
import { checkDrift, GENERATED_PATHS } from "../build/drift.ts";
import { REPO_ROOT } from "../build/paths.ts";

let root: string;
const git = (...args: string[]) => execFileSync("git", args, { cwd: root, stdio: "pipe" });

beforeEach(() => {
  root = mkdtempSync(join(tmpdir(), "oriel-design-drift-"));
  for (const path of ["tokens", "icons", "i18n", "lexicon", ...GENERATED_PATHS]) {
    cpSync(join(REPO_ROOT, path), join(root, path), { recursive: true });
  }
  git("init", "--quiet");
  git("add", "--all", "--force");
});
afterEach(() => rmSync(root, { recursive: true, force: true }));

it("accepts committed output that matches a clean regeneration", async () => {
  expect(await checkDrift(root)).toEqual({ files: [], diff: "" });
});

it("names a generated file that was edited by hand and shows the difference", async () => {
  const file = "generated/kotlin/OrielTokens.kt";
  const text = readFileSync(join(root, file), "utf8");
  writeFileSync(join(root, file), text.replace("6.dp", "7.dp"));
  git("add", file);
  const { files, diff } = await checkDrift(root);
  expect(files).toEqual([file]);
  expect(diff).toMatch(/-.*7\.dp\n\+.*6\.dp/);
});

it("names generated files that were not committed or are no longer generated", async () => {
  git("rm", "--quiet", "--cached", "generated/css/tokens.css");
  writeFileSync(join(root, "generated/css/stale.css"), "");
  git("add", "--force", "generated/css/stale.css");
  const { files } = await checkDrift(root);
  expect(files.sort()).toEqual(["generated/css/stale.css", "generated/css/tokens.css"]);
});
