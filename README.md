# foreign99.github.io

Arjun Singh's portfolio, served by GitHub Pages at https://foreign99.github.io/.

It is plain HTML and CSS with no build step and no JavaScript. GitHub Pages serves the `main` branch as it is.

## Files

- `index.html`: the page.
- `styles.css`: all styles, with light and dark colours that follow the visitor's system setting.
- `404.html`: shown for addresses that do not exist.
- `assets/img/`: project screenshots in two sizes, plus a tighter crop for phones.
- `assets/fonts/`: Archivo (variable), under the SIL Open Font License in `OFL.txt`.
- `assets/og.png`: the preview image used when the link is shared.
- `assets/logos/`: the logos shown beside each Experience row. Each one was taken from the organisation's own website in December 2026 and resized. They belong to their owners and are used only to show where the work or study took place.

## Preview locally

The font does not load when `index.html` is opened straight from disk, so use a local server:

```bash
npx http-server . -p 4392
```

Then open http://localhost:4392.

## Keeping it current

There is no JavaScript, so dates are written by hand in `index.html`. Each month, update:

- the two `plot-today` positions and the "Today" tick under the hero chart (`--x` is months since January 2024, divided by 48);
- the end of the first Experience bar (`--end` is months since January 2023, divided by 48);
- "Updated" in the footer.

A new finished project needs a point on the chart line, its count in the label, and a row or section under Actuals with the same count.
