import { cpSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { readLexiconFile } from "../build/lexicon/data.ts";
import { checkFrames, type Frame, type FrameFile } from "../build/lexicon/frames.ts";
import { REPO_ROOT } from "../build/paths.ts";
import { validateLexicon } from "../build/validate.ts";

const today = new Date("2027-06-01T12:00:00Z");
const entry: Frame = {
  host: "pay.example.com",
  match: "host",
  purpose: "payment",
  kinds: ["cardNumber"],
  evidence: "https://docs.example.com/csp",
  reviewed: "2027-01-01",
};
const check = (patches: Partial<Frame>[], options = { release: true }) =>
  checkFrames(
    { schemaVersion: 1, frames: patches.map((patch) => ({ ...entry, ...patch })) },
    today,
    options,
  );

describe("shipped frames", () => {
  const { frames } = readLexiconFile<FrameFile>("frames.json");

  it("cover payment and single sign-on with exact hosts", () => {
    expect(new Set(frames.map(({ purpose }) => purpose))).toEqual(new Set(["payment", "sso"]));
    expect(frames.filter(({ match }) => match !== "host")).toEqual([]);
  });

  it("do not include the providers' test systems, where no real card belongs", () => {
    expect(frames.filter(({ host }) => /test|sandbox/.test(host))).toEqual([]);
  });
});

describe("host", () => {
  it("accepts an exact host and a registrable domain", () => {
    expect(check([{}, { host: "example.org", match: "registrableDomain" }])).toEqual([]);
  });

  it.each(["co.uk", "com.au", "github.io", "s3.amazonaws.com", "myshopify.com"])(
    "rejects the public suffix %s",
    (host) => {
      expect(check([{ host, match: "registrableDomain" }]).join()).toContain("public suffix");
      expect(check([{ host }]).join()).toContain("public suffix");
    },
  );

  it("rejects a name outside the public DNS", () => {
    expect(check([{ host: "pay.internal" }]).join()).toContain("no known public suffix");
  });

  it("rejects a registrable-domain match on a subdomain", () => {
    expect(check([{ match: "registrableDomain" }])).toEqual([
      'pay.example.com: match "registrableDomain" needs the registrable domain itself, "example.com"',
    ]);
  });

  it("rejects a host that is listed twice or already covered", () => {
    expect(check([{}, {}])).toEqual(["pay.example.com: is listed twice"]);
    expect(check([{}, { host: "example.com", match: "registrableDomain" }])).toEqual([
      'pay.example.com: is already covered by the entry for "example.com"',
    ]);
  });
});

it.each(["https://localhost/csp", "https://10.0.0.1/", "https://user:pw@example.com/"])(
  "rejects the evidence %s",
  (evidence) => expect(check([{ evidence }]).join()).toContain("is not a public page"),
);

describe("review date", () => {
  it("expires after 365 days, but only for a release", () => {
    expect(check([{ reviewed: "2026-06-01" }])).toEqual([]);
    expect(check([{ reviewed: "2026-05-31" }])).toEqual([
      "pay.example.com: last reviewed on 2026-05-31, more than 365 days ago; review it again or remove it",
    ]);
    expect(check([{ reviewed: "2026-05-31" }], { release: false })).toEqual([]);
  });

  it("must be a real date that is not in the future", () => {
    expect(check([{ reviewed: "2027-02-29" }]).join()).toContain("not a calendar date");
    expect(check([{ reviewed: "2027-06-02" }])).toEqual([]);
    expect(check([{ reviewed: "2027-06-03" }]).join()).toContain("in the future");
  });
});

describe("validate", () => {
  let root: string;
  const errorsFor = (patch: Partial<Record<keyof Frame, unknown>>, release = false) => {
    const data = { schemaVersion: 1, frames: [{ ...entry, ...patch }] };
    writeFileSync(join(root, "lexicon/frames.json"), JSON.stringify(data));
    return validateLexicon(root, { release, today }).errors.filter((it) => it.includes("frames"));
  };

  beforeEach(() => {
    root = mkdtempSync(join(tmpdir(), "oriel-design-"));
    cpSync(join(REPO_ROOT, "lexicon/schema"), join(root, "lexicon/schema"), { recursive: true });
  });
  afterEach(() => rmSync(root, { recursive: true, force: true }));

  it.each(["username", "email", "phone", "currentPassword", "newPassword", "totp", "apiSecret"])(
    "rejects %s in a payment frame",
    (kind) => {
      expect(errorsFor({ kinds: ["cardNumber", kind] }).join()).toContain("/frames/0/kinds/1");
    },
  );

  it("rejects wildcards and public suffixes", () => {
    expect(errorsFor({ host: "*" })).not.toEqual([]);
    expect(errorsFor({ host: "*.example.com" })).not.toEqual([]);
    expect(errorsFor({ host: "co.uk" }).join()).toContain("public suffix");
  });

  it("applies the review expiry only to a release", () => {
    expect(errorsFor({ reviewed: "2026-01-01" })).toEqual([]);
    expect(errorsFor({ reviewed: "2026-01-01" }, true).join()).toContain("365 days ago");
  });
});
