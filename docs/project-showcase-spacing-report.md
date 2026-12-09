# Project showcase spacing comparison

This report records the earlier spacing comparison. Current validation results are in [the final QA and asset report](final-qa-report.md).

The introductory gap was subsequently increased to 48px on desktop (1200px and above), 40px on tablet (768–1199px) and 32px on mobile (767px and below). Firefox verified these rendered gaps across all nine projects and the template at 14 widths; the final showcase and written-content spacing stayed within 1px of the preceding run. The comparison below records the earlier showcase-end correction, when the introductory gap was 22px.

The before measurements were captured in Firefox after adding nonvisual showcase markers and before changing CSS spacing. The after measurements come from the Firefox run for that earlier correction. Both sets cover the nine case studies and the template at 14 widths from 390px to 1920px. All distances are rendered `getBoundingClientRect()` measurements in pixels.

Each outer visual section uses `.case-study-showcase-outer`; its visible frame uses `.case-study-showcase-content`. The final section also uses `.case-study-showcase-end`. For embedded galleries, the frame marker sits on the containing image group, so deliberate framing within Lovefetti and client previews remains part of the artwork presentation. No image files or internal image arrangements changed.

| Page | Width | Intro → first visual, before → after | Final visual → showcase end, before → after | Final visual → first written h2, before → after |
| --- | ---: | ---: | ---: | ---: |
| Ascenta | 1440 | 22 → 22 | 70 → 40 | 140 → 110 |
| Ascenta | 768 | 22 → 22 | 70 → 40 | 140 → 110 |
| Ascenta | 390 | 72 → 22 | 70 → 24 | 106 → 60 |
| Declare Cloud | 1440 | 22 → 22 | 50 → 40 | 120 → 110 |
| Declare Cloud | 768 | 22 → 22 | 50 → 40 | 120 → 110 |
| Declare Cloud | 390 | 72 → 22 | 50 → 24 | 86 → 60 |
| Gen-Infinity | 1440 | 22 → 22 | 0 → 40 | 70 → 110 |
| Gen-Infinity | 768 | 22 → 22 | 0 → 40 | 70 → 110 |
| Gen-Infinity | 390 | 72 → 22 | 0 → 24 | 36 → 60 |
| Lovefetti | 1440 | 22 → 22 | 0 → 40 | 70 → 110 |
| Lovefetti | 768 | 22 → 22 | 0 → 40 | 70 → 110 |
| Lovefetti | 390 | 22 → 22 | 50 → 24 | 86 → 60 |
| Ocado Brandshops | 1440 | 22 → 22 | 0 → 40 | 70 → 110 |
| Ocado Brandshops | 768 | 22 → 22 | 0 → 40 | 70 → 110 |
| Ocado Brandshops | 390 | 22 → 22 | 50 → 24 | 86 → 60 |
| Ocado Campaign Banners | 1440 | 22 → 22 | 0 → 40 | 70 → 110 |
| Ocado Campaign Banners | 768 | 22 → 22 | 0 → 40 | 70 → 110 |
| Ocado Campaign Banners | 390 | 22 → 22 | 50 → 24 | 86 → 60 |
| Ocado Christmas Shop | 1440 | 22 → 22 | 0 → 40 | 70 → 110 |
| Ocado Christmas Shop | 768 | 22 → 22 | 0 → 40 | 70 → 110 |
| Ocado Christmas Shop | 390 | 22 → 22 | 50 → 24 | 86 → 60 |
| Ocado Email Design | 1440 | 22 → 22 | 0 → 40 | 70 → 110 |
| Ocado Email Design | 768 | 22 → 22 | 0 → 40 | 70 → 110 |
| Ocado Email Design | 390 | 22 → 22 | 50 → 24 | 86 → 60 |
| Project template | 1440 | 72 → 22 | 70 → 40 | 140 → 110 |
| Project template | 768 | 72 → 22 | 70 → 40 | 140 → 110 |
| Project template | 390 | 122 → 22 | 36 → 24 | 72 → 60 |
| Winetourism | 1440 | 22 → 22 | 43.2 → 40 | 113.2 → 110 |
| Winetourism | 768 | 22 → 22 | 23 → 40 | 93 → 110 |
| Winetourism | 390 | 72 → 22 | 20 → 24 | 56 → 60 |

At every tested width in that earlier run, the introduction-to-first-frame gap was 22px. The final frame-to-showcase-end gap is 40px above 767px and 24px at 767px and below. The showcase ends exactly where the white written area starts. That area retains 70px desktop/tablet or 36px mobile top padding, so the final frame-to-first-heading total is 110px or 60px.

The existing `--space-project-showcase` token remains for spacing between distinct visual sections and within the template gallery. Declare Cloud retains its 70px preview-to-brand spacing, Gen-Infinity retains its 50px preview-to-components spacing, and Lovefetti keeps its 2% desktop and 5.3% tablet/mobile white framing. Whitespace that is part of screenshots or artwork was left intact.

The full before-and-after matrix, including the showcase-to-written boundary and written-area-to-heading measurements, is in [project-showcase-spacing-comparison.csv](project-showcase-spacing-comparison.csv). Firefox saved before transition screenshots in `%TEMP%\portfolio-qa\showcase-before` at 1440px and 390px, and after screenshots in `%TEMP%\portfolio-qa\project-structure-firefox` at 1440px, 768px and 390px for each page. The mobile transition crop of every page and representative desktop and tablet crops were visually reviewed.

Validation: `npm run minify:css`, `npm run validate:projects`, `python scripts/validate-site.py`, and `npm run qa:firefox` passed. Firefox checked 160 page/viewport combinations with zero spacing failures and five interactions with zero failures. The browser checks also retain the written spacing, typography, font-loading, alignment, overflow and image checks. Chrome QA could not run: DevTools port 9222 was unavailable, and automatic approval review rejected launching an isolated headless Chrome instance as blocked by policy.
