# Ocado Campaign Banners PNG replacement (previous export)

This records the first enhanced export. A newer 1806 × 5910 PNG now serves the website; see `docs/ocado-showcase-png-optimisation.md`. The archived original described here remains unchanged.

The supplied `ocsado-banners-preview.png` was copied unchanged to the adjacent private archive as `original-assets/img/portfolio/banners-preview.png` (SHA-256 `2b67d3e8b463fb214fc5293e4b27d90100b122a51a8741f95dcd44f01e93d750`). The website copy is `img/portfolio/banners-preview.png`.

Oxipng 10.2.1 was run at level 6 with `--nx`. The original was 8,680,734 bytes; the optimised copy is 8,044,220 bytes, a 7.33% reduction. Both are 1505 × 4925, 8-bit RGBA. Unfiltered decoded pixel bytes and every non-image-data PNG chunk matched. The archived original retained its hash after optimisation.

The supplied Photoshop export contains `tEXt` and XMP `iTXt` metadata, but **no embedded ICC (`iCCP`), sRGB, gamma or chromaticity colour-profile chunk**. Optimisation preserved the file's existing colour data and metadata without adding or removing a profile. A profile-embedded Photoshop export would be needed if an embedded profile is required for delivery.

The case study and existing homepage modal referenced this PNG until the newer export replaced it. The superseded WebP was removed after confirming it had no remaining live references and matched its archived copy. The conversion workflow excludes Ocado showcase PNGs from future WebP conversion. Firefox checks at 1440, 768 and 390px showed the same page height and written-to-showcase spacing as before replacement; this PNG rendered at 1370, 738 and 360px wide respectively, below its 1505px intrinsic width. Desktop and mobile full-page captures were visually reviewed.
