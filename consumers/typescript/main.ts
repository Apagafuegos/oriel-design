import assert from "node:assert/strict";
import compact from "@oriel/autofill-lexicon/compact.json" with { type: "json" };
import {
  type CompactLexicon,
  classify,
  decodeLexicon,
  type FieldInput,
} from "@oriel/autofill-lexicon/reference";
import vectors from "@oriel/autofill-lexicon/vectors/en.json" with { type: "json" };
import { color } from "@oriel/design-tokens";
import { formatMessage } from "@oriel/i18n";
import { en } from "@oriel/i18n/en";
import { iconSymbols } from "@oriel/icons";

assert.equal(color.light.action.primary.bg, "#1E4258");
assert.equal(color.dark.action.primary.bg, "#A9D0E3");
assert.equal(formatMessage(en, "agent.fill.notice"), "Filled by agent via Oriel");
assert.ok("item.login" in iconSymbols);

const lexicon = decodeLexicon(compact as CompactLexicon);
for (const { id, input, expected } of vectors.vectors) {
  assert.equal(classify(input as FieldInput, lexicon).kind ?? null, expected.kind, id);
}
