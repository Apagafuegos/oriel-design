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

There is no second accent and no gradient. The only other colors are those of the websites themselves, on the mark of an item.

## Marks

Every item has a mark, so that people find it without reading. It is a square with corners of 26 % of its size, and the picture in it takes 56 %.

- **A website**: its logo on its own brand color. The logos come with the client and are matched by the exact domain, so that nobody learns which sites somebody uses and a look-alike site gets no logo.
- **A website without a logo**: its first letter in white on slate (`color.rail.active`).
- **Anything else**, such as a card or a note: the icon of its kind in white on the same slate. Never on a pale tint.

## Type

Albert Sans for the interface on the web and desktop, the system typeface on phones. JetBrains Mono for every secret, because it tells 0 from O and 1 from l and I. Clients ship the files in `fonts/`; a named but missing font falls back to whatever the system has.

Text is 15 px, labels 14 px, titles 18 px. A label is muted and a value is not, so they never look alike.

## Layout

- Navigation is a rail on the left, 52 px wide in the extension. The mark is on top, and locking and settings are at the bottom.
- On phones, a slate header takes the place of the rail, and the content is a sheet with round corners below it. Filters are a row of chips.
- Lists are rows without lines or cards: the mark, the name in semibold with small signs beside it, the user name muted, and the folder and the tags as small labels. The password can be copied from the row.
- An item starts with its mark, its name and its labels, then one primary button that copies what people came for. Its fields are in groups on raised cards.
- Where an item asks for the master password, that form comes first, and its secrets are there as dots with a lock.
- Settings are groups on raised cards.

## Motion

Things move from where they were to where they go. Nothing moves only to be seen.

- **Opening the vault**: the panes of the mark open like a window, and close again when it is locked.
- **Opening an item on a phone**: its row grows into the page and the mark moves along. On the way back the page keeps its size while its window closes over it, and follows the finger.
- **Small changes**: copying turns the icon into a check mark, a new one-time code comes in from below, and a wrong password shakes the field once.
- A whole screen takes 400 ms, the window 560 ms, anything else the durations in `tokens/`.
- All of it is gone when the system asks for less motion.
