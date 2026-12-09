# Portfolio refactor and image report

This is the historical report for the earlier CSS and image refactor. Current image counts, optimisation results, removals and browser checks are in [the final QA and asset report](final-qa-report.md). The subsequent written-content structure correction is documented in [project-structure-report.md](project-structure-report.md). The browser checks described below sampled only the first matching project heading and paragraph and captured the first viewport; they did not establish consistency across every written block.

## Website and CSS

- The site remains static HTML, CSS and JavaScript on GitHub Pages. Vendor libraries are unchanged.
- `css/global.css` holds shared tokens, navigation, footer and utilities. `css/home.css` holds homepage layouts. `css/projects.css` holds shared case study components. `css/previews.css` holds scoped client previews and their controls. Each has a generated `.min.css` counterpart. The old `agency.css` pair was removed after all 14 pages were switched.
- `npm run minify:css` builds all four generated stylesheets with PostCSS, Autoprefixer and CSSNano.
- The previous single minified stylesheet was 127,410 bytes. The new minified CSS loaded by the homepage is about 42 KB; a standard project page loads about 40 KB; interactive preview pages load about 111 KB. These are transfer-size comparisons, not measured page speed scores.
- Shared tokens cover the three portfolio font roles plus metadata, core colours, body and case study text sizes and line heights, paragraph and section spacing, heading spacing, content width, and control radius. `--site-text-scale` remains responsive.
- Ocado Brandshops now uses the shared hero and metadata fonts. Ocado Christmas Shop uses h2 for equivalent content headings. Declare Cloud uses shared intro, contribution, list and tools classes. The template now demonstrates metadata, optional role, single and paired imagery, captions, contribution, achievements, tools and next-project navigation.
- Shared case study row spacing and hero padding replace several page-specific overrides. The Ascenta metadata grid and natural mobile metadata order remain as reusable modifier classes. Project imagery and client preview compositions remain distinct.
- `AGENTS.md` now documents the CSS layers, shared template, asset archive and conversion workflow.

## Image optimisation

| Measure | Before | After |
| --- | ---: | ---: |
| Website image files | 254 | 203 |
| Website image bytes | 181,725,609 | 33,948,456 |

The website image directory is **147,777,153 bytes smaller** (81.3%). The adjacent archive at `D:\Noeleen\portfolio-website\original-assets` contains hash-verified copies of all 254 original website image files. Its `manifest.csv` records repository paths, archive destinations, hashes and matching website WebP paths where applicable. The archive is outside the website and is not published.

Twenty-two newly referenced raster images were converted to WebP at quality 90. Their combined size fell from 13,852,834 to 1,903,936 bytes. [Image conversions](image-conversions.csv) records each original and WebP size and percentage reduction. [Archive removals](archive-removals.csv) lists all 73 source-format files removed from the website after archive hash verification. All original SVG artwork remains in SVG format; no SVG was converted or optimised.

The original JPG or PNG remains in the website when WebP was larger or the small asset was better kept for compatibility: the portrait, patterned tile, navigation logo, and two Ascenta preview photos. Fifty other files without a literal HTML/CSS/JS reference were retained for manual review because a filename scan alone cannot prove they are unnecessary. Two Gen-Infinity SVG icons have identical hashes but both are referenced and were retained.

`scripts/archive-original-assets.py` copies and verifies originals without overwriting a conflicting archived version. `scripts/convert-portfolio-images.ps1` defaults to a dry run, can limit conversion to referenced raster images, uses quality 90 or optional lossless WebP, and keeps an existing WebP untouched. It reports sizes and skips conversions with less than 10% saving. `scripts/audit-assets.py` reports literal references and possible unused files. The conversion output still needs visual inspection before choosing to publish new screenshots.

## Validation

- `npm run minify:css` succeeded. `scripts/validate-site.py` found no invalid local HTML or CSS URLs or case mismatches.
- Chrome checked all 14 HTML pages at 1920, 1440, 1024, 768 and 390 pixels (70 page/viewport combinations). All local stylesheets loaded. No horizontal overflow or loaded broken images were found. Lazy images outside the viewport were not forced to load by this check.
- Computed case study typography at 390 pixels is consistent across the nine main project pages and template: 46.8px hero title, 24px h2, 16px copy and 22px metadata. The standalone client preview pages intentionally use different client heading styles.
- Desktop and mobile screenshots were captured for all pages in the temporary `portfolio-qa` folder. The homepage, Brandshops, Declare Cloud, Winetourism and template first view were visually inspected. Baseline browser screenshots were not captured before edits; further full-page, interactive and cross-browser comparison is still useful.
- The audit found no page-specific JavaScript changes were needed. Chrome interaction smoke tests passed for the Ascenta and Declare Cloud device presets, Gen-Infinity pricing selection, Ascenta gallery navigation and mobile Ocado Brandshops reveal control. These checks do not replace a full manual interaction review.
