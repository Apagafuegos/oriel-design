# pk-design

Single source of design tokens, icons, shared copy and autofill vocabulary for every Password Keeper (`pk`) client.

This repository publishes data and generated constants only. Components belong to each client.

## Layout

| Path         | Content                                                                                |
| ------------ | -------------------------------------------------------------------------------------- |
| `tokens/`    | W3C DTCG design tokens and the declared contrast pairs                                 |
| `icons/`     | Icon registry, Lucide masters and first-party SVGs                                     |
| `i18n/`      | Shared copy catalogs                                                                   |
| `lexicon/`   | 13-language autofill vocabulary, scoring, frame allowlist, quirks, schemas and vectors |
| `build/`     | Generators and gates                                                                   |
| `generated/` | Committed generator output. Never edit by hand                                         |
| `packages/`  | Publish manifests per ecosystem                                                        |

## Development

Requires Node 24 and pnpm 12. Node runs the TypeScript in `build/` directly, so there is no compile step.

```bash
pnpm install --frozen-lockfile
pnpm lint
pnpm typecheck
pnpm validate            # schemas and lexicon data; --release also requires the full data set
pnpm test
```

## Tokens

```bash
pnpm tokens:lint        # aliases, mode parity, scales, targets, reduced motion, secret styles
pnpm tokens:contrast    # WCAG 2.2 ratio of every pair in tokens/contrast-pairs.json
pnpm tokens:build       # regenerate generated/ and the package copies
pnpm tokens:parity      # compare the five normalized dumps with the sources
pnpm drift              # fail when committed output differs from a clean regeneration
```

Literal colors live only in `tokens/primitive/color.json`. The semantic files alias them and define the
same names in every mode. To add a semantic color, add it to all three modes, declare its pairs (or the
reason it has none) in `tokens/contrast-pairs.json`, then run `pnpm tokens:build` and commit the result.

Clients get semantic colors and text styles. The raw `color` and `font` scales are not generated.

| Output                     | Consumed as                                                                                                                                                      |
| -------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `generated/css/tokens.css` | `--pk-*` properties. Follows the system until `data-pk-theme` (`light`, `dark`, `high-contrast`) or `data-pk-motion="reduced"` is set on the root or shadow host |
| `generated/ts/tokens.ts`   | Typed constants holding CSS values                                                                                                                               |
| `packages/pk-theme`        | Rust crate without dependencies                                                                                                                                  |
| `packages/android`         | Gradle library with Compose units                                                                                                                                |
| `packages/apple`           | SwiftPM package for iOS 17 and macOS 14                                                                                                                          |

Only `data-pk-theme="high-contrast"` selects the high-contrast mode. It uses black surfaces, so clients
decide when the system's contrast preference should switch to it.
