# Final portfolio QA and asset cleanup — 8 December 2026

This report records the current website after removing unused imagery and completing the Huggies and Winetourism PNG checks. Earlier refactor and conversion reports remain historical records.

## Results

| Measure | Before | After | Change |
| --- | ---: | ---: | ---: |
| Website image files | 205 | 149 | 56 removed |
| Website image bytes | 91,184,964 | 69,146,337 | 22,038,627 saved (24.17%) |
| Homepage local image requests, fresh Chromium load | 19 | 7 | 12 avoided |
| Homepage local image bytes requested | 23,337,625 | 792,296 | 22,545,329 avoided (96.61%) |

The six hidden homepage modals had no active trigger. Chromium requested all six modal images on load, including the 12,053,144-byte Campaign Banners PNG and 4,312,633-byte Christmas Shop PNG. Removing the obsolete markup and styles reduced image requests to 13 and local image bytes requested to 1,580,880. Lazy loading earlier homepage cards reduced the fresh-load figures further to seven requests and 792,296 bytes, without changing thumbnails or links. The comparison uses on-disk sizes for local `file:` image requests; it is not a transfer-compression or timing benchmark.
No custom JavaScript depended on these modals; the vendor Bootstrap library was left unchanged.

## Enhanced Huggies gallery

The enhanced export archived at `original-assets/_enhanced/2026-12-07/img/portfolio/ocado-email-huggies-preview.png` is the correct complete artwork: the banner, introduction and all four replacement-product rows are present. The other candidate, `huggies-preview.png`, had already been removed from the working tree when this pass began; its Git version has the same SHA-256 hash as that archived enhanced export. The older 1260 × 2510 PNG remains in the main archive.

The live page now uses `ocado-email-huggies-preview.png`. The gallery columns follow the natural aspect ratios of that image and Pampers; the images retain their proportions on desktop and stack on mobile. Oxipng 10.2.1 at level 6 with `--nx` reduced the archived 1505 × 2266 export from 3,646,182 to 3,431,837 bytes (5.88%). The previous WebP was 397,740 bytes. Decoded pixels, PNG header, non-image-data chunks and the archived hash matched. No colour profile was added or changed.

## Latest Winetourism desktop exports

| Image | Archived current source | Website PNG | Reduction | Dimensions | Pixel and metadata check |
| --- | ---: | ---: | ---: | --- | --- |
| Landing page desktop | 2,286,904 B | 1,098,332 B | 51.97% | 3799 × 1860 | Identical |
| Tours page desktop | 4,066,500 B | 3,581,065 B | 11.94% | 3802 × 4827 | Identical |

The two current sources are in the versioned `original-assets/_enhanced/2026-12-08/` archive; older versions remain untouched. Oxipng level 6 preserved each source's bit depth, dimensions, transparency state, decoded pixels and non-image-data chunks. The Winetourism page now declares the current desktop dimensions in its responsive `<source>` tags. [The PNG optimisation report](winetourism-png-optimisation.md) contains all five current Winetourism image sizes and the earlier WebP comparisons.

## Image loading and colour metadata

Every remaining website image has an active HTML, CSS, JavaScript, project-data or SVG reference. All 104 raster `<img>` and `<source>` tags checked declare intrinsic dimensions matching their current files. Large below-the-fold Ocado showcase images and earlier homepage cards use lazy loading; the first featured cards remain eager. Firefox decoded the Huggies and Winetourism images at desktop, tablet and mobile widths with no broken sources, distortion or horizontal overflow.

At DPR 2, the Huggies gallery image renders at 864 CSS pixels on a 1440px viewport, requesting about 1,729 physical pixels from its 1,505-pixel source. This modest high-DPI upscale is a limit of the supplied export; the image is displayed at its intended balanced gallery size without additional resampling or sharpening. The Winetourism desktop files cover the 1440px DPR 2 case; at 1920px DPR 2 they are about 1% below a full 2× sample. Mobile responsive variants fit within their source widths.

No website PNG has an embedded `iCCP` chunk. Four Winetourism PNGs have an `sRGB` declaration. The following 12 PNGs have neither an `iCCP` nor an `sRGB` chunk; their existing metadata was preserved and no colour space was assigned:

- `img/agsquare.png`, `img/ns-logo.png`
- `img/portfolio/declare-cloud-logo-system.png`
- `img/portfolio/brindisa-preview.png`, `christmas-preview.png`, `daylesford-preview.png`, `ocado-banners-preview.png`, `ocado-email-huggies-preview.png`, `ocado-email-pampers-preview.png`, `peroni-preview.png`, `wholegood-preview.png`
- `img/portfolio/winetourism-site/tours-page-desktop.png`

## Structure, navigation and repository

- The Declare Cloud and Gen-Infinity brand showcases use the shared pattern with no measured differences at 1440, 768 and 390px; the current Gen-Infinity heading and project-specific specimens remain unchanged.
- The Portfolio submenu was checked with mouse, touch and keyboard Enter/Escape interactions, plus expanded and collapsed states at desktop, tablet, mobile, a short 390 × 400 mobile viewport and a short 768 × 500 tablet viewport.
- `node_modules/` is ignored and its 3,581 previously tracked dependency files were removed from Git's index without deleting the local installation. `package.json` and `package-lock.json` remain. The three unused project LESS source files were removed; vendor LESS files remain.
- `npm ci` and `npm run build` succeeded. npm reported nine existing dependency advisories (three moderate and six high); dependencies were not upgraded as part of this visual and asset cleanup.

## Validation

- `npm run build`, `npm run validate:projects` and `python scripts/validate-site.py`: passed; 10 discovered case-study pages, 14 navigation pages and zero invalid local references.
- `npm run qa:firefox`: passed; 160 page/viewport combinations, six interaction checks, navigation checks and three brand-showcase comparisons, with zero failures.
- `npm run qa:pages` in Chromium: passed; 160 page/viewport combinations, zero failures. The checker now explicitly decodes lazy Brandshops gallery images before measuring them and bounds its screenshots to avoid exhausting the renderer on tall artwork.
- A complete reference audit after cleanup found 149 active images and zero unreferenced images.

The image audit covered all HTML pages, the project template, source and generated CSS, JavaScript, central project data, SVG references and scripts. Removed files had no active reference or dynamic basename dependency. Each deletion was matched to an external archive entry by SHA-256 first. No uncertain asset was removed.

## Changed and removed site files

The full non-image file list below includes the pre-existing Ascenta resize-control edits, which were retained. Image modifications are detailed in the optimisation tables; image removals are listed in the next section. The 3,581 tracked dependency deletions from Git's index are summarised above.

- Modified: `.gitignore`
- Modified: `AGENTS.md`
- Modified: `README.md`
- Modified: `ascenta-brand-adherence.html`
- Modified: `ascenta-p2p-texting.html`
- Modified: `ascenta.html`
- Modified: `css/home.css`
- Modified: `css/home.min.css`
- Modified: `css/projects.css`
- Modified: `css/projects.min.css`
- Modified: `data/projects.json`
- Modified: `declare-cloud-responsive.html`
- Modified: `declare-cloud.html`
- Modified: `docs/ocado-campaign-banners-png-optimisation.md`
- Modified: `docs/ocado-showcase-png-optimisation.md`
- Modified: `docs/project-showcase-spacing-report.md`
- Modified: `docs/project-structure-report.md`
- Modified: `docs/refactor-report.md`
- Modified: `docs/winetourism-png-optimisation.md`
- Modified: `gen-infinity.html`
- Modified: `index.html`
- Removed: `less/agency.less`
- Removed: `less/mixins.less`
- Removed: `less/variables.less`
- Modified: `lovefetti.html`
- Modified: `ocado-brandshops.html`
- Modified: `ocado-campaign-banners.html`
- Modified: `ocado-christmas-shop.html`
- Modified: `ocado-email-design.html`
- Modified: `package.json`
- Modified: `project-template.html`
- Modified: `scripts/convert-portfolio-images.ps1`
- Modified: `scripts/generate-project-links.cjs`
- Modified: `scripts/qa-pages.cjs`
- Modified: `scripts/qa-project-nav-firefox.cjs`
- Modified: `winetourism.html`
- Added: `docs/final-qa-report.md`

## Removed website images

All 56 files below were hash-verified in the adjacent archive before removal. Their combined size was 20,364,620 bytes. The remaining 1,674,007 bytes of website storage reduction came from the two Winetourism desktop optimisations. Empty nested directories were removed.
`img/portfolio/huggies-preview.png` was already absent at the start of this pass; its identical archived enhanced export is documented above and it is not counted among these 56 removals.

- `img/about/noeleen-profile.jpg` — 218,520 B
- `img/icon.png` — 572 B
- `img/ns-logo.svg` — 13,598 B
- `img/nv-logo.png` — 1,404 B
- `img/nv-logo.svg` — 3,802 B
- `img/portfolio/ascenta-site/org-logo-american-ccbf.webp` — 4,814 B
- `img/portfolio/ascenta-site/org-logo-asdf.webp` — 4,796 B
- `img/portfolio/ascenta-site/org-logo-child-fund.webp` — 2,574 B
- `img/portfolio/ascenta-site/org-logo-cmt.webp` — 5,518 B
- `img/portfolio/ascenta-site/org-logo-dav.webp` — 4,072 B
- `img/portfolio/ascenta-site/org-logo-food-ww.webp` — 5,914 B
- `img/portfolio/ascenta-site/org-logo-ftc.webp` — 4,728 B
- `img/portfolio/ascenta-site/org-logo-habitat.webp` — 3,910 B
- `img/portfolio/ascenta-site/org-logo-no-kid-hungry.webp` — 4,078 B
- `img/portfolio/ascenta-site/org-logo-the-nature.webp` — 5,788 B
- `img/portfolio/ascenta-site/org-logo-un-wfp.webp` — 5,674 B
- `img/portfolio/ascenta-site/org-logo-uso.webp` — 4,684 B
- `img/portfolio/banners.webp` — 46,160 B
- `img/portfolio/brand-shops-preview-new.webp` — 1,931,568 B
- `img/portfolio/brindisa.webp` — 33,518 B
- `img/portfolio/christmas.webp` — 25,754 B
- `img/portfolio/daylesford.webp` — 33,238 B
- `img/portfolio/declare-cloud-desktop-preview.webp` — 832,314 B
- `img/portfolio/declare-cloud-devices-preview.webp` — 154,436 B
- `img/portfolio/declare-cloud-guidelines-preview.webp` — 100,998 B
- `img/portfolio/declare-cloud-icons-preview.webp` — 45,162 B
- `img/portfolio/declare-cloud-logo-system.webp` — 105,396 B
- `img/portfolio/declare-cloud-mobile-preview.webp` — 320,764 B
- `img/portfolio/declare-cloud-preview-new.webp` — 1,038,380 B
- `img/portfolio/declare-cloud-screensizes-preview.webp` — 695,584 B
- `img/portfolio/declare-cloud-tablet&mobile-preview.webp` — 323,004 B
- `img/portfolio/declare-cloud-tablet-preview.webp` — 427,396 B
- `img/portfolio/declare-cloud.webp` — 34,980 B
- `img/portfolio/design&develop.webp` — 43,698 B
- `img/portfolio/design-develop-preview-new.webp` — 1,020,370 B
- `img/portfolio/gen-infinity-desktop.webp` — 644,822 B
- `img/portfolio/gen-infinity-mobile.webp` — 241,748 B
- `img/portfolio/gen-infinity-tablet.webp` — 429,036 B
- `img/portfolio/huggies-preview.webp` — 310,018 B
- `img/portfolio/huggies.webp` — 45,464 B
- `img/portfolio/lovefetti-preview.webp` — 1,400,650 B
- `img/portfolio/lovefetti2.webp` — 22,044 B
- `img/portfolio/ocado-email-huggies-preview.webp` — 397,740 B
- `img/portfolio/ocado-email-preview.webp` — 637,044 B
- `img/portfolio/pampers-preview.webp` — 281,216 B
- `img/portfolio/pampers.webp` — 21,470 B
- `img/portfolio/peroni.webp` — 20,368 B
- `img/portfolio/which-desktop.webp` — 489,718 B
- `img/portfolio/which-mobile.webp` — 367,002 B
- `img/portfolio/which-preview.webp` — 741,102 B
- `img/portfolio/which-tablet.webp` — 368,176 B
- `img/portfolio/which-thumbnail-preview.webp` — 91,556 B
- `img/portfolio/which.webp` — 42,502 B
- `img/portfolio/wholegood.webp` — 33,974 B
- `img/portfolio/winetourism-site/Winetourism/Landing Page/1920px.png` — 5,817,298 B
- `img/portfolio-screenshot.jpg` — 454,506 B

## New archive copies

The following 34 hash-verified copies were added to the adjacent private archive during this pass. Existing archived versions were preserved. These include current website copies and the two separately versioned Winetourism source exports.

- `_conflicts/img/portfolio/ocado-email-huggies-preview-4856c1a27067.png` — 3,431,837 B
- `_conflicts/img/portfolio/ocado-email-pampers-preview-1a2203383b16.png` — 3,659,054 B
- `_conflicts/img/portfolio/winetourism-site/landing-page-desktop-d09f0102b103.png` — 2,286,904 B
- `_conflicts/img/portfolio/winetourism-site/landing-page-tablet-f0a29d777820.png` — 556,888 B
- `_conflicts/img/portfolio/winetourism-site/tours-page-desktop-377bb98555ce.png` — 4,066,500 B
- `_conflicts/img/portfolio/winetourism-site/tours-page-tablet-8df815e49269.png` — 1,599,116 B
- `_conflicts/img/portfolio/winetourism-thumbnail-preview-9713aef7a9d9.png` — 470,100 B
- `_enhanced/2026-12-08/img/portfolio/winetourism-site/landing-page-desktop.png` — 2,286,904 B
- `_enhanced/2026-12-08/img/portfolio/winetourism-site/tours-page-desktop.png` — 4,066,500 B
- `img/header-bg.webp` — 72,328 B
- `img/portfolio/ascenta-site/brand-adherence-banner.webp` — 77,026 B
- `img/portfolio/ascenta-site/p2p-banner-01.webp` — 33,708 B
- `img/portfolio/ascenta-site/p2p-texting.2.webp` — 50,158 B
- `img/portfolio/brindisa-preview.png` — 6,307,797 B
- `img/portfolio/christmas-preview.png` — 4,312,633 B
- `img/portfolio/daylesford-preview.png` — 6,246,703 B
- `img/portfolio/gen-infinity-site/design-tools-image-tablet.webp` — 25,142 B
- `img/portfolio/gen-infinity-site/design-tools-image.webp` — 24,434 B
- `img/portfolio/gen-infinity-site/desktop-avater.webp` — 10,636 B
- `img/portfolio/gen-infinity-site/desktop-avater1.webp` — 8,614 B
- `img/portfolio/gen-infinity-site/desktop-avater2.webp` — 8,938 B
- `img/portfolio/gen-infinity-site/desktop-ellipse2562.webp` — 6,708 B
- `img/portfolio/gen-infinity-site/desktop-ellipse2563.webp` — 6,224 B
- `img/portfolio/gen-infinity-site/desktop-ellipse2564.webp` — 6,136 B
- `img/portfolio/gen-infinity-site/desktop-ellipse2565.webp` — 6,060 B
- `img/portfolio/gen-infinity-site/desktop-hero.webp` — 256,522 B
- `img/portfolio/gen-infinity-site/development-image-tablet.webp` — 32,880 B
- `img/portfolio/gen-infinity-site/development-image.webp` — 36,512 B
- `img/portfolio/gen-infinity-site/workflow-image-tablet.webp` — 30,228 B
- `img/portfolio/gen-infinity-site/workflow-image.webp` — 31,452 B
- `img/portfolio/ocado-banners-preview.png` — 12,053,144 B
- `img/portfolio/peroni-preview.png` — 4,940,902 B
- `img/portfolio/wholegood-preview.png` — 6,516,586 B
- `img/portfolio/winetourism-site/Winetourism/Landing Page/1920px.png` — 5,817,298 B

## Remaining limits

The supplied enhanced Huggies PNG and latest tours-page desktop PNG lack embedded colour-profile declarations. A colour-managed source export would be needed to establish an intended profile; none was inferred or assigned. The small DPR 2 sampling shortfall described above remains because the supplied source resolutions were preserved.
