# Browser acceptance

Actual Mac Chrome headless screenshot and runtime receipt, captured on commit c4447cf7e6abeabe973ce85aa35746e7a6a3e76f. At 1440×1000 and 390×844: 90 challenges, 4 pilot entries, 20 models; English language switch, open-weight filter (5 rows), reset to 20, no horizontal overflow or page exceptions. Desktop image downscaled from full-page capture, mobile viewport unmodified.

- [Desktop screenshot](dashboard-desktop.jpg)
- [Mobile screenshot](dashboard-mobile.png)
- [Actual receipt](dashboard-browser-receipt.json)

Reproduction with installed Playwright/Chrome: `node tests/browser-smoke.cjs "$(pwd)/site" /path/to/empty-output-folder` (optional DAB_PLAYWRIGHT_MODULE and DAB_CHROME_PATH). This is a local browser proof, not GitHub Pages deployment evidence.
