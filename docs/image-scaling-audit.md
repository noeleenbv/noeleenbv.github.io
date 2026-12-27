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

The existing `height: auto` CSS and image width limits preserve the desktop, tablet and mobile compositions. At 390px, the tablet images render about 312px wide; at 768px, Chromium renders them about 651px wide and Firefox about 665px wide. The new sources provide about 1.25–1.71 source pixels per tablet CSS pixel depending on browser and image. They improve sharpness without reaching a full 2x sample at tablet width. Desktop uses the separate desktop images. `npm run qa:chromium:image-scaling`, `npm run qa:firefox:image-scaling`, `npm run qa:pages` and `npm run qa:firefox:pages` passed with zero failures: 144 image-scaling and 160 page-layout combinations in each browser.
