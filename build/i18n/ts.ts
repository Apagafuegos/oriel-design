import { LOCALES, type Locale } from "../locales.ts";
import { type Entry, I18N_SOURCE, messageFor, templateOf } from "./entries.ts";

/** Types and formatter shared by the locale modules. Each locale can be loaded on its own. */
function renderIndex(entries: readonly Entry[]): string {
  const args = entries.map(({ key, args, pluralArg, description }) => {
    const members = args.map(
      (name) => `readonly ${name}: ${name === pluralArg ? "number" : "string"}`,
    );
    const type = members.length === 0 ? "undefined" : `{ ${members.join("; ")} }`;
    return `  /** ${description}. */\n  readonly "${key}": ${type};\n`;
  });
  return `// ${I18N_SOURCE}

export type Locale = ${LOCALES.map((locale) => `"${locale}"`).join(" | ")};

/** Arguments of every message. Pass them as plain text: the result is text, never markup. */
export interface MessageArgs {
${args.join("")}}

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
  if (typeof message === "string") return fill(message, /\\{(\\w+)\\}/g);
  const count = Number(values[message.arg]);
  const text = message[pluralCategory(catalog.locale, count)] ?? message.other;
  return fill(text, /\\{(\\w+)\\}|#/g, count);
}
`;
}

function renderLocale(entries: readonly Entry[], locale: Locale): string {
  const messages = entries.map((entry) => {
    const message = messageFor(entry, locale);
    const value =
      message.kind === "text"
        ? JSON.stringify(templateOf(message.parts))
        : `{ arg: "${message.arg}", ${Object.entries(message.cases)
            .map(([category, parts]) => `${category}: ${JSON.stringify(templateOf(parts))}`)
            .join(", ")} }`;
    return `    "${entry.key}": ${value},\n`;
  });
  return `// ${I18N_SOURCE}
import type { Catalog } from "./index.ts";

export const ${locale}: Catalog = {
  locale: "${locale}",
  messages: {
${messages.join("")}  },
};
`;
}

/** File name to content. */
export function renderTs(entries: readonly Entry[]): Map<string, string> {
  return new Map([
    ["index.ts", renderIndex(entries)],
    ...LOCALES.map((locale) => [`${locale}.ts`, renderLocale(entries, locale)] as const),
  ]);
}
