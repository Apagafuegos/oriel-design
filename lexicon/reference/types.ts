/** Field kinds in the order of `common.schema.json`. The order settles ties between kinds. */
export const FIELD_KINDS = [
  ...(["username", "email", "phone"] as const),
  ...(["currentPassword", "newPassword", "confirmPassword", "totp"] as const),
  ...(["cardholder", "cardNumber", "cardExpMonth", "cardExpYear", "cardExpCombined"] as const),
  ...(["cardCvv", "givenName", "familyName", "fullName", "company"] as const),
  ...(["addressLine1", "addressLine2", "city", "region", "postalCode", "country"] as const),
  ...(["nationalId", "apiKey", "apiSecret"] as const),
] as const;
export type FieldKind = (typeof FIELD_KINDS)[number];

/** Veto categories in the order in which they are reported. */
export const VETO_CATEGORIES = [
  ...(["decoy", "search", "captcha", "coupon"] as const),
  ...(["newsletter", "quantity", "amount", "comment"] as const),
] as const;
export type VetoCategory = (typeof VETO_CATEGORIES)[number];

/** Form actions. When a text names several, the first in this order counts. */
export const ACTIONS = ["changePassword", "signUp", "signIn", "next"] as const;
export type ActionName = (typeof ACTIONS)[number];

export interface LocaleVocabulary {
  readonly locale: string;
  readonly script: "latin" | "cyrillic" | "cjk";
  readonly fields: Readonly<
    Record<FieldKind, { readonly strong: readonly string[]; readonly weak: readonly string[] }>
  >;
  readonly actions: Readonly<Record<ActionName, readonly string[]>>;
}

export interface VetoRule {
  /** `form` also reads the text around the field, unless the form signs somebody in. */
  readonly scope: "field" | "form";
  /** An absolute veto also overrides an explicit `autocomplete` token. */
  readonly absolute: boolean;
}
export interface VetoVocabulary {
  readonly categories: Readonly<
    Record<
      VetoCategory,
      VetoRule & { readonly keywords: Readonly<Record<string, readonly string[]>> }
    >
  >;
}

export interface Scoring {
  readonly acceptThreshold: number;
  readonly ambiguityMargin: number;
  readonly totpMaxLengthRange: { readonly min: number; readonly max: number };
  readonly weights: {
    readonly autocompleteToken: number;
    readonly quirkForceField: number;
    readonly passwordType: number;
    readonly inputModeOrType: number;
    readonly labelStrong: number;
    readonly ariaLabelOrPlaceholderStrong: number;
    readonly nameOrIdStrong: number;
    readonly weakKeyword: number;
    readonly nearbyTextStrong: number;
    readonly usernamePrecedesPassword: number;
    readonly submitActionMatch: number;
    readonly totpMaxLength: number;
    readonly readonlyDisabledOrList: number;
  };
}

export const TEXT_SOURCES = [
  ...(["label", "ariaLabel", "placeholder"] as const),
  ...(["name", "id", "nearbyText"] as const),
] as const;
export type TextSource = (typeof TEXT_SOURCES)[number];

/** What a client knows about one field. Matches `input` in `vectors.schema.json`. */
export interface FieldInput extends Readonly<Partial<Record<TextSource, string>>> {
  readonly tag: "input" | "select" | "textarea";
  readonly type?: string;
  readonly inputmode?: string;
  readonly autocomplete?: string;
  readonly maxlength?: number;
  readonly readonly?: boolean;
  readonly disabled?: boolean;
  /** The input has a `list` attribute with options. */
  readonly hasListOptions?: boolean;
  /** False when the client found the field not visible to the user. */
  readonly visible?: boolean;
  /** Kind that a site quirk assigns to the field. */
  readonly quirkKind?: FieldKind;
  readonly form?: {
    /** Heading, legend or other text that describes the form. */
    readonly text?: string;
    /** Text of the submit control. */
    readonly submit?: string;
    readonly passwordFieldCount?: number;
    /** Position among the password fields of the form, from 0. */
    readonly passwordIndex?: number;
    /** The next field of the form is a password field. */
    readonly precedesPassword?: boolean;
  };
}

export interface Classification {
  readonly tokens: Readonly<Partial<Record<TextSource, readonly string[]>>>;
  readonly kind: FieldKind | null;
  /** Score of the best kind, also when it was not accepted. 0 after a veto. */
  readonly score: number;
  readonly veto: VetoCategory | null;
  /** The runner-up is close. Show the field on request, but never fill it with one keystroke. */
  readonly ambiguous: boolean;
}
