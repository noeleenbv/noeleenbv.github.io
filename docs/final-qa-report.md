# Portfolio QA and asset cleanup — updated 27 December 2026

This report records the current website after restoring 12 Ascenta organisation logos and using the user's approved Photoshop WebP exports for 12 large showcase images. The earlier PNG checks and refactor reports remain historical records. [The WebP replacement report](showcase-webp-replacements.md) gives each old and new file size.

## Results

| Measure | Before | After | Change |
| --- | ---: | ---: | ---: |
| Referenced website image files | 205 | 161 | 44 removed |
| Referenced website image bytes | 91,184,964 | 30,216,402 | 60,968,562 saved (66.86%) |
| Homepage local image requests, fresh Chromium load | 19 | 7 | 12 avoided |
| Homepage local image bytes requested | 23,337,625 | 792,296 | 22,545,329 avoided (96.61%) |

The six hidden homepage modals had no active trigger. Chromium requested all six modal images on load, including the 12,053,144-byte Campaign Banners PNG and 4,312,633-byte Christmas Shop PNG. Removing the obsolete markup and styles reduced image requests to 13 and local image bytes requested to 1,580,880. Lazy loading earlier homepage cards reduced the fresh-load figures further to seven requests and 792,296 bytes, without changing thumbnails or links. The comparison uses on-disk sizes for local `file:` image requests; it is not a transfer-compression or timing benchmark.
No custom JavaScript depended on these modals; the vendor Bootstrap library was left unchanged.

## Enhanced Huggies gallery

The enhanced export archived at `original-assets/_enhanced/2026-12-07/img/portfolio/ocado-email-huggies-preview.png` is the correct complete artwork: the banner, introduction and all four replacement-product rows are present. The other candidate, `huggies-preview.png`, had already been removed from the working tree when this pass began; its Git version has the same SHA-256 hash as that archived enhanced export. The older 1260 × 2510 PNG remains in the main archive.

The 8 December page used `ocado-email-huggies-preview.png`. The current user-supplied WebP is 1806 × 2719. The gallery columns retain their natural proportions on desktop and stack on mobile. The former PNG was losslessly reduced from 3,646,182 to 3,431,837 bytes before the WebP replacement; its archived hash remains verified.

## Previous Winetourism desktop PNG exports

| Image | Archived current source | Website PNG | Reduction | Dimensions | Pixel and metadata check |
| --- | ---: | ---: | ---: | --- | --- |
| Landing page desktop | 2,286,904 B | 1,098,332 B | 51.97% | 3799 × 1860 | Identical |
| Tours page desktop | 4,066,500 B | 3,581,065 B | 11.94% | 3802 × 4827 | Identical |

The two PNG sources are in the versioned `original-assets/_enhanced/2026-12-08/` archive; older versions remain untouched. Oxipng level 6 preserved each source's bit depth, dimensions, transparency state, decoded pixels and non-image-data chunks. The Winetourism page retains these desktop dimensions in its responsive `<source>` tags while now using the approved WebPs. [The historical PNG report](winetourism-png-optimisation.md) records the earlier optimisation.

## Image loading and colour metadata

Every image in the 161-file referenced site set has an active HTML, CSS, JavaScript, project-data or SVG reference. All 104 raster `<img>` and `<source>` tags checked declare intrinsic dimensions matching their current files. Large below-the-fold Ocado showcase images and earlier homepage cards use lazy loading; the first featured cards remain eager. Firefox decoded the Huggies and Winetourism images at desktop, tablet and mobile widths with no broken sources, distortion or horizontal overflow.

At DPR 2, the Huggies gallery image renders at about 864 CSS pixels on a 1440px viewport and needs about 1,729 physical pixels. Its current 1,806-pixel-wide source meets that demand without CSS enlargement. The Winetourism desktop files cover the 1440px DPR 2 case; at 1920px DPR 2 they are about 1% below a full 2× sample. Mobile responsive variants fit within their source widths.

Four unreplaced website PNGs remain: `img/agsquare.png`, `img/ns-logo.png`, `img/portfolio/declare-cloud-logo-system.png` and `img/portfolio/winetourism-thumbnail-preview.png`. They retain their protected PNG format and existing metadata. No colour profile was assigned or changed as part of the WebP replacement.

## Structure, navigation and repository

- The Declare Cloud and Gen-Infinity brand showcases use the shared pattern with no measured differences at 1440, 768 and 390px; the current Gen-Infinity heading and project-specific specimens remain unchanged.
- The Portfolio submenu was checked with mouse, touch and keyboard Enter, Space, Escape and Tab interactions, including focus and `aria-expanded` states at desktop, tablet, mobile, a short 390 × 400 mobile viewport and a short 768 × 500 tablet viewport.
- `node_modules/` is ignored and its 3,581 previously tracked dependency files were removed from Git's index without deleting the local installation. `package.json` and `package-lock.json` remain. The three unused project LESS source files were removed; vendor LESS files remain.
- `npm ci` and `npm run build` succeeded. npm reported nine existing dependency advisories (three moderate and six high); dependencies were not upgraded as part of this visual and asset cleanup. The affected packages are part of the local CSS build toolchain, not scripts or stylesheets served by GitHub Pages. Five still appear with `npm audit --omit=dev` because `postcss-cli` is classified under `dependencies` even though this static site only runs it during builds.

## Validation

- `npm run build`, `npm run validate:projects` and `python scripts/validate-site.py`: passed; 10 discovered case-study pages, 14 navigation pages and zero invalid local references.
- `npm run qa:browser`: passed. Chromium and Firefox each completed 160 page/viewport checks and 144 image/viewport/DPR scaling checks with zero failures. Firefox also passed its interaction, navigation and three brand-showcase comparisons. Chromium passed its interaction checks, including the 768 × 500 keyboard, desktop mouse and mobile touch navigation checks. The Chromium page checker explicitly decodes lazy Brandshops gallery images before measuring them and bounds its screenshots to avoid exhausting the renderer on tall artwork.
- `npm run qa:firefox:nav`: passed at desktop, tablet and mobile widths, including Enter and Space open/close, Escape with focus returned to the toggle, Tab into and out of the submenu, mouse hover/click and touch open/close. Visibility and `aria-expanded` matched every checked state.
- `python scripts/audit-assets.py`: found 161 referenced images, including 18 Ascenta organisation logos resolved from JavaScript, and zero missing or unreferenced assets. The Ocado WebP candidate noted in the correction checks below became one of the user's approved replacements.

The 10 December navigation correction handles Enter and Space directly on the Portfolio toggle and closes the submenu when Tab moves focus outside it in Firefox. The browser checks exercise actual key, mouse and touch inputs. No images, gallery layouts, shared CSS, typography or spacing were changed for that correction.

The user then supplied three larger Gen-Infinity desktop preview illustrations. Each is 1420px wide, twice its previous width. Their HTML dimensions now match the files, and a rule scoped to those desktop images keeps their rendered height proportional. At the 1440px viewport, Chromium and Firefox paint each at about 671px wide, requiring 1343 source pixels at DPR 2; all three now meet that demand. Side-by-side Chromium captures show modestly clearer fine lines and screen details with no obvious colour shift or composition change. The tablet variants were unchanged at that stage. The desktop exports do not contain the ICC and EXIF chunks present in the previous files; no profile was assigned or altered in that review.

On 18 December, three Gen-Infinity tablet illustrations were exported from their original Figma nodes within the native raster-fill crop limits, then converted to lossless WebP. Design tools and development gained about 50% linear source resolution; workflow gained 11.5%. The workflow 1.25x candidate exceeded its native crop, so the installed export is 831 × 599 (about 1.115x). The new WebPs preserve the PNG exports' visible RGB and alpha pixels exactly. The page's declared dimensions match the installed files, and the existing `height: auto` rule preserves their responsive display sizes. Chromium and Firefox each passed 160 page/viewport layout checks and 144 image-scaling checks with zero failures. The PNG exports and new WebPs are hash-verified in `original-assets/_enhanced/2026-12-18-figma-native-tablet/`; earlier archived versions remain intact.

On 27 December, the three tablet WebPs were replaced with the restored files supplied in `Gen-Infinity-tablet.zip`: design tools 1397 × 1126, development 1369 × 1149 and workflow 1477 × 1065. The installed bytes match the ZIP, and the previous files are hash-verified in `original-assets/_enhanced/2026-12-27-pre-zip/`. HTML dimensions were updated without changing desktop images, CSS, alt text or lazy loading. Both browsers passed 36 targeted width/DPR combinations at 375–1920px, with the tablet variants selected through 1024px and desktop variants from 1280px. Paired 390, 768 and 820px screenshots show improved tablet detail, unchanged spacing and at most 0.31px section-height differences. `npm run validate:projects`, `python scripts/validate-site.py`, `python scripts/audit-assets.py` and `npm run qa:browser` passed; browser QA reported zero failures across 160 page checks and 144 image-scaling checks per browser. [The image scaling audit](image-scaling-audit.md) records remaining DPR 2 limits and the screenshot location.

Later on 27 December, the three desktop WebPs were replaced with the intentionally cropped artwork in `Gen-Infinity-matched.zip`: design tools 1000 × 986, development 1227 × 1149 and workflow 1178 × 1065. The installed bytes match the ZIP, and the superseded desktop files are hash-verified in `original-assets/_enhanced/2026-12-27-pre-matched-desktop/`. Tablet files, CSS, alt text and lazy loading were preserved. Both browsers passed 44 targeted width/DPR combinations from 375–3840px; the paired 1440 and 1920px screenshots show unchanged image width and positioning, intentional cropped edges, and no additional whitespace. The maximum section-height difference is 0.13px. `npm run validate:projects`, `python scripts/validate-site.py`, `python scripts/audit-assets.py` and `npm run qa:browser` passed; the browser suite reported zero failures across 160 page checks and 144 image-scaling checks per browser. The new source widths fall short of a full DPR 2 sample at their existing display widths, as recorded in the [image scaling audit](image-scaling-audit.md).

The Ocado Campaign Banners showcase then received the user's enhanced 2844 × 9308 WebP, increasing its file size from 2,620,246 to 3,526,640 bytes. The installed file matches the supplied bytes, and the previous WebP is hash-verified in `original-assets/_enhanced/2026-12-27-pre-ocado-banners-enhanced/`. Its HTML, layout and rendered dimensions remain unchanged. Mobile, tablet and desktop screenshots in Chromium and Firefox show the full continuous graphic with no new crop, distortion or overflow. `npm run validate:projects`, `python scripts/validate-site.py`, `python scripts/audit-assets.py` and `npm run qa:browser` passed; the browser suite reported zero failures across 160 page checks and 144 image-scaling checks per browser. [The image scaling audit](image-scaling-audit.md) links the before and after captures.

The later restored Campaign Banners WebP was 3,888,744 bytes at the same 2844 × 9308 dimensions and includes the enhanced chilli heat guide. The superseded 3,526,640-byte file and that restored preview, lossless preview and separate chilli guide are hash-verified in distinct versioned folders under the adjacent private `original-assets/_enhanced/` archive. Only the restored preview was published in `img/portfolio/` at that stage; its HTML and styling did not change. The asset audit, site and project validators, and full Chromium and Firefox browser QA passed. The [image scaling audit](image-scaling-audit.md) records the paired browser captures.

The full-restoration-v2 ZIP then supplied a 4,134,436-byte Campaign Banners WebP at the same dimensions. It incorporates the complete South African Shop advert, including both borders, promotional text and elephant silhouettes, alongside the Home and Garden, Organic, French Shop, chilli, gin and meat artwork. The previous 3,888,744-byte site file is hash-verified in `original-assets/_enhanced/2026-12-27-pre-ocado-banners-restored-v2/`. The three supplied originals retain their ZIP folder structure in the adjacent private `original-assets/img/portfolio/ocado-campaign-banners/full-restoration-v2/`; the ZIP itself remains outside the repository. The website serves only the supplied optimised preview. HTML, CSS and the homepage thumbnail remain unchanged. The asset audit, site and project validators passed; full Chromium and Firefox browser QA passed with zero failures across 160 page and 144 image scaling checks in each browser.

The original audit missed `logoSets` and `logoPath()` in `js/agency.js`: 12 logos were built at runtime and had no literal HTML image reference. They were restored unchanged from commit `c3560ac`. The corrected audit covers HTML, CSS, editable JavaScript, project data and SVG references; the validator checks generated paths and filename case. The remaining JavaScript was reviewed for image construction. The loaded `svgeezy` fallback can derive PNG paths from SVG `<img>` elements on browsers without SVG support, but the homepage currently has no such elements. No other active constructed image dependency was found.

### Correction checks — 9 December 2026

- All 12 restored WebP files (56,550 bytes) have Git blob hashes identical to their versions in commit `c3560ac`; no image was resized or recompressed.
- The earlier correction audit found 161 referenced paths and zero missing assets. At that time, a still-unapproved `ocado-banners-preview.webp` was untracked and unreferenced; the user subsequently replaced it with the approved Photoshop export and authorised its use. The current site audit finds 161 referenced images and zero unused or missing assets. `python scripts/validate-site.py` checks constructed paths and filename case.
- Chromium and Firefox interaction tests loaded and decoded all local Ascenta images and observed the organisation logos and accessible labels rotate through sets one, two and three, then wrap to set one. Both monitored local image network failures and reported zero failed requests. The Firefox test uses a page-script normal-motion override because this browser's BiDi build cannot emulate `prefers-reduced-motion`; the published code still honours the user's reduced-motion preference.
- Firefox page QA passed 14 Ascenta viewport widths with zero failures. `npm run build` and the project structure checks passed after restoring the assets.

### Dependency advisories — investigated 9 December 2026

`npm audit` reported nine affected transitive packages: six high (`browserslist`, `nanoid`, `picomatch`, `postcss`, `source-map-js`, `svgo`) and three moderate (`colord`, `postcss-selector-parser`, `yaml`). They are used by the local PostCSS/CSS minification pipeline. This GitHub Pages site publishes static HTML, CSS, JavaScript and images; it does not serve `node_modules/`, and no page imports these packages at runtime. Thus the reported issues concern local or CI build tooling, particularly if it processes untrusted CSS, SVG, source maps or configuration, rather than visitor-facing website code. `npm audit --omit=dev` still reports five because the build-only `postcss-cli` is currently listed under `dependencies`. No dependency versions or lockfile entries were changed, and no forced audit fix was run.

### Approved WebP replacements — 9 December 2026

Twelve user-approved Photoshop WebPs replaced their matching Ocado and Winetourism PNGs. The user subsequently supplied larger Campaign Banners, Christmas Shop and Huggies WebPs, followed by enhanced and restored Campaign Banners replacements through full restoration v2; their current HTML dimensions match those exports. Responsive sources, layouts and lazy loading remain intact. The PNG website copies were removed after each SHA-256 hash matched an external archive copy. The original WebP set also matched archived copies byte for byte; the later exports are newer user-supplied versions. Those WebPs save 43,451,423 bytes against the superseded PNGs. Following the later Gen-Infinity and Ocado image replacements, `img/` contains 161 referenced files totalling 30,216,402 bytes. [The replacement report](showcase-webp-replacements.md) lists the Ocado and Winetourism file sizes and reductions. The remaining four PNGs retain their original format.

The three larger Ocado exports were measured at 1440, 1920, 2560 and 3840 CSS px in Chromium and Firefox. None is enlarged by CSS or falls short of physical pixels through DPR 2 at its current display size. The 144-combination image checks passed in both browsers; see the [image scaling audit](image-scaling-audit.md).

`npm run build`, the project structure and local-link checks, and `python scripts/audit-assets.py` passed. Chromium page QA passed 160 page/viewport combinations with zero failures. Firefox page QA passed all 70 combinations for the five affected case studies with zero failures. Chromium and Firefox interaction tests passed, including the Brandshops mobile reveal and all three dynamically loaded Ascenta logo sets; both reported zero failed local image requests. The image optimisation scripts now protect unreplaced PNGs and use the dynamic-aware reference list.

## Files changed in the 8 December cleanup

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

## Images removed in the 8 December cleanup

The 44 files below were hash-verified in the adjacent archive before removal. Their combined size was 20,308,070 bytes. The remaining 1,674,007 bytes of website storage reduction came from the two Winetourism desktop optimisations. Empty nested directories were removed.
`img/portfolio/huggies-preview.png` was already absent at the start of this pass; its identical archived enhanced export is documented above and it is not counted among these 44 removals.

- `img/about/noeleen-profile.jpg` — 218,520 B
- `img/icon.png` — 572 B
- `img/ns-logo.svg` — 13,598 B
- `img/nv-logo.png` — 1,404 B
- `img/nv-logo.svg` — 3,802 B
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

The archived enhanced Huggies PNG and latest tours-page desktop PNG lack embedded colour-profile declarations. A colour-managed source export would be needed to establish an intended profile; none was inferred or assigned. The Winetourism source-resolution limits described above remain because the supplied source resolutions were preserved.
