import { describe, expect, it } from "vitest";
import { buildLexicon, loadSources, loadVectors } from "../build/lexicon/data.ts";
import { checkVectors } from "../build/lexicon/vectors.ts";
import { LOCALES } from "../build/locales.ts";
import { findKeywords } from "../lexicon/reference/keywords.ts";
import { normalize } from "../lexicon/reference/normalize.ts";
import { autocompleteKind, chooseField, classify } from "../lexicon/reference/score.ts";
import type { FieldInput } from "../lexicon/reference/types.ts";

const sources = loadSources();
const lexicon = buildLexicon(sources);
const run = (input: Partial<FieldInput>) => classify({ tag: "input", ...input }, lexicon);
const kindsIn = (text: string) =>
  findKeywords(normalize(text), lexicon.keywords, ["field"]).map((it) =>
    it.type === "field" ? it.kind : it.type,
  );

describe("normalize", () => {
  it.each([
    "userName",
    "user_name",
    "USER-NAME",
    "user name",
    "UserName",
    "user.name",
    "ＵＳＥＲ＿ＮＡＭＥ",
  ])("splits %s into user and name", (text) => expect(normalize(text)).toEqual(["user", "name"]));

  it.each([
    ["APIKey", ["api", "key"]],
    ["address2", ["address", "2"]],
    ["ログインID", ["ログイン", "id"]],
    ["Kullanıcı ADI", ["kullanici", "adi"]],
    ["ŞİFRE şifre SIFRE", ["sifre", "sifre", "sifre"]],
    ["İ ı I i", ["i", "i", "i", "i"]],
    ["Straße STRASSE", ["strasse", "strasse"]],
    ["Contraseña", ["contrasena"]],
    ["Contrasen\u0303a", ["contrasena"]],
    ["hasło", ["haslo"]],
    ["ещё", ["еще"]],
    ["ﾊﾟｽﾜｰﾄﾞ", ["パスワード"]],
    ["", []],
    ["*** — ***", []],
  ])("normalizes %j", (text, tokens) => expect(normalize(text)).toEqual(tokens));

  it("does not remove the marks that distinguish Japanese and Korean letters", () => {
    expect(normalize("ガ")).not.toEqual(normalize("カ"));
    expect(normalize("비밀번호")).toEqual(["비밀번호"]);
  });

  it("does not change its own result", () => {
    const words = sources.locales.flatMap(({ fields }) =>
      Object.values(fields).flatMap(({ strong, weak }) => [...strong, ...weak]),
    );
    const changed = words.filter((word) => {
      const tokens = normalize(word);
      return normalize(tokens.join(" ")).join(" ") !== tokens.join(" ");
    });
    expect(changed).toEqual([]);
  });
});

describe("keywords", () => {
  it("matches Latin and Cyrillic only at token boundaries", () => {
    expect(kindsIn("Compass direction")).toEqual([]);
    expect(kindsIn("pass")).toContain("currentPassword");
    expect(kindsIn("Паролька")).toEqual([]);
  });

  it("matches Japanese, Chinese and Korean inside a text without separators", () => {
    expect(kindsIn("ログインパスワードを入力")).toContain("currentPassword");
    expect(kindsIn("请输入密码")).toContain("currentPassword");
    expect(kindsIn("비밀번호를 입력하세요")).toContain("currentPassword");
  });

  it("prefers the longest keyword", () => {
    expect(kindsIn("user name")).toEqual(["username"]);
    expect(kindsIn("new password")).toEqual(["newPassword"]);
  });
});

describe("autocompleteKind", () => {
  it.each([
    ["username", "username"],
    ["section-login username webauthn", "username"],
    ["  Current-Password ", "currentPassword"],
    ["section-a shipping street-address", "addressLine1"],
    ["billing cc-number", "cardNumber"],
    ["home tel", "phone"],
    ["home username", undefined],
    ["username email", undefined],
    ["off", undefined],
    ["constructor", undefined],
    ["", undefined],
    [undefined, undefined],
  ])("reads %j as %s", (value, kind) => expect(autocompleteKind(value)).toBe(kind));
});

describe("vetoes", () => {
  it("vetoes the email field of a newsletter form", () => {
    const form = { text: "Subscribe to our newsletter", passwordFieldCount: 0 };
    const input = { type: "email", label: "Email", form };
    expect(run(input)).toMatchObject({ kind: null, score: 0, veto: "newsletter" });
    // The same words beside a password field describe a checkbox, not this field.
    expect(run({ ...input, form: { ...form, passwordFieldCount: 1 } }).kind).toBe("email");
  });

  it("lets an explicit credential token override a lexical veto", () => {
    const input = { label: "Search for your username", type: "text" };
    expect(run(input).veto).toBe("search");
    expect(run({ ...input, autocomplete: "username" })).toMatchObject({
      kind: "username",
      veto: null,
    });
    expect(run({ ...input, autocomplete: "email" }).veto).toBe("search");
  });

  it("never overrides a visibility or decoy veto", () => {
    const token = { autocomplete: "current-password", type: "password" };
    expect(run({ ...token, visible: false }).veto).toBe("decoy");
    expect(run({ ...token, label: "Leave this field blank" }).veto).toBe("decoy");
    expect(run({ ...token, quirkKind: "currentPassword", visible: false }).kind).toBeNull();
  });
});

describe("chooseField", () => {
  const choose = (...inputs: Partial<FieldInput>[]) =>
    chooseField(
      inputs.map((input) => ({ input: { tag: "input", ...input }, result: run(input) })),
      "username",
    );
  const named = { label: "Username", name: "username" };

  it("takes the highest score, then the explicit token, then the first in the document", () => {
    expect(choose({ label: "Username", placeholder: "Username" }, { ...named, id: "x" })).toBe(0);
    expect(choose(named, { ...named, placeholder: "Username" })).toBe(1);
    expect(choose(named, named)).toBe(0);
    // Both score 100: once from words with a structural signal, once from the token.
    const words = { ...named, form: { precedesPassword: true } };
    expect(run(words).score).toBe(run({ autocomplete: "username" }).score);
    expect(choose(words, { autocomplete: "username" })).toBe(1);
  });

  it("returns -1 when no field has the kind", () => {
    expect(choose({ label: "City", name: "city" })).toBe(-1);
    expect(choose()).toBe(-1);
  });
});

it("uses integer weights only, so that every runtime computes the same score", () => {
  expect(Object.values(sources.scoring.weights).every(Number.isInteger)).toBe(true);
});

it("does not depend on the order of languages or keywords", () => {
  const reversed = buildLexicon({ ...sources, locales: sources.locales.toReversed() });
  const vectors = LOCALES.flatMap((locale) => loadVectors(locale).vectors);
  expect(checkVectors(vectors, reversed)).toEqual([]);
});

describe("conformance vectors", () => {
  it.each(LOCALES)("%s agrees with the reference classifier", (locale) => {
    expect(checkVectors(loadVectors(locale).vectors, lexicon)).toEqual([]);
  });

  it.each(LOCALES)("%s has vectors that need its own vocabulary", (locale) => {
    const others = buildLexicon({
      ...sources,
      locales: sources.locales.filter((it) => it.locale !== locale),
    });
    expect(checkVectors(loadVectors(locale).vectors, others).length).toBeGreaterThanOrEqual(10);
  });

  it("have unique identifiers", () => {
    const ids = LOCALES.flatMap((locale) => loadVectors(locale).vectors.map(({ id }) => id));
    expect(new Set(ids).size).toBe(ids.length);
  });

  it.each(Object.keys(sources.scoring.weights))("cover the weight %s", (name) => {
    const { scoring } = sources;
    const weights = { ...scoring.weights, [name]: 0 };
    const changed = buildLexicon({ ...sources, scoring: { ...scoring, weights } });
    const vectors = LOCALES.flatMap((locale) => loadVectors(locale).vectors);
    expect(checkVectors(vectors, changed)).not.toEqual([]);
  });

  it("cover every veto category", () => {
    const { categories } = sources.vetoes;
    const vetoes = LOCALES.flatMap((it) => loadVectors(it).vectors.map((v) => v.expected.veto));
    expect(Object.keys(categories).filter((name) => !vetoes.includes(name as never))).toEqual([]);
  });

  it("report a changed result", () => {
    const [vector] = loadVectors("en").vectors;
    if (vector === undefined) throw new Error("no vector");
    const wrong = { ...vector, expected: { ...vector.expected, score: 1 } };
    expect(checkVectors([wrong], lexicon).join()).toContain(`${vector.id}: expected`);
  });
});
