# Enhanced Ocado showcase PNGs

Historical PNG optimisation record. On 9 December 2026, the user approved Photoshop WebP replacements for all eight images below; the PNG website copies were archived and removed. See [the current WebP replacement report](showcase-webp-replacements.md).

The Photoshop exports were archived unchanged before their website copies were optimised with Oxipng 10.2.1 at level 6 using `--nx`. Earlier original images and editable sources were not overwritten. The current Campaign Banners and Brandshops exports, as well as the earlier Email Design and Christmas Shop exports, are in `original-assets/_enhanced/2026-12-07/img/portfolio/`. The preceding Campaign Banners original remains in `original-assets/img/portfolio/`.

| Showcase image | Original PNG | Optimised PNG | Reduction | Dimensions before → after | Decoded pixels | Website status |
| --- | ---: | ---: | ---: | --- | --- | --- |
| Campaign Banners | 13,117,321 B | 12,053,144 B | 8.11% | 1806 × 5910 → 1806 × 5910 | Identical | Integrated |
| Brandshops: Brindisa | 6,731,808 B | 6,307,797 B | 6.30% | 1825 × 4281 → 1825 × 4281 | Identical | Integrated |
| Brandshops: Daylesford | 6,651,833 B | 6,246,703 B | 6.09% | 1825 × 4299 → 1825 × 4299 | Identical | Integrated |
| Brandshops: Peroni | 5,334,296 B | 4,940,902 B | 7.37% | 1825 × 4724 → 1825 × 4724 | Identical | Integrated |
| Brandshops: Wholegood | 6,975,786 B | 6,516,586 B | 6.58% | 1825 × 4306 → 1825 × 4306 | Identical | Integrated |
| Email Design: Pampers | 4,047,883 B | 3,659,054 B | 9.61% | 1559 × 4267 → 1559 × 4267 | Identical | Integrated |
| Email Design: Huggies | 3,646,182 B | 3,431,837 B | 5.88% | 1505 × 2266 → 1505 × 2266 | Identical | Integrated |
| Christmas Shop | 4,602,213 B | 4,312,633 B | 6.29% | 1800 × 4080 → 1800 × 4080 | Identical | Integrated |

For each optimised copy, the verifier matched unfiltered decoded pixel bytes, the PNG header and every non-image-data chunk to the archived export. All supplied exports include Photoshop text/XMP metadata but **no embedded ICC, sRGB, gamma or chromaticity profile chunk**. The optimisation preserved exactly the colour data and metadata present in each supplied file; a profile-embedded export is needed if embedded profiles are required.

The Huggies export has a 1505:2266 aspect ratio; the previous Huggies source was 1260:2510. The live page now uses the enhanced PNG, with gallery columns sized to each image's natural proportions and a single-column mobile layout. The earlier Campaign Banners PNG (8,680,734 B original; 8,044,220 B optimised; 1505 × 4925) has been superseded by the new export above, and its archived original remains unchanged. Superseded Huggies and Brandshops WebP copies were removed only after their references and archived hashes were checked.
