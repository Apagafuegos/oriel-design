export { type CompactLexicon, decodeLexicon } from "./compact.ts";
export { normalize } from "./normalize.ts";
export { autocompleteKind, chooseField, classify, type Lexicon } from "./score.ts";
export type {
  Classification,
  FieldInput,
  FieldKind,
  Scoring,
  VetoCategory,
} from "./types.ts";
