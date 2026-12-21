// Do not edit. Generated from i18n/ by `pnpm i18n:build`.

export type Locale = "en" | "es" | "de" | "fr" | "pt" | "it" | "nl" | "pl" | "ru" | "ja" | "zh" | "ko" | "tr";

/** Arguments of every message. Pass them as plain text: the result is text, never markup. */
export interface MessageArgs {
  /** Item type: user name and password for a site or app. */
  readonly "item.type.login": undefined;
  /** Item type: FIDO2 passkey. Use the term your platform vendor uses. */
  readonly "item.type.passkey": undefined;
  /** Item type: key and secret for a programming interface. */
  readonly "item.type.apiKey": undefined;
  /** Item type: credit or debit card. */
  readonly "item.type.paymentCard": undefined;
  /** Item type: name, address and contact details of a person. */
  readonly "item.type.identity": undefined;
  /** Item type: encrypted free text. */
  readonly "item.type.secureNote": undefined;
  /** Item type: key pair for SSH. */
  readonly "item.type.sshKey": undefined;
  /** A field the user added to an item. */
  readonly "item.type.customField": undefined;
  /** Encrypted file attached to an item. */
  readonly "item.type.attachment": undefined;
  /** Personal folder that groups items. */
  readonly "item.type.folder": undefined;
  /** Group of items shared in an organization. */
  readonly "item.type.collection": undefined;
  /** Product name for an ephemeral encrypted share. Keep it untranslated. */
  readonly "item.type.send": undefined;
  /** State label and tooltip. */
  readonly "vault.locked": undefined;
  /** State label and tooltip. */
  readonly "vault.unlocked": undefined;
  /** Banner while the server cannot be reached. */
  readonly "vault.offline": undefined;
  /** State label during a sync. */
  readonly "vault.syncing": undefined;
  /** Name of the copy kept when two devices changed the same item. {itemName} is the name of the item. */
  readonly "vault.conflictCopy": { readonly itemName: string };
  /** Button. */
  readonly "action.save": undefined;
  /** Button that replaces the stored value of an existing item. */
  readonly "action.update": undefined;
  /** Button that closes a dialog without doing anything. */
  readonly "action.cancel": undefined;
  /** Button that proceeds after a warning. */
  readonly "action.continue": undefined;
  /** Button that copies a value to the clipboard. */
  readonly "action.copy": undefined;
  /** Button that reveals a concealed password or secret. */
  readonly "action.reveal": undefined;
  /** Button that conceals a revealed password or secret. */
  readonly "action.conceal": undefined;
  /** Button that locks the vault immediately. */
  readonly "action.lock": undefined;
  /** Button that fills the saved values into the form. */
  readonly "action.fill": undefined;
  /** Title of the unlock screen. Password Keeper is the product name. */
  readonly "unlock.title": undefined;
  /** Field label. The one password that decrypts the vault. */
  readonly "unlock.masterPassword": undefined;
  /** Button that unlocks the vault. */
  readonly "unlock.action": undefined;
  /** Button that starts the fingerprint or face prompt of the operating system. */
  readonly "unlock.withBiometrics": undefined;
  /** Error after a failed unlock. */
  readonly "unlock.wrongPassword": undefined;
  /** Shown after too many failed biometric attempts. */
  readonly "unlock.biometricsFailed": undefined;
  /** Delay after repeated wrong master passwords. */
  readonly "unlock.retryIn": { readonly seconds: number };
  /** Shown when the master password is created or changed. */
  readonly "unlock.noRecovery": undefined;
  /** Title of the extra verification for a protected item. */
  readonly "reprompt.title": undefined;
  /** Text of the extra verification. {itemName} is the name of the item. */
  readonly "reprompt.message": { readonly itemName: string };
  /** Confirmation before filling a form embedded from another site. {frameHost} receives the data, {topHost} is in the address bar. */
  readonly "fill.confirm.crossOrigin": { readonly frameHost: string; readonly topHost: string };
  /** Warning before filling on an HTTP page. {host} is the site. */
  readonly "fill.warn.insecure": { readonly host: string };
  /** Warning when the site does not match the saved login. */
  readonly "fill.warn.originMismatch": { readonly savedHost: string; readonly currentHost: string };
  /** Button that fills despite a warning. Must read as the risky choice. */
  readonly "fill.confirm.action": undefined;
  /** Notice after an incomplete fill. */
  readonly "fill.partial": undefined;
  /** Empty state of the suggestion menu. */
  readonly "fill.noMatch": undefined;
  /** Notice shown whenever an AI agent filled a form. PK is the product abbreviation. The English text is fixed. */
  readonly "agent.fill.notice": undefined;
  /** Button in the agent-fill notice. Revokes the agent immediately. */
  readonly "agent.fill.stop": undefined;
  /** States the limit of blind fill: the value is visible to scripts in the page. */
  readonly "agent.fill.exposure": undefined;
  /** Recommendation shown when agent fill is turned on. */
  readonly "agent.fill.separateProfile": undefined;
  /** Title of the approval request. {agentName} is the name of the enrolled agent. */
  readonly "agent.request.title": { readonly agentName: string };
  /** Approval question. {itemName} is the vault item, {host} the target site. */
  readonly "agent.request.message": { readonly agentName: string; readonly itemName: string; readonly host: string };
  /** Button that approves exactly one use. */
  readonly "agent.request.allowOnce": undefined;
  /** Default button that refuses the request. */
  readonly "agent.request.deny": undefined;
  /** Confirmation after an agent was revoked. */
  readonly "agent.stopped": undefined;
  /** Prompt when a site registers a passkey. {rpId} is the site the passkey belongs to. */
  readonly "passkey.create.title": { readonly rpId: string };
  /** Prompt when a site asks for a passkey. */
  readonly "passkey.use.title": { readonly rpId: string };
  /** Shown when the request comes from an embedded page of another site. */
  readonly "passkey.crossOrigin": { readonly frameHost: string; readonly topHost: string };
  /** Button that hands over to the passkey dialog of the browser or system. */
  readonly "passkey.otherDevice": undefined;
  /** Shown when a site demands user verification. */
  readonly "passkey.verify": { readonly rpId: string };
  /** Warning before an unencrypted export. */
  readonly "export.warn.unencrypted": undefined;
  /** Warning before a password-protected export. */
  readonly "export.warn.password": undefined;
  /** Button that writes the unencrypted file. Must read as the risky choice. */
  readonly "export.confirm": undefined;
  /** Shown after an import from an unencrypted file. */
  readonly "import.deleteFile": undefined;
  /** Result of an import. */
  readonly "import.itemsImported": { readonly count: number };
  /** Result of an import: entries that could not be read. */
  readonly "import.itemsSkipped": { readonly count: number };
  /** Notice after copying. {label} is the translated name of the field, such as Password. */
  readonly "clipboard.copied": { readonly label: string };
  /** Notice after copying a secret. */
  readonly "clipboard.clearsIn": { readonly seconds: number };
  /** Notice after the secret was removed from the clipboard. */
  readonly "clipboard.cleared": undefined;
  /** Warning when the secret could not be removed. */
  readonly "clipboard.notCleared": undefined;
  /** Explains automatic clearing without permission to read the clipboard. */
  readonly "clipboard.mayOverwrite": undefined;
  /** Prompt after signing in with a login that is not stored. */
  readonly "save.new": undefined;
  /** Prompt after signing in with a changed password. */
  readonly "save.update": undefined;
  /** Button that turns off save prompts for the current site. */
  readonly "save.never": undefined;
  /** Label of a time-based one-time code. */
  readonly "totp.code": undefined;
  /** Remaining validity of a one-time code, also read by screen readers. */
  readonly "totp.expiresIn": { readonly seconds: number };
  /** Error VaultLocked: the operation needs an unlocked vault. */
  readonly "error.vaultLocked": undefined;
  /** Error UserDenied: the user refused, or did not answer in time. */
  readonly "error.userDenied": undefined;
  /** Error InvalidRpId: the passkey belongs to another site. */
  readonly "error.invalidRpId": undefined;
  /** Error OriginMismatch. */
  readonly "error.originMismatch": undefined;
  /** Error DomainNotAllowed: the target is outside the grant. */
  readonly "error.domainNotAllowed": undefined;
  /** Error GrantExpired. */
  readonly "error.grantExpired": undefined;
  /** Error PrincipalRevoked. */
  readonly "error.principalRevoked": undefined;
  /** Error when desktop and extension use different accounts. */
  readonly "error.accountMismatch": undefined;
  /** Error when an encrypted item fails its integrity check. */
  readonly "error.decryptionFailed": undefined;
  /** Error RollbackDetected: possible replay of old data by the server. */
  readonly "error.rollbackDetected": undefined;
  /** Error UnsupportedEnvelopeVersion. */
  readonly "error.unsupportedVersion": undefined;
  /** Error when the server no longer accepts the session. */
  readonly "error.sessionExpired": undefined;
  /** Error for a failed network request. */
  readonly "error.offline": undefined;
}

export type MessageKey = keyof MessageArgs;

export type Message =
  | string
  | ({ readonly arg: string; readonly other: string } & {
      readonly [C in Intl.LDMLPluralRule]?: string;
    });

export interface Catalog {
  readonly locale: Locale;
  readonly messages: Readonly<Record<MessageKey, Message>>;
}

const pluralRules = new Map<Locale, Intl.PluralRules>();

function pluralCategory(locale: Locale, count: number): Intl.LDMLPluralRule {
  let rules = pluralRules.get(locale);
  if (rules === undefined) {
    rules = new Intl.PluralRules(locale);
    pluralRules.set(locale, rules);
  }
  return rules.select(count);
}

/** Replaces all arguments in one pass, so a value that looks like an argument stays as it is. */
export function formatMessage<K extends MessageKey>(
  catalog: Catalog,
  key: K,
  ...args: MessageArgs[K] extends undefined ? [] : [MessageArgs[K]]
): string {
  const values = (args[0] ?? {}) as Readonly<Record<string, string | number>>;
  const fill = (text: string, pattern: RegExp, count?: number) =>
    text.replace(pattern, (match, name?: string) =>
      String((name === undefined ? count : values[name]) ?? match),
    );
  const message = catalog.messages[key];
  if (typeof message === "string") return fill(message, /\{(\w+)\}/g);
  const count = Number(values[message.arg]);
  const text = message[pluralCategory(catalog.locale, count)] ?? message.other;
  return fill(text, /\{(\w+)\}|#/g, count);
}
