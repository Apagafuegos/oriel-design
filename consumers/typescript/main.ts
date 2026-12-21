import assert from "node:assert/strict";
import compact from "@pk/autofill-lexicon/compact.json" with { type: "json" };
import {
  type CompactLexicon,
  classify,
  decodeLexicon,
  type FieldInput,
} from "@pk/autofill-lexicon/reference";
import vectors from "@pk/autofill-lexicon/vectors/en.json" with { type: "json" };
import { color } from "@pk/design-tokens";
import { formatMessage } from "@pk/i18n";
import { en } from "@pk/i18n/en";
import { iconSymbols } from "@pk/icons";

assert.equal(color.light.action.primary.bg, "#15803d");
assert.equal(color.dark.action.primary.bg, "#22c55e");
assert.equal(formatMessage(en, "agent.fill.notice"), "Filled by agent via PK");
assert.ok("item.login" in iconSymbols);

const lexicon = decodeLexicon(compact as CompactLexicon);
for (const { id, input, expected } of vectors.vectors) {
  assert.equal(classify(input as FieldInput, lexicon).kind ?? null, expected.kind, id);
}
