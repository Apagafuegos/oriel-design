import { cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { LOCALES } from "../build/locales.ts";
import { REPO_ROOT } from "../build/paths.ts";
import {
  describeError,
  loadValidators,
  SCHEMA_NAMES,
  type SchemaName,
  validateLexicon,
} from "../build/validate.ts";

type Json = Record<string, unknown>;

const readJson = (path: string): Json => JSON.parse(readFileSync(join(REPO_ROOT, path), "utf8"));
const sample = (name: SchemaName, kind: "valid" | "invalid") =>
  readJson(`test/fixtures/schema/${name}.${kind}.json`);
const schema = (name: string) => readJson(`lexicon/schema/${name}.schema.json`);

const PREDICATES = new Set(["contains", "if", "then"]);
const validators = loadValidators();

function errorsFor(name: SchemaName, data: unknown): string[] {
  const validate = validators[name];
  return validate(data) ? [] : (validate.errors ?? []).map(describeError);
}

const invalidReasons: Record<SchemaName, string> = {
  locale: "/fields/currentPassword: must have required property 'strong'",
  vetoes: "/categories/search/absolute:",
  scoring: "/weights/labelStrong: must be integer",
  frames: "/frames/0/kinds/4: must be one of cardholder",
  quirks: '/quirks/0: unknown property "skipVisibilityCheck"',
  vectors: "/vectors: must NOT have fewer than 20 items",
};

describe.each(SCHEMA_NAMES)("%s schema", (name) => {
  it("accepts the valid sample", () => {
    expect(errorsFor(name, sample(name, "valid"))).toEqual([]);
  });

  it("rejects the invalid sample for the intended reason", () => {
    expect(errorsFor(name, sample(name, "invalid")).join("\n")).toContain(invalidReasons[name]);
  });

  it("closes every object against unknown properties", () => {
    const open: string[] = [];
    const visit = (node: unknown, path: string) => {
      if (typeof node !== "object" || node === null) return;
      const object = node as Json;
      if (object.type === "object" && object.additionalProperties !== false) open.push(path);
      for (const [key, value] of Object.entries(object)) {
        // Predicates only test a value that the enclosing definition already closes.
        if (!PREDICATES.has(key)) visit(value, `${path}/${key}`);
      }
    };
    visit(schema(name), name);
    expect(open).toEqual([]);
  });
});

describe("shared definitions", () => {
  const definitions = schema("common").$defs as Record<string, { enum: string[] }>;

  it("requires every locale to cover every field kind", () => {
    const { fields } = schema("locale").properties as Record<string, { required: string[] }>;
    expect(fields?.required).toEqual(definitions.fieldKind?.enum);
  });

  it("lists the thirteen launch locales", () => {
    expect(definitions.locale?.enum).toEqual([...LOCALES]);
  });
});

describe("frame entries", () => {
  const withFrame = (patch: Json) => {
    const data = sample("frames", "valid") as { frames: Json[] };
    return { ...data, frames: [{ ...data.frames[0], ...patch }] };
  };

  it.each(["*", "*.example.com", "com", "https://example.com", "example.com:443", "EXAMPLE.com"])(
    "rejects %s as a host",
    (host) => {
      expect(errorsFor("frames", withFrame({ host })).join()).toContain("/frames/0/host");
    },
  );

  it("rejects card kinds in a single sign-on frame", () => {
    const frame = withFrame({ purpose: "sso", kinds: ["username", "cardNumber"] });
    expect(errorsFor("frames", frame).join()).toContain("/frames/0/kinds/1");
  });

  it.each(["evidence", "reviewed"])("requires %s", (key) => {
    const data = withFrame({});
    delete data.frames[0]?.[key];
    expect(errorsFor("frames", data).join()).toContain(`must have required property '${key}'`);
  });
});

describe("quirk entries", () => {
  it.each(["fixture", "issue"])("requires %s", (key) => {
    const data = sample("quirks", "valid") as { quirks: Json[] };
    delete data.quirks[0]?.[key];
    expect(errorsFor("quirks", data).join()).toContain(`must have required property '${key}'`);
  });

  it("rejects an entry that corrects nothing", () => {
    const entry = { id: "Q-0001", site: "example.com", fixture: "quirk-0001", issue: "#1" };
    expect(errorsFor("quirks", { schemaVersion: 1, quirks: [entry] })).not.toEqual([]);
  });
});

it("requires at least five negative vectors", () => {
  const data = sample("vectors", "valid") as { vectors: { expected: Json }[] };
  for (const vector of data.vectors) vector.expected.kind = "username";
  expect(errorsFor("vectors", data).join()).toContain("must contain at least 5 valid item(s)");
});

describe("validate runner", () => {
  let root: string;
  const write = (path: string, data: unknown) =>
    writeFileSync(join(root, "lexicon", path), JSON.stringify(data));

  beforeEach(() => {
    root = mkdtempSync(join(tmpdir(), "oriel-design-"));
    cpSync(join(REPO_ROOT, "lexicon/schema"), join(root, "lexicon/schema"), { recursive: true });
    mkdirSync(join(root, "lexicon/locales"));
  });
  afterEach(() => rmSync(root, { recursive: true, force: true }));

  it("names the locale file and field kind of a missing keyword list", () => {
    write("locales/tr.json", sample("locale", "invalid"));
    expect(validateLexicon(root).errors).toContain(
      "lexicon/locales/tr.json: /fields/currentPassword: must have required property 'strong'",
    );
  });

  it("rejects a locale stored under another locale's file name", () => {
    write("locales/de.json", sample("locale", "valid"));
    expect(validateLexicon(root).errors).toEqual([
      'lexicon/locales/de.json: locale "tr" does not match the file name',
    ]);
  });

  it("rejects data that no schema covers", () => {
    write("extra.json", {});
    expect(validateLexicon(root).errors).toEqual([
      "lexicon/extra.json: no schema covers this file",
    ]);
  });

  it("rejects a strong keyword that decides between two field kinds", () => {
    const locale = readJson("lexicon/locales/en.json") as {
      fields: Record<string, { strong: string[] }>;
    };
    locale.fields.city?.strong.push("User-Name");
    write("locales/en.json", locale);
    const { errors } = validateLexicon(root);
    expect(errors).toHaveLength(1);
    expect(errors[0]).toMatch(/strong keyword "user ?name" \(en fields\.username\) is also/i);
    expect(errors[0]).toContain('"User-Name" (en fields.city)');
  });

  it("requires the complete data set only for a release", () => {
    expect(validateLexicon(root).errors).toEqual([]);
    expect(validateLexicon(root, { release: true }).errors).toHaveLength(30);
  });
});
