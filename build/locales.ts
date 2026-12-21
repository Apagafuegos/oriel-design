/** The launch languages. English is the source language of the shared copy. */
export const LOCALES = [
  ...(["en", "es", "de", "fr", "pt", "it", "nl"] as const),
  ...(["pl", "ru", "ja", "zh", "ko", "tr"] as const),
] as const;

export type Locale = (typeof LOCALES)[number];

export const isLocale = (name: string): name is Locale =>
  (LOCALES as readonly string[]).includes(name);

/** Reads `--locale es,fr` from the command line. Without it, all locales are selected. */
export function localesFromArguments(args = process.argv): readonly Locale[] {
  const index = args.indexOf("--locale");
  if (index === -1) return LOCALES;
  const names = (args[index + 1] ?? "").split(",");
  const unknown = names.filter((name) => !isLocale(name));
  if (unknown.length > 0) throw new Error(`unknown locale "${unknown.join(", ")}"`);
  return names.filter(isLocale);
}
