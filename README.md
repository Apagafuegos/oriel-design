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
