# Noeleen Portfolio Website

## Project purpose

This repository contains Noeleen Sisson's personal design portfolio.

The website should present Noeleen as an experienced multidisciplinary designer with strong digital, web, visual and technical design skills.

The portfolio should feel:

- modern
- confident
- editorial
- image-led
- spacious
- polished
- creative without becoming overly experimental

The work itself should remain the main focus.

Avoid making the site feel like a generic agency template.

---

## Current project structure

The project is a static HTML/CSS/JavaScript website hosted with GitHub Pages.

Important files currently include:

- `index.html` — main portfolio/homepage
- `winetourism.html` — Winetourism case study
- `ascenta.html` — Ascenta case study
- `declare-cloud.html` — Declare Cloud case study
- `ocado-brandshops.html` — Ocado Brandshops case study
- `css/global.css` — shared tokens, typography, navigation, footer and utilities
- `css/home.css` — homepage layout and interactions
- `css/projects.css` — shared case-study components and responsive layout
- `css/previews.css` — scoped client previews and interactive showcases
- matching `css/*.min.css` files — generated CSS used by the site
- `js/agency.js` — main editable custom JavaScript
- `js/agency.min.js` — generated/minified JavaScript used by the site
- `data/projects.json` — ordered source of truth for main project navigation, homepage cards and next-project destinations
- `scripts/generate-project-links.cjs` — generates static project links inside marked HTML regions
- `img/portfolio/` — portfolio and case-study imagery

The site currently uses Bootstrap and some existing JavaScript/CSS libraries.

Do not introduce a framework such as React, Vue, Next.js or similar unless explicitly requested.

---

## Source files vs generated/vendor files

### CSS

Edit the four unminified source stylesheets according to their scope. Load vendor CSS first, then global, then home or projects, then previews only for pages that use it. Keep client preview rules scoped to their preview components. Shared portfolio typography, colour and spacing tokens live in `css/global.css`; reuse those tokens and the existing project classes instead of page-specific overrides. Check all affected pages when changing a shared component. Update `project-template.html` when a reusable project component is introduced.

Do not manually edit generated `*.min.css` files. After changing a source stylesheet, regenerate all minified CSS using:

`npm run minify:css`

Treat the four minified stylesheets as generated output.

### JavaScript

Make custom JavaScript changes in the appropriate editable source file, such as:

`js/agency.js`

Do not manually edit a minified JavaScript counterpart when an editable source file exists.

If `js/agency.js` is changed, regenerate the minified output from the source using:

`npx terser js\agency.js -c -m -o js\agency.min.js`

Treat `agency.min.js` as generated output.

### Generated project links

Edit `data/projects.json` for project IDs, titles, URLs, homepage thumbnails and alt text, expertise, categories, published status and next-project destinations. Its order is the homepage and Portfolio submenu order; featured projects must precede earlier projects. The `next` fields define the separate case-study sequence. Do not manually edit HTML between `BEGIN GENERATED ...` and `END GENERATED ...` markers in navigation, homepage project cards or next-project links.

To add a project, copy `project-template.html`, complete the page, add its record to `data/projects.json` in the intended homepage position, set `homepage.section`, and update the affected `next` fields. Add preview page URLs to `previews` when applicable. To reorder a project, move its data record; to rename it, update the data title and its case-study heading, and adjust the homepage caption title if needed. To hide a project, set `published` to `false` and redirect published pages' `next` destinations away from it. Remove a record only when its main case-study page is also removed from the site.

After any project data change run `npm run generate:projects`, `npm run validate:projects`, `python scripts/validate-site.py` and the relevant browser checks. `npm run build` generates project links, regenerates minified CSS and JavaScript, and runs the structural and local-link checks. `node scripts/generate-project-links.cjs --check` verifies that generated HTML is current without writing files. Generated HTML retains ordinary links for GitHub Pages without runtime JavaScript.

### Vendor files

Do not modify Bootstrap, Font Awesome, Animate.css or other third-party/vendor files unless explicitly requested.

Avoid modifying:

- `css/bootstrap.css`
- `css/bootstrap.min.css`
- third-party JavaScript libraries
- vendored Font Awesome files

If custom styling is required, implement it in the project's own CSS instead.

---

## Development approach

Before making a change:

1. Inspect the relevant HTML, CSS and JavaScript.
2. Understand how the existing implementation works.
3. Search for similar existing patterns.
4. Check `.agents/references/` for documented project patterns where relevant, if that folder exists.
5. Reuse existing project patterns where appropriate.
6. Make the smallest sensible change that solves the task.

Avoid unnecessary rewrites.

Do not refactor unrelated areas unless required to safely implement the requested change.

Do not replace working code simply because another implementation would be more modern.

Preserve the existing static-site approach unless the user explicitly asks for an architectural change.

---

## Design direction

The visual direction should remain:

- contemporary
- editorial
- minimal
- image-focused
- spacious
- distinctive
- professional without feeling corporate

Typography, imagery, composition and whitespace should provide most of the site's personality rather than excessive decorative UI.

The site may take inspiration from strong independent designer portfolios and modern editorial portfolio design.

Reference sites may be used to understand principles such as:

- hierarchy
- typography
- spacing
- navigation
- animation
- composition
- transitions
- interaction
- scale
- visual rhythm

Never reproduce another portfolio's design or motion implementation exactly.

Extract the underlying design principle and reinterpret it for Noeleen's portfolio.

---

## Typography

Typography should provide strong visual hierarchy and personality.

The current portfolio typography system uses:

- `Geist` for headings, large display text, portfolio titles and strong visual hierarchy
- `Montserrat` for navigation, buttons, labels, muted subheadings and supporting UI text
- `Roboto Slab` for body copy and longer readable text

Project pages use `--font-display` (Geist) for standard h2 headings, `--font-project-copy` (Roboto Slab) for every standard paragraph and list item, and `--font-meta` (Montserrat) for project metadata. Set these on the shared components rather than inheriting typography from the hero, Bootstrap columns or contribution rows. Client website previews and brand specimens keep their own typography.

Do not reintroduce additional fonts unless there is a clear design reason and the user approves the change.

Prefer:

- large expressive headings
- strong contrast between display and supporting text
- concise body copy
- comfortable line lengths
- generous spacing
- intentional alignment
- clear hierarchy between primary and secondary information

Avoid:

- too many arbitrary font sizes
- unnecessary typography variations
- inconsistent heading treatments
- excessive uppercase text
- overly small body copy
- changing established typography without a clear design reason

### Heading alignment

Heading alignment should follow the composition.

Centred section headings are a recurring and intentional design pattern in this portfolio and should be preserved where established.

Many primary section headings and some supporting content should remain centred where this creates a strong, balanced composition.

Some sections may intentionally use left-aligned or asymmetric headings when the relationship between heading, imagery and content benefits from it.

Do not enforce one heading alignment across the entire site.

Do not change centred headings to left-aligned simply for variation or because left alignment may appear more editorial in another design.

Consistency should come from typography, scale, weight, rhythm and spacing rather than forcing identical alignment everywhere.

---

## Layout and composition

Use generous whitespace and strong visual rhythm.

Portfolio sections do not need to use identical compositions.

Prefer layouts that feel intentionally designed around the content.

Avoid:

- unnecessary card layouts
- excessive borders
- too many rounded rectangles
- overcrowding
- repeating the exact same section structure unnecessarily
- using alignment without considering the composition
- decorative elements that compete with portfolio work
- adding visual complexity simply to make a section look different

### Centred composition

Centred composition is an established part of the portfolio's design language.

It is appropriate for:

- major section headings
- section introductions
- project titles
- selected supporting content
- compositions where symmetry creates stronger visual balance

Do not treat centred content as a problem that needs correcting.

Left-aligned or asymmetric compositions may be introduced when they improve the relationship between text, imagery and surrounding content.

Variation should be intentional rather than introduced simply to make sections different.

### Visual consistency

Do not interpret consistency as requiring every section to have the same layout.

Consistency should primarily come from:

- typography
- spacing
- colour
- scale
- container widths
- imagery treatment
- interaction behaviour
- motion
- overall visual rhythm

Individual sections can then use different compositions within that shared visual language.

---

## Homepage

The homepage currently includes:

- redesigned navigation/menu
- hero section
- featured portfolio work
- earlier work
- About content
- contact/footer areas

Featured work should receive significantly more visual emphasis than older work.

Do not automatically give every project equal prominence.

Standalone case studies should be preferred for major projects.

Older or smaller projects may remain in simpler formats where appropriate.

When modifying the homepage, consider how the change affects the overall scrolling experience rather than reviewing the section entirely in isolation.

---

## Portfolio hierarchy

Major portfolio projects currently include:

- Winetourism
- Ascenta
- Declare Cloud
- Ocado

Important projects should receive more space and visual emphasis than supporting or historical work.

Ocado-related work may include multiple pieces within a broader project story rather than requiring every piece to become its own top-level case study.

Historical work may remain in the portfolio where it demonstrates useful skills.

Do not remove work simply because it is older.

Instead, adjust its prominence if it is less representative of Noeleen's current work.

---

## Case studies

Major projects should use standalone HTML pages rather than being added as large Bootstrap modals.

Before creating or changing a case study:

1. Inspect existing standalone case-study pages.
2. Check `.agents/references/case-study-patterns.md` if it exists.
3. Identify patterns that are already working.
4. Reuse the underlying design language where appropriate.
5. Adapt the composition to the individual project.

A case study should usually communicate:

1. project context
2. challenge or objective
3. Noeleen's role
4. design and/or development work
5. important decisions or process
6. final outcome

Not every project requires all of these sections.

Do not add sections simply to satisfy a template.

Copy should remain concise.

Let imagery communicate a significant portion of the story.

Avoid generic portfolio language such as:

- "seamless experience"
- "user-centric solution"
- "innovative digital experience"

Describe what was actually designed, built, changed or improved.

---

## Template-first development workflow

Before creating or modifying any project page, review `project-template.html` and the existing shared CSS components. Treat `project-template.html` as the single source of truth for reusable project page HTML structures. Treat the shared stylesheets as the single source of truth for visual styling, typography, spacing and responsive behaviour. Always reuse existing approved components, HTML structures, CSS classes and design tokens.

1. For content-only changes, such as updating text, replacing images or adding list items, reuse the existing components without unnecessarily modifying the template.
2. When introducing a reusable component or changing an existing component's structure, implement the change in `project-template.html` and the appropriate shared stylesheet first. Use the updated template as the reference when applying the structural change to actual project pages.
3. When changing shared typography, spacing or styling, make the change centrally in the shared CSS. Verify that the template and all relevant project pages inherit it. Never introduce individual page overrides for standard components.
4. Review all affected project pages whenever a shared component changes. Preserve flexibility for individual project imagery, gallery compositions and client website previews. Ensure the template demonstrates or documents every approved reusable project component and layout variation.
5. Run automated structural validation and relevant browser-based visual checks after making changes. Do not consider the task complete if the template and actual project pages have diverged.

The shared top project navigation is `nav.case-study-top-nav` inside the hero column, immediately before the project title. It directly contains the `a.case-study-back` link to `index.html#work` and the `a.case-study-back.case-study-top-next` link labelled “Next project” with a right arrow. Keep the top Next project destination identical to the existing large bottom next-project link on each page. Use the shared flexbox and link rules in `css/projects.css` for alignment, spacing, typography and hover behaviour; retain the bottom navigation.

Place `hr.case-study-intro-divider` directly between `.case-study-meta.case-study-meta-inline` and `.case-study-stack.case-study-intro` on every main project page. Its shared rule colour and spacing come from `--color-rule` and `--space-project-meta-divider`; match the border above the bottom next-project navigation.

---

## Case-study consistency

Case studies should clearly belong to the same portfolio without becoming identical templates.

Equivalent headings should use the same hierarchy and shared classes. Preserve project-specific image composition and client branding where appropriate.

Equivalent written project content must use the same HTML structure, not merely the same stylesheet. The hero introduction uses `div.case-study-stack.case-study-intro`; the main written area uses `div.case-study-content > div.container.case-study-stack`. Each stack directly contains semantic blocks:

```html
<section class="case-study-block" aria-labelledby="project-contribution-title">
    <h2 id="project-contribution-title">My contribution <i class="fa fa-arrow-right case-study-role-arrow" aria-hidden="true"></i></h2>
    <div class="case-study-block-body">
        <p>Project copy.</p>
    </div>
</section>
```

Use this block for overview, role, contribution, achievements and tools. Omit optional blocks without adding spacer markup. Centralise vertical spacing through the shared `--space-project-*` tokens and `.case-study-stack` gap. Bootstrap rows are for genuine columns, imagery and previews, not arbitrary spacing between written blocks.

Every outer visual section between the hero and `.case-study-content` uses `.case-study-showcase-outer`. When the imagery is inside the hero, the hero itself is the outer showcase; otherwise the hero uses `.case-study-hero-has-separate-showcase`. Mark the visual frame within each outer showcase with `.case-study-showcase-content` and add `.case-study-showcase-end` only to the final outer showcase before written content. Multiple images, grids and interactive previews may keep their own internal layout and spacing. The shared `--space-project-intro-showcase` is 48px on desktop (1200px and above), 40px on tablet (768–1199px) and 32px on mobile (767px and below), measured from the last introduction block to the first visual frame. The final showcase uses `--space-project-showcase-end` (40px on desktop/tablet, 24px on mobile). The white written area keeps its independent `--space-project-outer` padding (70px/36px). `--space-project-showcase` is for spacing between separate visual showcases or gallery content, not the final showcase boundary. See the single-image, gallery and optional interactive preview examples in `project-template.html`.

After modifying a project page or shared project component, run `npm run validate:projects`, `python scripts/validate-site.py`, and the relevant browser checks. The validator and browser QA automatically discover main case-study pages from their canonical written-content markers; standalone client preview pages are excluded from standard block checks. The validator requires exactly one Project overview and one Software & Tools block, permits optional My role, My contribution and Achievements blocks in their canonical order, rejects duplicate standard blocks and duplicate IDs anywhere in the page, disallows unnecessary classes or inline styles on shared written content, and checks the outer showcase sequence and final showcase marker. `npm run qa:pages` uses a local Chrome DevTools instance on port 9222. `npm run qa:firefox` uses an isolated Firefox WebDriver BiDi instance on port 9226 and checks page structure, rendered spacing, screenshots and key interactions. Both browser checks measure the actual top and bottom written-area spacing (70px on desktop/tablet, 36px on mobile), internal block gaps (48px and 32px), computed typography for every standard paragraph and list item, and the rendered transitions from the introduction to the first visual frame and from the final visual frame through the showcase end to the first written heading. They capture dedicated showcase-transition screenshots at desktop, tablet and mobile widths and save results in the system temp folder. Compare every equivalent block, including Contribution, Achievements and Software & Tools below the fold. Checking only the first heading or paragraph is insufficient. A project page is not complete until structural and visual consistency are verified; if browser access is unavailable, report that limitation explicitly.
The Firefox workflow also runs `scripts/qa-brand-showcase-firefox.cjs` to compare the reusable Declare Cloud and Gen-Infinity brand showcase layout at desktop, tablet and mobile widths. Keep QA expectations for shared spacing tied to computed design tokens and cross-page consistency so an intentional token change does not contradict a hardcoded test value. Run `npm run qa:chromium:image-scaling` and `npm run qa:firefox:image-scaling` for standalone post-change image scaling audits; both use `--image-scaling=after`. Run `npm run qa:browser` for the complete Chromium and Firefox page, interaction, navigation, brand-showcase and image scaling workflow. Chromium needs a local Chrome DevTools instance on port 9222, and Firefox needs an isolated WebDriver BiDi instance on port 9226.

Reuse established elements such as:

- typography
- project-title treatments
- spacing rhythm
- page widths
- navigation
- image behaviour
- supporting labels
- motion patterns

Allow individual projects to vary in:

- image composition
- content order
- section layout
- background treatments
- visual pacing
- amount of supporting copy

Do not force every case study into the same sequence or image grid.

---

## Case-study imagery

Portfolio imagery should be treated as primary content.

Prefer:

- large imagery
- varied image layouts
- full-width images where appropriate
- paired images
- detail crops
- mockups when they add context
- generous breathing space around strong visual work

Do not automatically put every image inside the same card or frame.

Do not make every case study visually identical.

Reuse design language while allowing each project to have its own visual rhythm.

When choosing between additional explanatory UI and allowing a strong image to speak for itself, prefer the simpler presentation unless additional context is genuinely useful.

---

## Images and optimisation

Visual quality takes priority over file size reduction and performance scores. The user approved the supplied Photoshop WebP replacements for the Winetourism landing and tours pages (desktop and tablet) and the Ocado Campaign Banners, Email Design (Pampers and Huggies), Brandshops (Brindisa, Daylesford, Peroni and Wholegood) and Christmas Shop showcases. Use those WebP files unchanged: do not recompress, resize, sharpen or replace them with automated conversions. All remaining PNG imagery, including the Winetourism homepage thumbnail and unreplaced artwork, retains PNG protection. For suitable new photographic JPEG conversions, use WebP quality 95 by default. Use PNG or lossless WebP for detailed screenshots, typography, infographics and artwork when pixels must be preserved. Optimise protected PNGs losslessly with Oxipng level 4 or 6. Do not use colour quantisation, palette approximation, lossy compression, `--alpha` or metadata-stripping options. Preserve dimensions, bit depth, colour profiles, transparency and decoded pixels. Convert only from the highest-quality original; never recompress an existing WebP or automatically reconvert existing website imagery. Retain SVG artwork as SVG: do not rasterise, simplify, or optimise vectors without explicit instruction. Document exports without an embedded colour profile; do not assign or alter profiles without confirming the intended colour space.

For raster showcases, compare the browser's selected source, intrinsic pixels, declared dimensions, rendered size and physical pixel demand at common device pixel ratios before changing CSS. Cap standalone images at their intrinsic width with `width: auto`, `max-width: 100%`, `height: auto` and centring where the composition allows; keep intentional grid tracks, equal-height pairs, crops and interactive previews scoped to their own rules. Do not use a hardcoded CSS maximum above the source width or shrink approved artwork substantially merely to reach 2x density. Report high-DPI source shortfalls separately from CSS enlargement, and verify desktop, tablet and mobile layouts in both Chromium and Firefox with `--image-scaling=after` on the existing page QA scripts. Keep `<picture>` source dimensions accurate.

Originals belong in the adjacent private `original-assets` archive, outside this GitHub Pages repository. Copy and verify originals by hash before removing them from `img/`; never overwrite or permanently delete original archived imagery. Store newly enhanced exports in a versioned archive directory when an earlier original uses the same filename. The website must not depend on the archive. For a new JPEG-to-WebP conversion, run `scripts/archive-original-assets.py` and review the dry-run `scripts/convert-portfolio-images.ps1 -ReferencedOnly` before passing `-Apply`. The conversion script processes JPEGs only and uses the dynamic-aware asset reference list; it must not convert protected PNGs or regenerate the approved Photoshop WebPs. For lossless PNGs, use `python scripts/optimize-png-lossless.py --oxipng PATH img/path.png ...` with an official Oxipng binary; add `--archive-root PATH` when reading a versioned archive. That script only accepts PNGs still referenced by the website, restores copies from the archive, runs Oxipng at level 4 by default with transformations disabled, and keeps its output only when the file is smaller and the decoded pixels, PNG header and non-image-data chunks match the archived original. Retain the original PNG if any check fails or optimisation offers no benefit. After replacing images, audit all HTML, CSS, JavaScript, project data and preview references; safely archive and remove superseded or unused website assets once their archived hashes and lack of dependencies are verified. Before removing any image, inspect JavaScript and inline scripts for paths assembled at runtime (including filename arrays, `.src` assignments, SVG fallbacks and CSS URL changes); run `python scripts/audit-assets.py` and `python scripts/validate-site.py`, then exercise every dynamic image state in a browser and check for failed local requests. A file with no literal HTML or CSS reference is not necessarily unused. Check image quality at full resolution and confirm every reference. Keep only assets required to serve the website in `img/`, retaining uncertain assets for review.

Before adding or replacing an image, consider:

- pixel dimensions
- intended rendered size
- file size
- visual quality
- mobile usage
- whether an optimised version already exists

Avoid unnecessarily large source images.

Do not sacrifice visible quality in:

- typography inside screenshots
- UI details
- mockups
- gradients
- branding work
- fine visual details

If an image is replaced using the same source filename, ensure any corresponding WebP output is also updated where required.

Do not overwrite original design source files unless explicitly requested.

When possible, reuse the project's established image naming and folder conventions.

---

## Responsive design

Every design change must be considered for:

- desktop
- tablet
- mobile

Do not treat responsive behaviour as an afterthought.

Check:

- typography scaling
- image proportions
- menu behaviour
- section spacing
- horizontal overflow
- touch targets
- long headings
- image grids
- stacked content
- case-study layouts
- centred compositions
- asymmetric layouts

A composition that is centred on desktop may remain centred on mobile if it continues to work well.

Do not automatically convert centred content to left alignment at smaller breakpoints.

Likewise, an asymmetric desktop composition may need to become simpler or stacked on mobile.

Choose the responsive treatment that best preserves hierarchy and readability.

Avoid solving mobile problems with fragile one-off CSS hacks where a reusable responsive rule would work better.

---

## Navigation

The current navigation uses the site's established fixed-top navigation pattern with a translucent fill and compact mobile behaviour.

Preserve the current navigation structure, opacity, alignment and interaction direction unless specifically asked to redesign it.

When changing navigation:

- check desktop behaviour
- check mobile behaviour
- preserve accessibility attributes
- ensure overlay state behaves correctly
- ensure scroll/page links still work
- ensure keyboard behaviour remains usable
- avoid introducing unnecessary interaction libraries

Do not recreate another portfolio's navigation exactly, even when using it as a visual or interaction reference.

---

## Motion and animation

Motion should support the portfolio experience rather than dominate it.

Appropriate effects may include:

- subtle reveals
- restrained parallax
- natural easing
- hover transitions
- image movement
- scrolling typography
- section transitions
- subtle text animation

Avoid:

- animation on every element
- excessive delays
- distracting motion
- effects that interfere with navigation
- motion that makes the site feel slow
- unnecessary animation libraries
- directly copying another portfolio's animations

Motion should feel cohesive across the site.

Before creating a new effect, inspect existing motion patterns and reuse their timing, easing or behaviour where appropriate.

Respect `prefers-reduced-motion` where practical.

---

## Accessibility

Do not sacrifice usability for visual styling.

Maintain:

- semantic HTML
- appropriate heading hierarchy
- descriptive image alt text
- keyboard-accessible controls
- readable colour contrast
- visible interactive states
- appropriate ARIA attributes where required
- usable touch targets

Decorative elements should not introduce unnecessary screen-reader content.

Do not remove existing accessibility improvements unless replacing them with an equivalent or better implementation.

---

## CSS conventions

Prefer reusable classes and existing project patterns.

Avoid:

- unnecessary inline styles
- duplicated CSS rules
- excessive `!important`
- deeply specific selectors
- unnecessarily complex selectors
- adding a new class when an existing reusable class already solves the problem
- modifying Bootstrap source to solve project-specific styling

When introducing a new pattern, use meaningful class names based on purpose rather than appearance alone.

Prefer:

`case-study-intro`

over:

`big-left-text`

Before adding a new responsive rule, check whether an existing breakpoint or responsive pattern can be reused.

---

## JavaScript conventions

Use JavaScript only where it adds meaningful behaviour.

Prefer simple native JavaScript for new functionality unless the existing implementation requires jQuery.

Do not introduce a new JavaScript dependency for behaviour that can reasonably be implemented with existing project tools.

Preserve existing behaviour when editing shared scripts.

Check for unintended effects on:

- navigation
- scrolling
- animations
- case-study interactions
- mobile behaviour
- accessibility

Avoid creating JavaScript solutions for behaviour that can be implemented cleanly with CSS.

---

## Design system and project references

Reusable project knowledge should be stored under:

`.agents/references/`

This folder may not exist yet. If it exists, expected reference files may include:

- `design-system.md`
- `section-patterns.md`
- `case-study-patterns.md`
- `motion-patterns.md`

These files should document established project decisions and point to working implementations in the source code.

They should not contain large duplicated blocks of production code unless there is a specific reason.

Before creating a new visual pattern, check the relevant reference documentation and inspect the referenced source implementation.

---

## Reusing design patterns

Before creating a new layout, interaction or visual treatment:

1. Inspect existing implementations.
2. Check `.agents/references/` for approved patterns.
3. Identify whether an existing pattern solves all or part of the problem.
4. Reuse or adapt an established pattern where appropriate.
5. Create a new pattern only when the content or design problem genuinely requires one.

Do not blindly duplicate an existing layout.

Reuse the underlying:

- typography
- spacing
- proportions
- interaction behaviour
- visual rhythm
- responsive logic

while adapting the composition to the new content.

---

## Approved patterns

A design change should not automatically become a reusable project pattern simply because it has been implemented.

Only treat something as an approved reusable pattern when the user:

- explicitly asks for it to be reused
- uses `/remember-pattern`
- states that the treatment should become part of the design system
- clearly identifies the implementation as the preferred pattern for future work

When recording an approved pattern:

1. Inspect the final working implementation.
2. Identify which aspects are actually reusable.
3. Record the relevant files, selectors or elements.
4. Explain when the pattern should be reused.
5. Explain any important limitations or exceptions.
6. Reference the actual source implementation rather than duplicating large amounts of code.

Approval of one section does not mean every characteristic of that section becomes a global rule.

---

## Project commands

This repository may use reusable agent skills for common portfolio tasks.

Planned or supported project commands may include:

- `/polish <section>` — make restrained visual improvements without major restructuring
- `/design-review <section>` — review and improve composition, hierarchy and visual design
- `/build-section <description>` — create a new section using established site patterns
- `/build-case-study <project>` — create or extend a standalone portfolio case study
- `/mobile-check <page-or-section>` — review and fix responsive behaviour
- `/optimise-images <page-or-project>` — review portfolio imagery and optimisation
- `/remember-pattern <name>` — record an approved implementation for future reuse
- `/reuse-pattern <pattern> <target>` — adapt an approved pattern to another area
- `/check-site` — perform a broader visual, responsive, accessibility and code review
- `/commit-ready` — perform relevant checks and prepare the project for commit

Detailed command behaviour should be defined in corresponding `SKILL.md` files before a command is treated as active.

Do not invent additional behaviour for a project command when its skill defines the expected workflow.

---

## Working with user requests

When a request is visually ambiguous:

1. Inspect the existing section.
2. Inspect neighbouring sections.
3. Check established patterns.
4. Infer intent from the surrounding design.
5. Make a restrained first implementation.

Avoid changing unrelated sections.

When the user requests a small change, do not expand the task into a redesign.

When the user asks to polish something, preserve the existing concept unless there is a clear problem that prevents the requested improvement.

When the user requests experimentation or a redesign, stronger composition changes are acceptable while still respecting the established design language.

When given a screenshot or reference website, determine what principle the user is responding to rather than copying the reference literally.

---

## Visual review

Code correctness alone does not mean a design task is complete.

For visual changes, consider:

- composition
- hierarchy
- balance
- spacing
- alignment
- typography
- imagery
- relationship with neighbouring sections
- desktop presentation
- mobile presentation

If the result cannot be visually verified in the current environment, explicitly mention that browser/visual verification is still required.

For project pages, inspect or capture the written sections below the fold as well as the first viewport. Compare equivalent headings, paragraphs, lists, rendered section gaps and alignment at desktop, tablet and mobile widths.

Do not claim a design looks correct solely because the HTML and CSS are valid.

---

## Completing a change

Before considering work complete:

1. Review the changed HTML, CSS and JavaScript.
2. Check for obvious syntax errors.
3. Check desktop behaviour.
4. Check tablet behaviour where relevant.
5. Check mobile behaviour.
6. Check that neighbouring sections have not been unintentionally affected.
7. Check accessibility implications.
8. Run `npm run minify:css` after changing any source stylesheet.
9. Do not manually edit generated output.
10. Check that image paths and links are valid.
11. Summarise which files were changed and why.
12. Mention anything that still needs visual verification in a browser.
13. Run `npm run validate:projects` when project pages or shared written-content components change.

Do not commit or push changes unless explicitly requested.

---

## Scope control

Respect the scope of the user's request.

For example:

`/polish about`

should not result in:

- redesigning the navigation
- restructuring case studies
- changing global colours
- replacing the typography system
- modifying unrelated sections

If a broader change would substantially improve the result, mention it separately rather than silently expanding the task.

---

## Priority when instructions conflict

For project-level decisions, use the following priority, while still respecting higher-priority system, developer and tool instructions:

1. the user's current explicit request
2. this `AGENTS.md`
3. approved patterns under `.agents/references/`
4. the relevant `SKILL.md`
5. existing implementation conventions

If a requested change intentionally overrides an existing design rule, follow the user's current request.

If the user approves an exception for one section, do not automatically turn that exception into a global rule.
