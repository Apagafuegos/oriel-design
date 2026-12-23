import { cpSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { checkQuirks, pathError, type Quirk } from "../build/lexicon/quirks.ts";
import { REPO_ROOT } from "../build/paths.ts";
import { validateLexicon } from "../build/validate.ts";

const entry: Quirk = {
  id: "Q-0001",
  site: "example.com",
  path: "^/login",
  fields: [{ selector: "#loginId", kind: "username" }],
  fixture: "quirk-0001",
  issue: "#123",
};
const check = (...patches: Partial<Quirk>[]) =>
  checkQuirks({ schemaVersion: 1, quirks: patches.map((patch) => ({ ...entry, ...patch })) });

describe("entries", () => {
  it("accepts a correction with its fixture and issue", () => {
    expect(check({}, { id: "Q-0002", fixture: "quirk-0002" })).toEqual([]);
  });

  it.each([
    ["an identifier that is used twice", [{}, {}], "Q-0001: is used twice"],
    ["the fixture of another quirk", [{ fixture: "quirk-0002" }], "belongs to another quirk"],
    ["a public suffix as its site", [{ site: "co.uk" }], "is a public suffix"],
    ["a field that is also ignored", [{ ignore: ["#loginId"] }], "two instructions"],
  ])("rejects %s", (_, patches, reason) => {
    expect(check(...patches).join()).toContain(reason);
  });
});

describe("path pattern", () => {
  it.each([
    "^/login$",
    "^/(?:en|de)/account/\\d+/login",
    "^/[a-z]{2}(?:-[a-z]{2})?/signin",
    "^/a/[^/]+/b/[^/]*$",
    "^/x(y|z)?",
    "^/\\p{L}+/\\+",
    "^/a{3}/b+?c+?",
  ])("accepts %s", (path) => expect(pathError(path)).toBeUndefined());

  it.each([
    ["^(a+)+$", "repeats a group"],
    ["^(?:a|a)*$", "repeats a group"],
    ["^(?:a?){40}$", "repeats a group"],
    ["^(a)\\1", "backreference"],
    ["^(?=a)", "lookaround"],
    ["^(?<name>a)", "lookaround or a named group"],
    ["^.*a.*b.*c", "more than 2 repetitions"],
    ["^a{1,9}b{2,}c+", "more than 2 repetitions"],
    [`^${"a?".repeat(25)}${"a".repeat(25)}$`, "too many alternatives"],
    [`^${"(?:a|a)".repeat(25)}$`, "too many alternatives"],
    ["^/(login", "Invalid regular expression"],
    [`^/${"a".repeat(200)}`, "longer than 200"],
  ])("rejects %s", (path, reason) => {
    expect(pathError(path)).toContain(reason);
    expect(check({ path }).join()).toContain(reason);
  });
});

describe("validate", () => {
  let root: string;
  const errorsFor = (patch: Record<string, unknown>) => {
    const data = { schemaVersion: 1, quirks: [{ ...entry, ...patch }] };
    writeFileSync(join(root, "lexicon/quirks.json"), JSON.stringify(data));
    return validateLexicon(root).errors;
  };

  beforeEach(() => {
    root = mkdtempSync(join(tmpdir(), "oriel-design-"));
    cpSync(join(REPO_ROOT, "lexicon/schema"), join(root, "lexicon/schema"), { recursive: true });
  });
  afterEach(() => rmSync(root, { recursive: true, force: true }));

  it.each([
    "skipVisibilityCheck",
    "allowInsecureScheme",
    "allowedOrigins",
    "allowCrossOriginFrame",
    "skipUserGesture",
    "script",
    "onFill",
  ])("rejects the property %s, which would weaken a check or carry code", (property) => {
    expect(errorsFor({ [property]: true })).toEqual([
      `lexicon/quirks.json: /quirks/0: unknown property "${property}"`,
    ]);
  });

  it("rejects such a property inside a field hint as well", () => {
    const fields = [{ selector: "#a", kind: "username", allowHidden: true }];
    expect(errorsFor({ fields }).join()).toContain('unknown property "allowHidden"');
  });

  it.each(["fixture", "issue"])("requires %s", (key) => {
    expect(errorsFor({ [key]: undefined }).join()).toContain(`required property '${key}'`);
  });

  it("reports an unsafe path with its quirk", () => {
    expect(errorsFor({ path: "^(a+)+$" })).toEqual([
      'lexicon/quirks.json: Q-0001: path "^(a+)+$" repeats a group',
    ]);
  });
});
