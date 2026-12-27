# Portfolio image sharpness and responsive scaling audit

9 December 2026. The browser audit covered the homepage and all 12 portfolio pages at 390, 768, 1440, 1920, 2560 and 3840 CSS px. Chromium and Firefox each checked 144 page/viewport/device-pixel-ratio combinations, with DPR 1, 1.25, 1.5 and 2 on the six priority case studies. The [measurement inventory](image-scaling-inventory.csv) records 352 visible image/viewport rows for 64 raster page/source combinations. It includes intrinsic pixels, `<img>` and selected `<source>` dimensions, rendered and painted CSS sizes, container limits, physical pixel requirements at all four DPRs, fractional widths and aspect-ratio results. Both browsers reported zero image failures after the changes.

The measurement uses the image actually selected by `<picture>`, not just the fallback `<img>` attributes. Physical demand is the painted CSS size multiplied by DPR and rounded up. A source shortfall at DPR 1.5 or 2 is reported separately from a CSS image enlarged above its intrinsic size at DPR 1.

## Findings and comparison

| Showcase image | Intrinsic pixels | Maximum layout width | Before CSS width | After CSS width | DPR 2 source demand at the stated viewport | Result |
| --- | ---: | ---: | ---: | ---: | ---: | --- |
| Ocado Campaign Banners, 1440–3840 viewport | 2844 × 9308 | 1400 outer / 1370 image area | 1370 | 1370 | 2740 × 8968 | New Photoshop export meets DPR 2 without CSS enlargement. |
| Ocado Christmas Shop, 1440–3840 | 2844 × 6446 | 1400 / 1370 | 1370 | 1370 | 2740 × 6211 | New Photoshop export meets DPR 2 without CSS enlargement. |
| Ocado Brandshops, four images, 1440–3840 | 1825 px wide each | 1400 / two 670 px tracks | 670 each | 670 each | 1340 px wide each | No CSS enlargement or DPR 2 shortfall. |
| Ocado Email Design, Pampers, 1440–3840 | 1559 × 4267 | 1400 / paired grid | 475.64 | 475.64 | 952 × 2604 | Source meets DPR 2. |
| Ocado Email Design, Huggies, 1440–3840 | 1806 × 2719 | 1400 / paired grid | 864.36 | 864.36 | 1729 × 2603 | New Photoshop export meets DPR 2; paired heights remain aligned. |
| Winetourism landing desktop, 3840 viewport | 3799 × 1860 | Fluid section; image capped at source width | 3825 | 3799 | 7598 × 3720 | Removed 26 px of CSS enlargement. |
| Winetourism tours desktop, 3840 viewport | 3802 × 4827 | Fluid section; image capped at source width | 3825 | 3802 | 7604 × 9654 | Removed 23 px of CSS enlargement. |
| Lovefetti, ten desktop images, 1440–3840 | 1332–4096 px wide | 1400 outer / 1370 image area | Unchanged | Unchanged | Up to 2631 px wide | No CSS enlargement or DPR 2 shortfall; grid geometry remains intact. |

At a 768 px viewport, the Winetourism tablet sources are 1251 px wide and paint at about 722 px. They need about 1445 source pixels at DPR 2. At a 2560 px viewport, the Winetourism desktop screenshots paint at about 2545 px and need 5090 px at DPR 2. These are source-resolution limits at the intended display size, not CSS enlargement. The desktop screenshots meet DPR 2 at a 1440 px viewport.

At 1440 px and DPR 2, 15 of 59 visible raster images across the homepage and case studies fall short of physical pixel demand. This includes several images and organisation logos in the Ascenta preview, three Gen-Infinity preview illustrations and four homepage project thumbnails. At 3840 px, 22 of 59 fall short, including both Winetourism desktop screenshots and nine homepage thumbnails. The updated Campaign Banners, Christmas Shop and Huggies images no longer fall short at any audited desktop width or DPR up to 2. None is CSS enlarged at DPR 1. The full inventory identifies each source.

The four small Gen-Infinity preview avatars previously drew slightly rectangular sources into fixed square boxes with `object-fit: fill`. They now use `object-fit: cover`, preserving their 45/52 px circular layout without stretching the image. No other aspect-ratio distortion remained in the audited raster images.

Fluid galleries create fractional CSS dimensions such as 475.64 px for Pampers and 864.36 px for Huggies. Those fractions keep the two images aligned in height; rounding the tracks would disrupt the approved layout. The Campaign Banners width is effectively 1370 px, with a subpixel browser rounding difference below 0.03 px. Normal downsampling from a larger source to its displayed size still occurs in the browser.

## CSS backgrounds and image quality

The separate CSS background probe found intentional `background-size: cover` enlargement. The 1400 px header background covers about 1905 CSS px at a 1920 px viewport, and the three 1800 px Ascenta preview hero backgrounds cover about 1905 px. At 3840 px, those backgrounds cover about 3825 px; the 1920 px Declare Cloud preview hero also enlarges to that width. Changing `cover` would alter the full-bleed compositions, so these were left intact. Larger originals would be needed for greater sharpness on wide or high-DPI screens.

The three new Photoshop WebPs contain lossy VP8 image streams, and the website serves them without recompression. The browser still downsamples Campaign Banners from 2844 source pixels to about 1370 CSS px at DPR 1. At DPR 2, it requests about 2740 pixels, which the new source supplies. Any remaining softness compared with viewing the file at 100% in Photoshop may come from ordinary browser resampling or the approved export itself; CSS enlargement and insufficient source resolution through DPR 2 are ruled out for these three images. The earlier decoded comparison with the archived 1806 × 5910 PNG is not a pixel-for-pixel comparison for the larger export.

The updated Campaign Banners and Christmas Shop sources exceed the 2740 px needed at their current display widths for DPR 2. The updated Huggies source exceeds its 1729 px requirement. The audit did not reduce their display size, change image bytes or add filters or sharpening.

## Browser screenshots and checks

The before and after CSS screenshots are stored outside the website repository at `D:\Noeleen\portfolio-website\qa-artifacts\image-scaling\2026-12-09\{chromium,firefox}\{before,after}`; open `comparison.html` in that parent folder to review pairs. Those captures predate the three larger Photoshop exports. Seven of eight pairs are byte-identical in each browser; only the Winetourism 3840 px image changes, gaining a centred 11–13 px margin. Current screenshots of the three updated Ocado images are in `D:\Noeleen\portfolio-website\qa-artifacts\image-scaling\2026-12-09-updated-ocado`.

After the larger exports, `npm run build`, the 160-combination Chromium page QA, 14-width Firefox page checks for each updated Ocado page, and 144 image-scaling combinations in each browser passed. The earlier full Firefox suite passed page, interaction and brand-showcase checks but stopped at a separate homepage navigation check: Enter did not open the Portfolio submenu at a 768 × 500 viewport. It reproduced independently; no homepage navigation source or generated file changed in this task.

## Gen-Infinity desktop image update — 10 December 2026

The three Gen-Infinity feature illustrations listed above as DPR 2 source shortfalls were subsequently replaced by user-supplied 1420px-wide WebPs, exactly twice their previous dimensions. Their natural aspect ratios and visual compositions are unchanged. The page's declared dimensions now match the new files, and desktop-only `height: auto` styling kept the feature layout proportional. The tablet variants were unchanged at that stage.

At a 1440px viewport, Chromium and Firefox paint each desktop illustration at about 671px wide. Their DPR 2 demand is 1343 source pixels, so the new files meet it without CSS enlargement. Side-by-side browser captures show a modest improvement in fine lines and on-screen details and no obvious colour shift. The new exports omit the previous ICC and EXIF chunks; this review did not add or alter a colour profile. `npm run qa:browser` passed 160 page/viewport and 144 image/viewport/DPR combinations per browser with zero failures after the update. The earlier counts of 15 and 22 source shortfalls are the 9 December measurements and are not current totals.

## Gen-Infinity tablet image update — 18 December 2026

The Figma raster fills and crop matrices allow about 1.73x native export for design tools, 1.56x for development and 1.116x for workflow. The requested 1.5x exports for the first two stay below their source limits. The proposed workflow 1.25x exceeds its cropped source pixels; the installed 831 × 599 export is about 1.115x and stays within them. All three were exported from their original Figma nodes as transparent PNGs and converted to lossless WebP; their visible RGB and alpha pixels match the PNGs exactly. Earlier website WebPs remain in the external archive, and the new PNG and WebP exports are in `original-assets/_enhanced/2026-12-18-figma-native-tablet/`.

| Tablet illustration | Previous WebP | Current WebP | Linear resolution gain |
| --- | ---: | ---: | ---: |
| Design tools | 744 × 600; 25,142 B | 1116 × 900; 191,082 B | 50.0% |
| Development | 693 × 582; 32,880 B | 1040 × 873; 243,814 B | 50.1% |
| Workflow | 745 × 537; 30,228 B | 831 × 599; 269,684 B | 11.5% |

At that stage, the existing `height: auto` CSS and image width limits preserved the desktop, tablet and mobile compositions. At 390px, the tablet images rendered about 312px wide; at 768px, Chromium rendered them about 651px wide and Firefox about 665px wide. Those sources provided about 1.25–1.71 source pixels per tablet CSS pixel depending on browser and image. Desktop used the separate desktop images. `npm run qa:chromium:image-scaling`, `npm run qa:firefox:image-scaling`, `npm run qa:pages` and `npm run qa:firefox:pages` passed with zero failures: 144 image-scaling and 160 page-layout combinations in each browser.

## Gen-Infinity restored tablet WebPs — 27 December 2026

The three installed tablet WebPs came directly from `Gen-Infinity-tablet.zip` under `Website/img/portfolio/gen-infinity-site/`. They were copied without conversion or recompression and SHA-256 hashes match the supplied bytes. The superseded website WebPs and their hashes are in `original-assets/_enhanced/2026-12-27-pre-zip/`. The six Gen-Infinity tablet rows at 390px and 768px in the [image scaling inventory](image-scaling-inventory.csv) now record the installed sources and their rendered sizes.

| Illustration | Previous dimensions and bytes | Installed dimensions and bytes | Maximum rendered width | Source pixels per CSS pixel | DPR 2 width shortfall there |
| --- | ---: | ---: | ---: | ---: | ---: |
| Design tools | 1116 × 900; 191,082 B | 1397 × 1126; 684,458 B | 745px | 1.875 | 93px |
| Development | 1040 × 873; 243,814 B | 1369 × 1149; 913,622 B | 745px | 1.838 | 121px |
| Workflow | 831 × 599; 269,684 B | 1477 × 1065; 930,884 B | 745px | 1.983 | 13px |

Chromium and Firefox both selected these files at 375, 390, 430, 768, 820 and 1024px, and the unchanged desktop files at 1280, 1440 and 1920px. Each width was checked at DPR 1, 1.25, 1.5 and 2. The browser decoded dimensions match the HTML attributes, `height: auto` and `object-fit: contain` remain in effect, and no stretching, cropping or horizontal overflow was measured. At the 745px maximum display width, all three remain slightly below a full DPR 2 sample. At 820px, development falls 26 source pixels short of DPR 2 in Chromium and 53px short in Firefox; design tools meets DPR 2 in Chromium but falls 25px short in Firefox. Workflow meets it in both. All three meet DPR 2 demand at 768px and below. Browser screenshots show clearer tablet details with the composition preserved. The measured space between copy and image and between image and section end is identical before and after; section heights changed by no more than 0.31px at the paired 390, 768 and 820px widths.

Before and after section screenshots for all three illustrations at 390, 768 and 820px in both browsers are outside the website repository at `D:\Noeleen\portfolio-website\qa-artifacts\gen-infinity-tablet-2026-12-27\comparison.html`. The desktop WebPs, stylesheet, breakpoints, alt text and lazy loading remain unchanged.

`npm run validate:projects`, `python scripts/validate-site.py` and `python scripts/audit-assets.py` passed. `npm run qa:browser` passed with zero failures: 160 page/viewport checks and 144 image-scaling checks in each browser, plus the interaction, navigation and brand-showcase checks. The targeted Gen-Infinity run covered 36 width/DPR combinations per browser.

## Gen-Infinity matched desktop crops — 27 December 2026

The three desktop WebPs came directly from `Gen-Infinity-matched.zip` under `Website/img/portfolio/gen-infinity-site/`. Only the desktop files were extracted and installed; their bytes match the ZIP exactly. The previous website versions and SHA-256 hashes are in `original-assets/_enhanced/2026-12-27-pre-matched-desktop/`. The tablet files retain the verified hashes from the earlier 27 December replacement. The 12 Gen-Infinity desktop rows at 1440, 1920, 2560 and 3840px in the [image scaling inventory](image-scaling-inventory.csv) now reflect the cropped sources.

| Illustration | Previous dimensions and bytes | Installed dimensions and bytes | Maximum rendered width | Source pixels per CSS pixel | DPR 2 width shortfall there |
| --- | ---: | ---: | ---: | ---: | ---: |
| Design tools | 1420 × 1400; 58,436 B | 1000 × 986; 520,136 B | 671.31px | 1.490 | 343px |
| Development | 1420 × 1330; 85,716 B | 1227 × 1149; 853,080 B | 671.30px | 1.828 | 116px |
| Workflow | 1420 × 1284; 76,584 B | 1178 × 1065; 743,406 B | 671.31px | 1.755 | 165px |

At maximum display width, all three meet DPR 1.25 demand; development and workflow also meet DPR 1.5. Design tools is about 7 source pixels short of a full DPR 1.5 sample. All three are below a full DPR 2 sample. These are limits of the intentionally cropped supplied files, and the displayed sizes were retained.

Chromium and Firefox selected the unchanged tablet files at 375, 390, 430, 768, 820 and 1024px, and the new desktop files at 1280, 1440, 1920, 2560 and 3840px. All 11 widths were checked at DPR 1, 1.25, 1.5 and 2 in each browser. Intrinsic and HTML dimensions match; `height: auto` and `object-fit: contain` remain in effect, with no stretching or unintended browser cropping. In the 1440 and 1920px paired captures, image width, horizontal position, relative top position and the 60px bottom spacing are unchanged. Section heights differ by at most 0.13px from the earlier desktop sources. The native crops preserve the intended outer-edge treatment and visually match the restored tablet artwork.

Before and after section screenshots for all three illustrations at 1440 and 1920px in both browsers are outside the repository at `D:\Noeleen\portfolio-website\qa-artifacts\gen-infinity-desktop-2026-12-27\comparison.html`. The CSS, breakpoints, alt text and lazy loading remain unchanged.

`npm run validate:projects`, `python scripts/validate-site.py` and `python scripts/audit-assets.py` passed. `npm run qa:browser` passed with zero failures: 160 page/viewport checks and 144 image-scaling checks in each browser, plus interaction, navigation and brand-showcase checks. The targeted Gen-Infinity run covered 44 width/DPR combinations per browser.

## Ocado Campaign Banners enhanced showcase — 27 December 2026

The user supplied a new `ocado-banners-preview.webp` at 2844 × 9308 and 3,526,640 bytes. It replaced the 2,620,246-byte website WebP without resizing, recompression or changes to the existing HTML. At that stage the installed file matched the supplied file byte for byte; the prior WebP and its SHA-256 hash are in `original-assets/_enhanced/2026-12-27-pre-ocado-banners-enhanced/`. The image scaling inventory required no row change because intrinsic dimensions, HTML dimensions and rendered geometry were identical.

Chromium and Firefox decoded the complete image at 390, 768, 1440 and 1920px. At each width, its rendered box and document height are identical before and after, with no horizontal overflow, stretching or browser crop. At desktop width it still paints at about 1370 × 4484 CSS px; DPR 2 demand is about 2740 × 8968 physical pixels, within the supplied 2844 × 9308 source. The page still uses the one continuous graphic, the same alt text and `loading="lazy"`. Full mobile and tablet captures plus top, middle and bottom desktop comparisons are outside the repository at `D:\Noeleen\portfolio-website\qa-artifacts\ocado-banners-2026-12-27\comparison.html`.

`npm run validate:projects`, `python scripts/validate-site.py`, `python scripts/audit-assets.py` and `npm run qa:browser` passed. The browser suite reported zero failures across 160 page/viewport checks and 144 image-scaling checks per browser, plus interaction, navigation and brand-showcase checks.

## Ocado Campaign Banners restored artwork — 27 December 2026

At that stage, the supplied `ocado-banners-preview.webp` was 2844 × 9308 and 3,888,744 bytes. It included the restored banner artwork and enhanced chilli heat guide, replacing the 3,526,640-byte website version without conversion. The installed file and private archive copy had the same SHA-256 hash. The prior website version is preserved in `original-assets/_enhanced/2026-12-27-pre-ocado-banners-restored/`; that preview, its 16,407,266-byte lossless counterpart and 1,308,292-byte separate chilli guide are in `original-assets/_enhanced/2026-12-27-ocado-campaign-banners-restored/`, outside the published repository.

The HTML still declares 2844 × 9308, uses the same image path, alt text and lazy loading, and requires no edit. Chromium and Firefox decoded the full graphic at 390, 768, 1440 and 1920px. At every width the image box retained its previous dimensions and natural aspect ratio, with no horizontal overflow or browser cropping. Its maximum rendered width remains about 1370px, so the 2844px source covers DPR 2 width demand of about 2740px. The [image scaling inventory](image-scaling-inventory.csv) needs no row change because source dimensions and rendering geometry did not change. Stable before and after mobile, tablet and desktop screenshots are in `D:\Noeleen\portfolio-website\qa-artifacts\ocado-banners-restored-2026-12-27\comparison.html`.

`npm run validate:projects`, `python scripts/validate-site.py` and `python scripts/audit-assets.py` passed. The final `npm run qa:browser` run passed 160 page checks and 144 image scaling checks per browser, plus interactions, navigation and brand-showcase comparisons. An earlier combined run stopped on an Ascenta logo rotation timing check; that interaction and then the complete workflow passed unchanged on rerun.

## Ocado Campaign Banners full restoration v2 — 27 December 2026

The ZIP's website WebP is 2844 × 9308 and 4,134,436 bytes, replacing the 3,888,744-byte site file without recompression or resizing. All four ZIP images matched `SHA256SUMS.txt` before transfer. The previous site file is hash-verified in `original-assets/_enhanced/2026-12-27-pre-ocado-banners-restored-v2/`. The three originals preserve the ZIP's versioned structure in `original-assets/img/portfolio/ocado-campaign-banners/full-restoration-v2/`: the 2844 × 9308 lossless preview (16,981,188 bytes), 2620 × 3360 full South African Shop image (6,524,482 bytes), and 2480 × 2480 chilli guide (1,308,292 bytes). The ZIP remains in the parent directory as a backup; all archive paths are outside the published repository.

Chromium and Firefox decoded the complete graphic at 390, 768, 1440 and 1920px. In each browser, image position, rendered width and height, and document height match the previous version exactly at every tested width. The maximum rendered width remains about 1370px, with no CSS enlargement and no DPR 2 source shortfall: 2844 source pixels cover about 2740 physical pixels of width demand. Screenshots show both South African Shop decorative borders, promotional text and elephant silhouettes, followed by the full chilli guide, gin festival and organic meat artwork. No distortion, browser crop or horizontal overflow was observed. The HTML path, declared dimensions, alt text, lazy loading, CSS and homepage thumbnail did not change. The [image scaling inventory](image-scaling-inventory.csv) needs no row change because intrinsic and rendered dimensions are unchanged. Review captures are outside the repository at `D:\Noeleen\portfolio-website\qa-artifacts\ocado-banners-v2-2026-12-27\review.html`.

`npm run validate:projects`, `python scripts/validate-site.py` and `python scripts/audit-assets.py` passed. `npm run qa:browser` passed with zero failures: 160 page checks and 144 image scaling checks in each browser, plus interaction, navigation and brand-showcase checks.
