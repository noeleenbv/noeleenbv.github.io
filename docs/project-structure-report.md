# Project content structure and spacing report

## Scope and baseline

This change follows the previous four-stylesheet refactor. It does not change imagery, client previews, interactive controls, gallery compositions or project copy. The pre-change HTML structure is recorded in [project-structure-baseline.json](project-structure-baseline.json). Pre-change browser screenshots and rendered measurements could not be captured because the local Chrome process failed to start. Post-change measurements and screenshots were captured in Firefox using WebDriver BiDi.

## Structure before and after

Every written block now uses `section.case-study-block > h2 + div.case-study-block-body`. Hero blocks are direct children of `div.case-study-stack.case-study-intro`; main written blocks are direct children of `div.case-study-content > div.container.case-study-stack`. The main wrapper is a `div` so the global `section` padding applies only to actual sections; `.case-study-page .case-study-block` explicitly resets it for the reusable blocks.

| Page | Before | After main written blocks |
| --- | --- | --- |
| Ascenta | Contribution and Achievements shared one Bootstrap row; Tools was a separate outer section | Contribution → Achievements → Tools in one stack |
| Declare Cloud | Contribution and Achievements used separate rows; Tools was a nested section | Contribution → Achievements → Tools in one stack |
| Gen-Infinity | Achievements and Tools used separate outer sections | Achievements → Tools in one stack |
| Lovefetti | Contribution and Achievements used separate rows; Tools was a separate outer section | Contribution → Achievements → Tools in one stack |
| Ocado Brandshops | Contribution and Achievements used separate rows; Tools was a separate outer section | Contribution → Achievements → Tools in one stack |
| Ocado Campaign Banners | Contribution and Tools used separate outer sections | Contribution → Tools in one stack |
| Ocado Christmas Shop | Contribution and Achievements shared one row; Tools was a separate outer section | Contribution → Achievements → Tools in one stack |
| Ocado Email Design | Contribution and Tools used separate outer sections | Contribution → Tools in one stack |
| Winetourism | Contribution and Achievements shared one row; Tools was a separate outer section | Contribution → Achievements → Tools in one stack |
| Project template | Contribution, Achievements and Tools used separate rows | Contribution → Achievements → Tools in one stack |

The hero overview and role sections use the same block markup. Ocado Christmas Shop now has one **Project overview** block containing all five paragraphs formerly split between Project description and Project overview. Optional Contribution and Achievements sections remain absent where the original page omitted them. The template’s optional image gallery remains separate from the written-content stack.

## Shared CSS targets

| Token | Desktop/tablet | Mobile, 767px and below | Purpose |
| --- | ---: | ---: | --- |
| `--space-project-outer` | 70px | 36px | Main written area padding, each end |
| `--space-project-block` | 48px | 32px | Grid gap between written blocks |
| `--space-project-heading-body` | 14px | 14px | Heading to body |
| `--space-project-paragraph` | 20px | 20px | Between body paragraphs |
| `--space-project-list-item` | 18px | 18px | Between list items |
| `--space-project-list-indent` | 24px | 24px | List indent and slash position |
| `--space-project-showcase` | 70px | 36px | Standard showcase/gallery spacing |
| `--space-project-intro-showcase` | 22px | 22px | Intro end spacing |
| `--space-project-next` | 42px | 32px | Next-project navigation top spacing |

All standard project h2 headings use Geist, 600 weight, 1.2 line height, and `--font-size-project-heading` (26px above 991px, 25px at 768–991px, 24px below 768px). Standard paragraphs and list items use Roboto Slab, 400 weight, 1.75 line height, `#444`, and `--font-size-project-copy` (18px, 17px, 16px at the same ranges). Strong text retains bold weight. Metadata uses Montserrat via `--font-meta`, 22px, and a shared Expertise → Client → Agency → Project date order. Client preview typography remains scoped in `previews.css`.

Removed the adjacent Bootstrap-row spacing rule, the sibling-dependent Tools padding rule, 30px top padding on content headings, the Contribution-specific Inter inheritance, and metadata-specific mobile ordering/separator rules. These are replaced by one stack gap and one body spacing system. The global `section` rule remains for the homepage and showcases; the canonical project blocks explicitly reset its padding.

## Verification

- `python scripts/validate-project-structure.py`: passed for all nine project pages and the template. It parses the HTML tree, checks exact parent/child structure, headings, metadata, IDs, `aria-labelledby`, optional blocks and inline style overrides.
- A temporary malformed block was rejected by the validator, confirming the failure path.
- `python scripts/validate-site.py`: passed for all 14 pages and CSS URLs; zero invalid local references.
- `npm run minify:css`: passed; generated stylesheets were rebuilt from the four source stylesheets.
- `node --check scripts/qa-pages.cjs`, `node --check scripts/qa-firefox.cjs` and `node --check scripts/qa-interactions-firefox.cjs`: passed.
- Comparison against `HEAD`: all 122 written paragraphs and list items across the ten files retain the same text; all image/source paths and link destinations are unchanged.
- `npm run qa:firefox:pages`: 160 page/viewport combinations, zero failures. This covers the nine projects and template at 14 widths, plus four supporting pages at five representative widths.
- `npm run qa:firefox:interactions`: five checks, zero failures. The checks cover preview size controls, plan selection, gallery navigation and the mobile show-more control.
- Visual review of the Firefox captures: Winetourism and template full pages at 390px, Winetourism at 1440px, several other mobile full pages, and the below-the-fold Contribution, Achievements and Software & Tools captures across the project pages. No new layout issue was found in those captures.

The Firefox browser QA checks every reusable written block at 1920, 1440, 1200, 1199, 1024, 901, 900, 835, 834, 768, 767, 576, 575 and 390px. It records computed typography, dimensions, margins, padding, and actual heading/body, paragraph, list item and adjacent-block gaps with `getBoundingClientRect()`. It compares equivalent components with a 1px tolerance, checks font loading and overflow, and exits nonzero on failures. The full set of 546 measured blocks is in [project-spacing-measurements.csv](project-spacing-measurements.csv).

Firefox saved `results.json`, `report.md`, 20 full-page screenshots and 78 individual block screenshots in `%TEMP%\portfolio-qa\project-structure-firefox`. These temp files are local QA artifacts and may be cleared by the operating system. The Chrome-based scripts remain available but were not run because Chrome did not start here; the recorded browser result is Firefox only. No pre-change browser baseline exists for a visual before/after comparison.

### Rendered spacing matrix

Actual Firefox gap in pixels from the end of one written block's content to the next heading. Every measured heading-to-body gap was 14px. Paragraph gaps were 20px and list-item gaps were 18px where those elements occurred.

| Project | 1920px | 1440px | 1024px | 768px | 390px |
| --- | ---: | ---: | ---: | ---: | ---: |
| Ascenta | 48 | 48 | 48 | 48 | 32 |
| Declare Cloud | 48 | 48 | 48 | 48 | 32 |
| Gen-Infinity | 48 | 48 | 48 | 48 | 32 |
| Lovefetti | 48 | 48 | 48 | 48 | 32 |
| Ocado Brandshops | 48 | 48 | 48 | 48 | 32 |
| Ocado Campaign Banners | 48 | 48 | 48 | 48 | 32 |
| Ocado Christmas Shop | 48 | 48 | 48 | 48 | 32 |
| Ocado Email Design | 48 | 48 | 48 | 48 | 32 |
| Winetourism | 48 | 48 | 48 | 48 | 32 |
| Project template | 48 | 48 | 48 | 48 | 32 |

### Repeating the Firefox check

Start an isolated headless Firefox with `--remote-debugging-port=9226`, then run `npm run qa:firefox` from the repository root. For example, in PowerShell on Windows:

```powershell
$qaProfilePath = Join-Path ([IO.Path]::GetTempPath()) 'portfolio-qa\firefox-profile'
New-Item -ItemType Directory -Path $qaProfilePath -Force | Out-Null
$qaFirefox = Start-Process -FilePath 'C:\Program Files\Mozilla Firefox\firefox.exe' -ArgumentList @('--no-remote', '--profile', $qaProfilePath, '--headless', '--remote-debugging-port=9226', 'about:blank') -WindowStyle Hidden -PassThru
Start-Sleep -Seconds 3
npm run qa:firefox
Stop-Process -Id $qaFirefox.Id
```

The scripts use Firefox's local WebDriver BiDi endpoint and write the next set of results to the temp location above. `FIREFOX_BIDI_PORT` can override the default port. Use the installed Firefox executable path if it differs from the example.
