# Winetourism PNG restoration and lossless optimisation

The five source PNGs were copied from the adjacent `original-assets` archive. Oxipng 10.2.1 from the [official release](https://github.com/oxipng/oxipng/releases/tag/v10.2.1) was installed locally after its Windows ZIP matched the release SHA-256 digest `7e940f83ee46874b73f53031f96a15834cb70b220af27391fb06fe7b4dd798e1`. It was run on website copies with `-o 4 --nx`. No alpha transformation, colour quantisation, metadata stripping or lossy option was used. The archive was not modified.

| Image | Original PNG bytes | Website PNG bytes | Previous WebP bytes | PNG reduction | Dimensions before → after | Decoded pixels |
| --- | ---: | ---: | ---: | ---: | --- | --- |
| Homepage thumbnail | 539,474 | 470,100 | 62,226 | 12.86% | 1280 × 747 → 1280 × 747 | Identical |
| Landing page desktop | 1,872,595 | 1,584,020 | 198,246 | 15.41% | 3840 × 1734 → 3840 × 1734 | Identical |
| Landing page tablet | 653,110 | 556,888 | 92,770 | 14.73% | 1251 × 1199 → 1251 × 1199 | Identical |
| Tours page desktop | 5,817,298 | 5,022,952 | 634,710 | 13.65% | 3840 × 4870 → 3840 × 4870 | Identical |
| Tours page tablet | 1,813,246 | 1,599,116 | 254,504 | 11.81% | 1251 × 2837 → 1251 × 2837 | Identical |
| **Total** | **10,695,723** | **9,233,076** | **1,242,456** | **13.68%** | — | **All identical** |

The verification script compared unfiltered decoded PNG pixel bytes, image headers and every non-image-data PNG chunk with the archived originals. All five retained their 8-bit RGBA format, colour metadata, transparency and original dimensions. The archived SHA-256 hash was checked before and after each optimisation.

The Winetourism page uses the 3840px desktop screenshots at widths of 835px and above, and the 1251px tablet screenshots below 835px. Firefox checks at desktop, tablet and mobile widths found no missing images, wrong source selection, horizontal overflow or image upscaling. At a 4096px viewport, each desktop screenshot rendered at its 3840px intrinsic width. The homepage thumbnail also loaded at its original 1280 × 747 intrinsic size without upscaling. Full-page desktop and mobile screenshots were visually reviewed.
