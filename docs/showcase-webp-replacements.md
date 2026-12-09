# Approved showcase WebP replacements — 9 December 2026

The user exported and visually approved these 12 WebP files in Photoshop. They were used as supplied, with no recompression, resizing, sharpening or metadata changes. Every WebP has the same pixel dimensions as its superseded website PNG. The 12 PNG website copies were removed only after their current SHA-256 hashes matched copies in the adjacent private `original-assets` archive.

| Showcase image | Previous website PNG | Supplied WebP | Reduction | Dimensions |
| --- | ---: | ---: | ---: | --- |
| Ocado Brandshops: Brindisa | 6,307,797 B | 941,496 B | 85.07% | 1825 × 4281 |
| Ocado Christmas Shop | 4,312,633 B | 692,880 B | 83.93% | 1800 × 4080 |
| Ocado Brandshops: Daylesford | 6,246,703 B | 830,664 B | 86.70% | 1825 × 4299 |
| Ocado Campaign Banners | 12,053,144 B | 1,490,788 B | 87.63% | 1806 × 5910 |
| Ocado Email Design: Huggies | 3,431,837 B | 448,890 B | 86.92% | 1505 × 2266 |
| Ocado Email Design: Pampers | 3,659,054 B | 465,558 B | 87.28% | 1559 × 4267 |
| Ocado Brandshops: Peroni | 4,940,902 B | 679,216 B | 86.25% | 1825 × 4724 |
| Ocado Brandshops: Wholegood | 6,516,586 B | 955,442 B | 85.34% | 1825 × 4306 |
| Winetourism landing page, desktop | 1,098,332 B | 191,974 B | 82.52% | 3799 × 1860 |
| Winetourism landing page, tablet | 556,888 B | 92,174 B | 83.45% | 1251 × 1199 |
| Winetourism tours page, desktop | 3,581,065 B | 650,122 B | 81.85% | 3802 × 4827 |
| Winetourism tours page, tablet | 1,599,116 B | 253,908 B | 84.12% | 1251 × 2837 |
| **Total** | **54,304,057 B** | **7,693,112 B** | **85.83%** | — |

**Total website storage saved: 46,610,945 bytes.** The site retains the same intrinsic `width` and `height` attributes, Winetourism 835px `srcset` breakpoint, layouts and `loading="lazy"` settings. The homepage Winetourism PNG thumbnail and all other unreplaced PNGs remain in place. `data/projects.json` required no change because it references that unchanged thumbnail, not these showcases. After removal, `img/` contains 161 files (22,591,942 bytes), all referenced. `python scripts/audit-assets.py` reports no missing or unreferenced assets.
