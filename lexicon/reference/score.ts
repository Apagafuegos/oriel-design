import { findKeywords, type KeywordTable, type Meaning } from "./keywords.ts";
import { normalize } from "./normalize.ts";
import {
  ACTIONS,
  type ActionName,
  type Classification,
  FIELD_KINDS,
  type FieldInput,
  type FieldKind,
  type Scoring,
  TEXT_SOURCES,
  type TextSource,
  VETO_CATEGORIES,
  type VetoCategory,
  type VetoRule,
} from "./types.ts";

export interface Lexicon {
  readonly scoring: Scoring;
  readonly keywords: KeywordTable;
  readonly vetoRules: Readonly<Record<VetoCategory, VetoRule>>;
}

/** HTML autofill field names. Names that are missing here carry no signal. */
const AUTOCOMPLETE_KINDS: ReadonlyMap<string, FieldKind> = new Map(
  Object.entries({
    username: "username",
    email: "email",
    tel: "phone",
    "tel-national": "phone",
    "current-password": "currentPassword",
    "new-password": "newPassword",
    "one-time-code": "totp",
    "cc-name": "cardholder",
    "cc-number": "cardNumber",
    "cc-exp-month": "cardExpMonth",
    "cc-exp-year": "cardExpYear",
    "cc-exp": "cardExpCombined",
    "cc-csc": "cardCvv",
    "given-name": "givenName",
    "family-name": "familyName",
    name: "fullName",
    organization: "company",
    "street-address": "addressLine1",
    "address-line1": "addressLine1",
    "address-line2": "addressLine2",
    "address-level2": "city",
    "address-level1": "region",
    "postal-code": "postalCode",
    country: "country",
    "country-name": "country",
  } as const),
);
const CONTACT_TYPES = new Set(["home", "work", "mobile", "fax", "pager"]);

/** Kinds whose explicit `autocomplete` token overrides a lexical veto. */
const CREDENTIALS: ReadonlySet<FieldKind> = new Set([
  ...(["username", "currentPassword", "newPassword", "totp"] as const),
]);
const PASSWORDS: ReadonlySet<FieldKind> = new Set([
  ...(["currentPassword", "newPassword", "confirmPassword"] as const),
]);
const IDENTIFIERS: readonly FieldKind[] = ["username", "email", "phone"];
/** Other secrets that sites conceal with `type=password`. */
const CONCEALED: readonly FieldKind[] = [
  ...(["totp", "cardNumber", "cardCvv", "nationalId", "apiKey", "apiSecret"] as const),
];
const ACTION_KINDS: Readonly<Record<ActionName, readonly FieldKind[]>> = {
  signIn: [...IDENTIFIERS, "currentPassword", "totp"],
  signUp: [...IDENTIFIERS, "newPassword", "confirmPassword"],
  changePassword: ["currentPassword", "newPassword", "confirmPassword"],
  next: [...IDENTIFIERS, "totp"],
};

/** Sources that share one weight. Each group counts once per kind, strong before weak. */
const SOURCE_GROUPS = [
  { sources: ["label"], weight: "labelStrong" },
  { sources: ["ariaLabel", "placeholder"], weight: "ariaLabelOrPlaceholderStrong" },
  { sources: ["name", "id"], weight: "nameOrIdStrong" },
  { sources: ["nearbyText"], weight: "nearbyTextStrong" },
] as const;

/** Reads `[section-*] [shipping|billing] [contact type] field [webauthn]`. */
export function autocompleteKind(value: string | undefined): FieldKind | undefined {
  const tokens = (value ?? "").toLowerCase().split(/\s+/).filter(Boolean);
  if (tokens.at(-1) === "webauthn") tokens.pop();
  if (tokens[0]?.startsWith("section-")) tokens.shift();
  if (tokens[0] === "shipping" || tokens[0] === "billing") tokens.shift();
  const contact = CONTACT_TYPES.has(tokens[0] ?? "") && tokens.shift() !== undefined;
  const kind = tokens.length === 1 ? AUTOCOMPLETE_KINDS.get(tokens[0] as string) : undefined;
  return contact && kind !== "email" && kind !== "phone" ? undefined : kind;
}

function actionIn(text: string | undefined, keywords: KeywordTable): ActionName | undefined {
  const found = findKeywords(normalize(text ?? ""), keywords, ["action"]);
  return ACTIONS.find((action) => found.some((it) => it.type === "action" && it.action === action));
}

type FieldMeaning = Extract<Meaning, { type: "field" }>;

/** Which password a password field asks for: its own words first, then its place in the form. */
function passwordKind(
  input: FieldInput,
  explicit: FieldKind | undefined,
  named: readonly FieldMeaning[],
  action: ActionName | undefined,
): FieldKind {
  if (explicit === "currentPassword") return explicit;
  const names = (kind: FieldKind) => named.some((it) => it.kind === kind);
  if (names("confirmPassword")) return "confirmPassword";
  if (names("newPassword")) return "newPassword";
  if (named.some((it) => it.existing)) return "currentPassword";

  const index = input.form?.passwordIndex ?? 0;
  const count = Math.max(input.form?.passwordFieldCount ?? 1, index + 1);
  const at = (...kinds: FieldKind[]) => kinds[Math.min(index, kinds.length - 1)] as FieldKind;
  if (count >= 3) return at("currentPassword", "newPassword", "confirmPassword");
  if (count === 2 && action === "changePassword") return at("currentPassword", "newPassword");
  if (explicit === "newPassword" || action === "signUp" || action === "changePassword") {
    return at("newPassword", "confirmPassword");
  }
  if (count === 2 && action !== "signIn") return at("newPassword", "confirmPassword");
  return "currentPassword";
}

function findVeto(
  input: FieldInput,
  own: readonly Meaning[],
  explicit: FieldKind | undefined,
  action: ActionName | undefined,
  { keywords, vetoRules }: Lexicon,
): VetoCategory | null {
  const found = new Set<VetoCategory>();
  const collect = (meanings: readonly Meaning[], accept: (rule: VetoRule) => boolean) => {
    for (const meaning of meanings) {
      if (meaning.type === "veto" && accept(vetoRules[meaning.category]))
        found.add(meaning.category);
    }
  };
  if (input.visible === false) found.add("decoy");
  if (input.type === "search") found.add("search");
  collect(own, () => true);
  if ((input.form?.passwordFieldCount ?? 0) === 0 && action !== "signIn") {
    for (const text of [input.nearbyText, input.form?.text, input.form?.submit]) {
      collect(findKeywords(normalize(text ?? ""), keywords, ["field", "veto"]), (rule) => {
        return rule.scope === "form";
      });
    }
  }
  const overridden = explicit !== undefined && CREDENTIALS.has(explicit);
  return (
    VETO_CATEGORIES.find(
      (category) => found.has(category) && (vetoRules[category].absolute || !overridden),
    ) ?? null
  );
}

/** Classifies one field. Uses integers only and depends on nothing but its arguments. */
export function classify(input: FieldInput, lexicon: Lexicon): Classification {
  const { keywords, scoring } = lexicon;
  const { weights } = scoring;
  const tokens: Partial<Record<TextSource, string[]>> = {};
  const meanings: Partial<Record<TextSource, Meaning[]>> = {};
  for (const source of TEXT_SOURCES) {
    const text = input[source];
    if (text === undefined) continue;
    tokens[source] = normalize(text);
    meanings[source] = findKeywords(tokens[source], keywords, ["field", "veto"]);
  }
  const own = TEXT_SOURCES.filter((it) => it !== "nearbyText").flatMap((it) => meanings[it] ?? []);
  const explicit = autocompleteKind(input.autocomplete);
  const submitAction = actionIn(input.form?.submit, keywords);
  // "Continue" says nothing about the form, so its description may.
  const formAction =
    submitAction === undefined || submitAction === "next"
      ? (actionIn(input.form?.text, keywords) ?? submitAction)
      : submitAction;

  const veto = findVeto(input, own, explicit, formAction, lexicon);
  if (veto !== null) return { tokens, kind: null, score: 0, veto, ambiguous: false };

  const scores = new Map<FieldKind, number>();
  const add = (kind: FieldKind, weight: number) => {
    scores.set(kind, (scores.get(kind) ?? 0) + weight);
  };
  if (explicit !== undefined) add(explicit, weights.autocompleteToken);
  if (input.quirkKind !== undefined) add(input.quirkKind, weights.quirkForceField);

  const named = own.filter((it) => it.type === "field" && it.strong) as FieldMeaning[];
  const password = passwordKind(input, explicit, named, formAction);
  for (const { sources, weight } of SOURCE_GROUPS) {
    const found = sources
      .flatMap((source) => meanings[source] ?? [])
      .filter((it): it is FieldMeaning => it.type === "field")
      // "Password" alone means the password that this field asks for.
      .map((it) => ({ ...it, kind: it.kind === "currentPassword" ? password : it.kind }));
    const strong = new Set(found.filter((it) => it.strong).map((it) => it.kind));
    const weak = new Set(found.map((it) => it.kind).filter((kind) => !strong.has(kind)));
    for (const kind of strong) add(kind, weights[weight]);
    for (const kind of weak) add(kind, weights.weakKeyword);
  }

  if (input.type === "password") {
    const best = (kinds: readonly FieldKind[]) =>
      kinds.toSorted((a, b) => (scores.get(b) ?? 0) - (scores.get(a) ?? 0))[0];
    const concealed = CONCEALED.filter(
      (kind) => explicit === kind || named.some((it) => it.kind === kind),
    );
    const isPassword =
      (explicit !== undefined && PASSWORDS.has(explicit)) ||
      named.some((it) => PASSWORDS.has(it.kind));
    add((isPassword ? undefined : best(concealed)) ?? password, weights.passwordType);
  }
  if (input.type === "email" || input.inputmode === "email") add("email", weights.inputModeOrType);
  if (input.type === "tel" || input.inputmode === "tel") add("phone", weights.inputModeOrType);

  if (input.form?.precedesPassword === true && input.type !== "password") {
    const known = IDENTIFIERS.filter((kind) => scores.has(kind));
    for (const kind of known.length === 0 ? (["username"] as const) : known) {
      add(kind, weights.usernamePrecedesPassword);
    }
  }
  const { min, max } = scoring.totpMaxLengthRange;
  const length = input.maxlength ?? 0;
  const numeric = input.inputmode === "numeric" || input.type === "number";
  if (numeric && length >= min && length <= max) add("totp", weights.totpMaxLength);

  for (const kind of submitAction === undefined ? [] : ACTION_KINDS[submitAction]) {
    if (scores.has(kind)) add(kind, weights.submitActionMatch);
  }
  if (input.readonly === true || input.disabled === true || input.hasListOptions === true) {
    for (const kind of scores.keys()) add(kind, weights.readonlyDisabledOrList);
  }

  const preferred = input.quirkKind ?? explicit;
  const [best, second] = [...scores].sort(
    ([a, scoreA], [b, scoreB]) =>
      scoreB - scoreA ||
      Number(b === preferred) - Number(a === preferred) ||
      FIELD_KINDS.indexOf(a) - FIELD_KINDS.indexOf(b),
  );
  const [kind, score] = best ?? [null, 0];
  const accepted = score >= scoring.acceptThreshold;
  return {
    tokens,
    kind: accepted ? kind : null,
    score,
    veto: null,
    ambiguous: accepted && score - (second?.[1] ?? 0) < scoring.ambiguityMargin,
  };
}

/**
 * Picks the field for a kind from the fields of one form in DOM order: the highest score, then an
 * explicit `autocomplete` token, then the first in the document. Returns -1 when no field fits.
 */
export function chooseField(
  fields: readonly { readonly input: FieldInput; readonly result: Classification }[],
  kind: FieldKind,
): number {
  const rank = (index: number) => {
    const { input, result } = fields[index] as (typeof fields)[number];
    return [result.score, Number(autocompleteKind(input.autocomplete) === kind)] as const;
  };
  return (
    [...fields.keys()]
      .filter((index) => fields[index]?.result.kind === kind)
      .toSorted((a, b) => {
        const [scoreA, explicitA] = rank(a);
        const [scoreB, explicitB] = rank(b);
        return scoreB - scoreA || explicitB - explicitA || a - b;
      })[0] ?? -1
  );
}
