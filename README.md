# oriel-design

Single source of design tokens, icons, shared copy and autofill vocabulary for every Oriel client.

This repository publishes data and generated constants only. Components belong to each client.

## Layout

| Path         | Content                                                                                |
| ------------ | -------------------------------------------------------------------------------------- |
| `DESIGN.md`  | The look that all clients share                                                        |
| `tokens/`    | W3C DTCG design tokens and the declared contrast pairs                                 |
| `brand/`     | The logo                                                                               |
| `fonts/`     | Albert Sans and JetBrains Mono for clients that ship their typefaces                   |
| `icons/`     | Icon registry, first-party SVGs and SF Symbols names. Lucide comes from npm            |
| `i18n/`      | Shared copy catalogs                                                                   |
| `lexicon/`   | 13-language autofill vocabulary, scoring, frame allowlist, quirks, schemas and vectors |
| `build/`     | Generators and gates                                                                   |
| `generated/` | Committed generator output. Never edit by hand                                         |
| `packages/`  | Publish manifests per ecosystem                                                        |
| `consumers/` | Sample consumers that CI builds against a published release                            |

## Development

Requires Node 24 and pnpm 12. Node runs the TypeScript in `build/` directly, so there is no compile step.

```bash
pnpm install --frozen-lockfile
pnpm lint
pnpm typecheck
pnpm validate            # schemas, vocabulary, frames and quirks; --release also requires every
                         # file and frame reviews from the last 365 days
pnpm build               # regenerate everything; pnpm drift fails when the result is not committed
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

| Output                     | Consumed as                                                                                                                                                               |
| -------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `generated/css/tokens.css` | `--oriel-*` properties. Follows the system until `data-oriel-theme` (`light`, `dark`, `high-contrast`) or `data-oriel-motion="reduced"` is set on the root or shadow host |
| `generated/ts/tokens.ts`   | Typed constants holding CSS values                                                                                                                                        |
| `packages/oriel-theme`     | Rust crate without dependencies                                                                                                                                           |
| `packages/android`         | Gradle library with Compose units                                                                                                                                         |
| `packages/apple`           | SwiftPM package for iOS 17 and macOS 14                                                                                                                                   |

Only `data-oriel-theme="high-contrast"` selects the high-contrast mode. It uses black surfaces, so clients
decide when the system's contrast preference should switch to it.

## Icons

`icons/registry.json` maps semantic names such as `item.login` to a Lucide glyph or to a file in
`icons/first-party/`. Every vault item type needs an icon. After a change, run `pnpm icons:build`;
`pnpm icons:check` enforces the SVG safety rules and the size limits.

| Output                               | Consumed as                                     |
| ------------------------------------ | ----------------------------------------------- |
| `generated/icons/sprite.svg`, `svg/` | Sprite for web clients and single files         |
| `packages/oriel-theme/src/icons.rs`  | `oriel_theme::icon("item.login")`               |
| `generated/android/res/drawable/`    | VectorDrawables in the Android library          |
| `packages/apple/.../Icons.xcassets`  | Template images, next to the SF Symbols mapping |

## Copy

`i18n/en.json` is the source. Text is plain, with `{name}` arguments or one plural that spans the whole
message. `i18n/meta.json` holds a description per key, the `security` tag, and in `machine` the languages
whose translation nobody has reviewed. `pnpm i18n:check --release` fails when a security key is missing
or unreviewed in any language. `pnpm i18n:build` writes the TypeScript, Rust, Android and Apple catalogs.

## Autofill lexicon

```bash
pnpm vectors --locale de,nl   # compare the vectors with the reference classifier
pnpm vectors:update           # fill in tokens and scores; the expected kind and veto stay yours
pnpm lexicon:build            # generated/lexicon and the Android resource
pnpm size                     # 12 KB gzipped for content scripts, 60 KB for the full package
```

`lexicon/reference/` defines the behavior. Classifiers in other languages must return the same tokens,
kind, score and veto for every vector.

- **Vocabulary:** all languages share one keyword table, because the language that a page declares is
  often wrong. A strong keyword therefore has one meaning across all 13 languages. Latin and Cyrillic
  keywords match whole words; Chinese, Japanese and Korean ones match anywhere.
- **Budget:** the content-script form is close to its limit. Before you add a phrase, check whether a
  shorter keyword already gives the same answer. Keep a phrase that contains a keyword of another kind:
  "confirm new password" contains "new password".
- **Frames:** an entry in `frames.json` lets a cross-origin frame receive vault data. Name the exact host,
  link a public page that names it too, and set `reviewed` to the day you read that page.
- **Quirks:** an entry in `quirks.json` needs a fixture in `oriel-extension` and an issue. Quirks cannot carry
  code or relax a security check.

## Releases

A tag such as `v1.2.3` on `main` runs CI, builds all packages with that version and attaches them to a
GitHub release together with `SHA256SUMS`. Manifests in this repository stay at `0.0.0`.

| File                                                              | Consumer                                               |
| ----------------------------------------------------------------- | ------------------------------------------------------ |
| `oriel-{design-tokens,icons,i18n,autofill-lexicon}-<version>.tgz` | npm packages `@oriel/*`                                |
| `oriel-theme-<version>.crate`                                     | Rust                                                   |
| `oriel-design-android-<version>.tar.gz`                           | Maven repository with `com.oriel:oriel-design-android` |
| `OrielDesign-<version>.tar.gz`                                    | Swift package                                          |

Nothing is uploaded to a public registry, and the npm manifests are `private` to prevent it by accident.

Removing or renaming a token, an icon, a copy key or a copy argument needs a new major version, also
before 1.0. `pnpm release:check v1.2.3` compares the tree with the previous tag, and
`pnpm release:dry-run` builds the packages without releasing them. The Android package is skipped when
`ANDROID_HOME` is not set.

After a release, run the Consumers workflow with its tag. It checks the published files against
`SHA256SUMS` and builds one sample per language from them.

## License

[MIT](LICENSE). Parts by others keep their own licenses.
