# Changelog / Work Completed

## Media kit moves to /portfolio/ and text sizing

- The media kit now lives at `/portfolio/` (folder `portfolio/`); `/mediakit/` is a hand-written redirect page to it, like `/links/`, so old shared links keep working. The links-page card points at `/portfolio/`.
- Right-column grey text (stat labels, featured captions) now matches the grey line under Natasha's name (17px, 15px on phones). "Average engagement" steps down to 15px at 721–1020px and 14px at ≤420px so it stays on one line; featured captions stay 11px on phones, where 15px ran to four lines under each 88px tile. Captions are normal weight.
- Audience text is smaller (headings 19px, values 17px, labels 15px; 17/15/14 on phones) and the green uppercase labels are bigger (11px → 13px; tooltip headers 9px → 10.5px).

## Codes and affiliate links: Khalhon and Cloudy Golf

- Removed both Vistaget cards (Canada and US), their logo and the now-unused `region` field.
- Added Khalhon (khalhon.com, code NATASHAGOLFING20) and Cloudy Golf (cloudy-golf.com, code NATASHA15) after Hazard Hunters. Neither brand has a square mark, so their icons are the wordmarks from their own sites fitted to a white square (`assets/brands/khalhon-icon.png`, `cloudy-icon.png`; Cloudy's white logo recoloured to `#191817`).

## Golf flag favicon

- The favicon is now a white flagstick in a hole on the site green (`#2f7a4a`) instead of Natasha's face. `favicon.svg` is the source; `favicon.ico` (16/32/48) and `apple-touch-icon.png` (180×180, square for iOS to round) are rendered from it with `rsvg-convert` and ImageMagick. Icon links carry `?v=2` so browsers drop the cached face icon.

## Favicon and media kit CSS cleanup

- Added `favicon.ico` (16/32/48, circle crop of Natasha's face from `assets/natasha-avatar.jpg`) and a 180×180 `apple-touch-icon.png` at the root, linked from the links page, the media kit and the `/links/` redirect. `/favicon.ico` no longer 404s.
- Removed unused old-theme media kit CSS: `.platform-card` (with its pink/blue `::after`), `.total-card`, `.spark`, `.platform-grid`, `.feature-card`, `.cta-card`, and the `--clay`/`--sky` variables.

## Links page becomes the homepage

- The links page now lives at `/`, the media kit at `/mediakit/`; `/links` redirects to `/`.
- Instagram, TikTok, YouTube (@natashagolfing) and Email are a row of text-free icons under the intro.
- First card is the media kit, followed by a "Codes and affiliate links" section (ShopMy, Awesome Golf, Vistaget Canada, Vistaget US, Rapsodo, PUR3 Gloves, Hazard Hunters) driven by `affiliateLinks` in `data/site.json`, with brand logos and copy-to-clipboard codes. ShopMy and Rapsodo are plain links with no code to copy; ShopMy's logo is its official app icon (`assets/brands/shopmy-icon.png`). PUR3 Gloves (code NATASHA) uses the PUR3 Golf wordmark fitted to a square (`assets/brands/pur3-icon.png`).
- The page background now covers the full scrolled height (it used to repeat with a hard band below the first screen), and the card has room below it at the bottom.
- Theme colour changed to green and font to Helvetica; the Google Fonts load was dropped.

## Partner carousel update

- Added Golf Town, Awesome Golf, and Rapsodo logos to the partner carousel (`assets/brands/golf-town.png`, `awesome-golf.svg`, `rapsodo.svg`).
- Removed GrooveIt from the partner carousel.
- Awesome Golf SVG is the official logo recolored from white to `#191817` for the light background.

## Static one-source content update

- Added `data/site.json` as the single editable source of truth for media-kit profile copy, stats, audience values, and featured posts.
- Added `index.template.html` and `scripts/build-site.mjs` to generate static `index.html` from `data/site.json`.
- Updated GitHub Pages deploy to generate static HTML before upload.
- Removed the legacy automatic social stats files and split profile/stats/featured JSON files.
- Removed client-side profile/stats/post data fetching so the page renders committed content immediately without a placeholder flash.
- Updated Natasha’s bio copy.

## Current site features

- Static GitHub Pages media kit at `natashagolfing.com`.
- Linktree-style `/links` page.
- Warm cream/white/blush media-kit design.
- Sticky desktop profile card.
- Instagram and TikTok stats sections.
- Manual audience charts for gender and age.
- Partner logo carousel.
- Featured posts gallery with filter pills.
