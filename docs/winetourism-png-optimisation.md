# Winetourism PNG restoration and lossless optimisation

Historical PNG optimisation record. On 9 December 2026, the user approved Photoshop WebP replacements for the four landing/tours desktop and tablet images below; their PNG website copies were archived and removed. The homepage PNG thumbnail remains protected. See [the current WebP replacement report](showcase-webp-replacements.md).

The five current PNGs were rechecked on 8 December 2026. The desktop landing and tours exports had changed since the earlier report. Their current source copies were saved in the versioned `original-assets/_enhanced/2026-12-08/` archive with matching SHA-256 hashes before optimisation. Earlier originals remain in `original-assets/img/`.

Oxipng 10.2.1 from the [official release](https://github.com/oxipng/oxipng/releases/tag/v10.2.1) was run on the two new desktop website copies at level 6 with `--nx`. The other three website PNGs retain their previously verified level 4 results. No lossy option, colour conversion, alpha transformation or metadata stripping was used.

| Image | Archived source bytes | Current website PNG bytes | Previous WebP bytes | PNG reduction | Dimensions before → after | Decoded pixels and metadata |
| --- | ---: | ---: | ---: | ---: | --- | --- |
| Homepage thumbnail | 539,474 | 470,100 | 62,226 | 12.86% | 1280 × 747 → 1280 × 747 | Identical, prior verification |
| Landing page desktop, latest export | 2,286,904 | 1,098,332 | 198,246 | 51.97% | 3799 × 1860 → 3799 × 1860 | Identical, verified this pass |
| Landing page tablet | 653,110 | 556,888 | 92,770 | 14.73% | 1251 × 1199 → 1251 × 1199 | Identical, prior verification |
| Tours page desktop, latest export | 4,066,500 | 3,581,065 | 634,710 | 11.94% | 3802 × 4827 → 3802 × 4827 | Identical, verified this pass |
| Tours page tablet | 1,813,246 | 1,599,116 | 254,504 | 11.81% | 1251 × 2837 → 1251 × 2837 | Identical, prior verification |
| **Total** | **9,359,234** | **7,305,501** | **1,242,456** | **21.94%** | — | — |

The verification script compared unfiltered decoded PNG pixel bytes, image headers and every non-image-data PNG chunk with the archived source, then checked the archive hash again. The current desktop landing export is 8-bit RGB with `sRGB` and `gAMA` chunks. The current tours export is 8-bit RGB with no `iCCP` or `sRGB` chunk; its existing text metadata was retained. Neither export has transparency. No colour profile was assigned or changed.

The page selects the current desktop PNGs at widths of 835px and above, and the 1251px tablet PNGs below that breakpoint. The `<source>` dimensions now match the new desktop files to reserve their aspect ratios. The former WebP sizes are historical comparison values; those files are not used by the site.
