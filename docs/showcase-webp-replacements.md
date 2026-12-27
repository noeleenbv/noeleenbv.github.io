# Approved showcase WebP replacements — updated 27 December 2026

The initial 12 WebP files were exported and visually approved by the user in Photoshop. They were used as supplied, with no agent recompression, resizing, sharpening or metadata changes. The initial exports matched the dimensions of their superseded website PNGs; the user later supplied larger Campaign Banners, Christmas Shop and Huggies exports, then enhanced and restored Campaign Banners WebPs, including the full restoration v2, on 27 December. The table shows the current website files. The 12 PNG website copies were removed only after their SHA-256 hashes matched copies in the adjacent private `original-assets` archive.

| Showcase image | Previous website PNG | Supplied WebP | Reduction | Dimensions |
| --- | ---: | ---: | ---: | --- |
| Ocado Brandshops: Brindisa | 6,307,797 B | 941,496 B | 85.07% | 1825 × 4281 |
| Ocado Christmas Shop | 4,312,633 B | 1,098,098 B | 74.54% | 2844 × 6446 |
| Ocado Brandshops: Daylesford | 6,246,703 B | 830,664 B | 86.70% | 1825 × 4299 |
| Ocado Campaign Banners | 12,053,144 B | 4,134,436 B | 65.70% | 2844 × 9308 |
| Ocado Email Design: Huggies | 3,431,837 B | 559,546 B | 83.70% | 1806 × 2719 |
| Ocado Email Design: Pampers | 3,659,054 B | 465,558 B | 87.28% | 1559 × 4267 |
| Ocado Brandshops: Peroni | 4,940,902 B | 679,216 B | 86.25% | 1825 × 4724 |
| Ocado Brandshops: Wholegood | 6,516,586 B | 955,442 B | 85.34% | 1825 × 4306 |
| Winetourism landing page, desktop | 1,098,332 B | 191,974 B | 82.52% | 3799 × 1860 |
| Winetourism landing page, tablet | 556,888 B | 92,174 B | 83.45% | 1251 × 1199 |
| Winetourism tours page, desktop | 3,581,065 B | 650,122 B | 81.85% | 3802 × 4827 |
| Winetourism tours page, tablet | 1,599,116 B | 253,908 B | 84.12% | 1251 × 2837 |
| **Total** | **54,304,057 B** | **10,852,634 B** | **80.02%** | — |

**Total website storage saved against the previous PNGs: 43,451,423 bytes.** The HTML `width` and `height` attributes match the current exports. The Winetourism 835px `srcset` breakpoint, layouts and `loading="lazy"` settings remain in place. The homepage Winetourism PNG thumbnail and all other unreplaced PNGs remain in place. `data/projects.json` required no change because it references that unchanged thumbnail, not these showcases. `img/` contains 161 files (30,216,402 bytes), all referenced. `python scripts/audit-assets.py` reports no missing or unreferenced assets. Earlier Campaign Banners versions remain in the adjacent private `original-assets/_enhanced/` archive, including the 3,888,744-byte version at `2026-12-27-pre-ocado-banners-restored-v2/`. The latest ZIP's three full-restoration originals are in `original-assets/img/portfolio/ocado-campaign-banners/full-restoration-v2/`, outside the website repository; the ZIP remains as a backup.
