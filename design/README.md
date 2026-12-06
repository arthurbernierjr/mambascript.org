# Design assets and evidence

The author selected **A, the folded M**, on December 5, 2026. `brand/a.svg` is its editable source;
B and C are retained as reviewed alternatives. `brand/options.html` is the proposal board; open it locally to review all three marks with the
site’s bundled fonts.

`node ../mambascript/bin/mamba scripts/brand.mamba` regenerates the active SVG, 16px and 32px
favicon PNGs, 180px touch icon, and 1200×630 social card under `build/assets/brand/`. It uses the
self-hosted Clash font and installed Playwright Chromium. `npm run build` copies these to `public/`.

The example images are real local captures: Cafe comes from
`../mamba-goat-cafe/tdd/screenshots/1440-new-order.jpg` (KingChrissy-inspired restyle); King Chrissy, Eleven28 and Devonie were
captured from their rebuilt static sites at 1440×900, after passing the entrance controls (muted).
They are stored as JPEGs in `build/assets/examples/`. The Cookout card is explicitly a response
shape, not a screenshot of an invented interface.

Visual review output is in the ignored `screenshots/` directory: `before/` contains the previous
site, `references/` contains the four reference sites at 1440, 834 and 390 pixels, and the root
contains the current site's frames. Run `npm run screenshots` to refresh all implemented templates.
The course session template can be captured once a real session exists. No Mack Man image was
present in the supplied Story content or local assets; the authored Story text is unchanged.
