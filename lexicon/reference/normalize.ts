/**
 * Text normalization, step by step. Every classifier has to produce the same tokens.
 *
 * 1. NFKC, so that full-width and compatibility forms equal the ordinary ones.
 * 2. Split at everything that is not a letter, digit or combining mark.
 * 3. Split camelCase (`userName`, `APIKey`), between letters and digits, and between CJK and others.
 * 4. Lowercase without a locale. `İ`, `I` and `ı` all become `i`.
 * 5. Remove diacritics of Latin and Cyrillic letters, and replace the letters in `LETTERS`.
 */

/** Letters that have no canonical decomposition. */
const LETTERS: Readonly<Record<string, string>> = {
  ß: "ss",
  æ: "ae",
  œ: "oe",
  ø: "o",
  ł: "l",
  đ: "d",
  ı: "i",
};

const inRanges = (ranges: readonly (readonly [number, number])[], code: number) =>
  ranges.some(([from, to]) => code >= from && code <= to);

/** Ideographs, kana and Hangul, written without reliable spaces between words. */
const CJK_RANGES = [
  [0x1100, 0x11ff], // Hangul Jamo
  [0x3005, 0x3007], // ideographic iteration mark, closing mark and zero
  [0x3040, 0x30ff], // Hiragana and Katakana
  [0x3130, 0x318f], // Hangul compatibility Jamo
  [0x31f0, 0x31ff], // Katakana phonetic extensions
  [0x3400, 0x4dbf], // CJK Extension A
  [0x4e00, 0x9fff], // CJK Unified Ideographs
  [0xac00, 0xd7af], // Hangul syllables
  [0xf900, 0xfaff], // CJK compatibility ideographs
] as const;

export const isCjk = (character: string) =>
  inRanges(CJK_RANGES, character.codePointAt(0) as number);

/** True when a keyword is matched as a substring instead of at token boundaries. */
export const containsCjk = (text: string) => [...text].some(isCjk);

const UPPER = /\p{Lu}/u;
const LOWER = /\p{Ll}/u;
const DIGIT = /\p{Nd}/u;
const MARK = /\p{M}/u;

type CharacterClass = "upper" | "lower" | "digit" | "cjk" | "other";

function classOf(character: string): CharacterClass {
  if (isCjk(character)) return "cjk";
  if (DIGIT.test(character)) return "digit";
  if (UPPER.test(character)) return "upper";
  return LOWER.test(character) ? "lower" : "other";
}

/** Splits one word without separators. A combining mark stays with its letter. */
function splitWord(word: string): string[] {
  const characters = [...word];
  const classes: CharacterClass[] = [];
  for (const character of characters) {
    const previous = classes.at(-1);
    classes.push(MARK.test(character) && previous !== undefined ? previous : classOf(character));
  }
  const tokens: string[] = [];
  let token = "";
  for (const [index, character] of characters.entries()) {
    const [previous, current, next] = [classes[index - 1], classes[index], classes[index + 1]];
    const boundary =
      previous !== undefined &&
      previous !== current &&
      // `Name` stays whole. In `APIKey` the last capital belongs to the next word.
      !(previous === "upper" && current === "lower");
    const acronymEnd = previous === "upper" && current === "upper" && next === "lower";
    if ((boundary || acronymEnd) && !MARK.test(character)) {
      tokens.push(token);
      token = "";
    }
    token += character;
  }
  return [...tokens, token];
}

function fold(token: string): string {
  return token
    .replaceAll("İ", "i")
    .toLowerCase()
    .replace(/[ßæœøłđı]/g, (letter) => LETTERS[letter] as string)
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .normalize("NFC");
}

/** Normalized tokens of a label, attribute or keyword. */
export function normalize(text: string): string[] {
  return (text.normalize("NFKC").match(/[\p{L}\p{N}\p{M}]+/gu) ?? [])
    .flatMap(splitWord)
    .map(fold)
    .filter((token) => token !== "");
}
