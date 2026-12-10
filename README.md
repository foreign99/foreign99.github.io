# foreign99.github.io

Arjun Singh's portfolio, served by GitHub Pages at https://foreign99.github.io/.

It is plain HTML and CSS with no build step. One small script, `assets/site.js`, adds extras: the theme switch, closing the phone menu after a tap, the moving list in the hero and its pause button, the hover preview under Software, reveals on scroll, the footer clock and the copy button. It also builds the live GTO Libre chart from `assets/gto-chart-data.js` and deals the two cards in About, whose sentence about the button reads the same data. On a click in "Recent work" it morphs the name into its entry heading as the page jumps there; browsers without view transitions, and visitors who ask for reduced motion, just jump. The page is complete and usable with JavaScript turned off. GitHub Pages serves the `main` branch as it is.

## Files

- `index.html`: the page.
- `styles.css`: all styles, in three themes: light, dark and blueprint. The dark colours appear twice, once for the system setting and once for the theme switch. Keep the two blocks the same. Blueprint (cobalt-blue paper, pale lines) is reached only through the theme switch, which cycles light, dark, blueprint. If you add a colour token, define it in all three.
- `assets/site.js`: the optional extras listed above.
- `404.html`: shown for addresses that do not exist.
- `assets/img/`: project screenshots in two sizes, plus a tighter crop for phones. PDF Libre has two sets: its home page (`pdf-libre-home-*`) and the editor.
- `assets/fonts/`: Bricolage Grotesque, JetBrains Mono and Caveat (latin subsets, Caveat only at weight 600 for the margin notes), under the SIL Open Font License. The licence texts sit beside them.
- `assets/og.png`: the preview image used when the link is shared.
- `assets/logos/`: the logos shown beside each Experience row. Each one was taken from the organisation's own website in December 2026 and resized. They belong to their owners. They show where the work or study took place.
- Brand glyphs: the small one-colour marks beside LinkedIn, GitHub and the tools under Stack are symbols named `l-*` in the sprite at the top of `index.html`, taken from Simple Icons (CC0). The marks belong to their owners. SQL uses a plain database drawing, and Microsoft Fabric has no mark in that set, so it is text only. To add one, copy a symbol and put `<svg class="logo"><use href="#l-NAME" /></svg>` before the name.

## Preview locally

The fonts do not load when `index.html` is opened straight from disk, so use a local server:

```bash
npx http-server . -p 4392
```

Then open http://localhost:4392.

## Keeping it current

Dates are written by hand. Nothing on the page is positioned by date.

- Each visible change: add a row at the top of "What changed" (under the hero) with its date, and keep only the newest three.
- Each visible change: bump the Rev letter and the static "Last revised" date in the footer title block. With JavaScript on, the date is replaced by the latest GitHub commit date when GitHub answers.
- Each month: "Updated" in the footer.
- Each January: the year in "© 2026".
- When a role changes: the first Experience row ("to now"), the hero status line, the first "Recent work" row, the JSON-LD block in `<head>`, and the "2026 / At Naturipe Farms since January" pair in About.
- New analytics or team project: add a card at the top of the dark band, renumber the cards, and update "Showing 4" and the word "Four" in the gloss.
- The list under the name: edit the `<li>` items in `.ticker-set`. Without JavaScript, or when the visitor asks for reduced motion, it is a wrapped list. Otherwise `assets/site.js` copies it twice and scrolls it, with a pause button beside it.
- New item under Lately: copy an `.into-card`, number it, and give it a one-word label. The mark is either an icon from the sprite at the top of `index.html` or a logo inside `.into-mark--logo`. Remove a card when the interest fades.
- Photo under Lately: save a 4:3 WebP (about 1200 by 900) in `assets/img/` and add `<img class="into-photo" src="assets/img/NAME.webp" width="1200" height="900" alt="..." loading="lazy" decoding="async" />` as the last child of the card. Write alt text that says what the photo shows.
- New section: every section header carries a sheet number such as "06 / 07". Renumber them all, and add the section to the phone menu and the footer index.
- New software project: add a `.proj` row, number it, and update "Showing 2", the "1 live / 1 in development" label and the gloss.
- When GTO Libre is released: switch its badge, frame and stamp to the live style (solid, not dashed), link its name to the live site, and update the hero row, the gloss and the label strip. Rename links if the repository is renamed.
- When the opening charts change: regenerate `assets/gto-chart-data.js` from the app's `cash-6max-100bb.json`. It feeds the live chart in the GTO Libre specimen. Without it, only the screenshot shows.
- When either app's look changes: retake its screenshots (800, 1600 and the phone crop of each).
- Forecast line (wide screens only): Experience and Analytics sit in `.run-done` (solid line), Software and everything after it in `.run-wip` (dashed line). When a section is finished, move it into the other wrapper.
- Whenever `styles.css` or `assets/site.js` changes, bump the `?v=` number on that file's link in `index.html` (and in `404.html` for the stylesheet) so visitors do not get new HTML with old styles.
- Numbers: the page shows only the numbers listed under "The numbers". Most Kellogg and Naturipe numbers stay off the page on purpose. The blueberry figure is stated as an average with no time period.

## Design

The visual language is inspired by https://langersword.in/. All code, artwork and copy here are original.

The page reads like a planning sheet: solid lines and borders mean finished work, dashed ones mean work in progress.

## Rollback

The site before the December 2026 redesign is tagged `v1-before-redesign`.
