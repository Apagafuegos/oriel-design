# Oriel design

An oriel is a bay window: you look out of it, and nobody sees in. Every Oriel client shares this look.

## Logo

Three window panes: a light middle one and two receding side panes.
`brand/icon.svg` is the app icon on its slate ground, the same in every mode. `brand/mark.svg` is the mark alone, for light grounds.
Never recolor it, outline it or put a letter in it.

## Color

One hue, slate blue, from the rail to the neutrals. Values live in `tokens/`, never in a client.

- **Rail** (`color.rail.*`): the dark strip that holds the navigation. It carries the brand, so nothing else has to.
- **Selection** (`color.surface.selected`): a tint over the whole row. The action of that row is a solid button in it.
- **Primary** (`color.action.primary.*`): dark slate in light mode, pale steel in dark mode. One per screen.
- **Red and amber** only mean danger and warning.

There is no second accent, no gradient, and no colored tile behind an item.

## Type

Albert Sans for the interface on the web and desktop, the system typeface on phones. JetBrains Mono for every secret, because it tells 0 from O and 1 from l and I. Clients ship the files in `fonts/`; a named but missing font falls back to whatever the system has.

Text is 15 px, labels 14 px, titles 18 px. A label is muted and a value is not, so they never look alike.

## Layout

- Navigation is a rail on the left, 52 px wide in the extension. The mark is on top, and locking and settings are at the bottom.
- Lists are rows without lines or cards. Item names are semibold, user names muted.
- Details are rows with the label on the left and the value on the right.
- Settings are groups on raised cards.
