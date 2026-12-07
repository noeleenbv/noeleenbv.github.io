# Noeleen Sisson Portfolio Website

My portfolio website showcasing various projects I have worked on.

## ✨ Overview  
This is my personal portfolio site, created to present my skills, experience, and selected projects to potential employers and collaborators. It reflects my design expertise, development skills, and the type of work I enjoy.

## 🔗 Live Demo  
[Visit the live site](https://noeleenbv.github.io)  

## Site styles

Edit `css/global.css` for shared tokens, navigation and footer; `css/home.css` for the homepage; `css/projects.css` for case studies; and `css/previews.css` for client website previews. Run `npm run minify:css` to regenerate the four `.min.css` files used by the pages. Start a new case study from `project-template.html` and reuse its shared components.

## Project data and navigation

`data/projects.json` is the source of truth for project IDs, titles, page URLs, homepage thumbnails and alt text, expertise, categories, published status and next-project destinations. The array order controls the homepage cards and Portfolio submenu. Keep featured projects before earlier projects. The `next` field controls the separate case-study sequence.

To add a project, copy `project-template.html`, fill in its content, then add an entry to `data/projects.json` with `homepage.section` set to `featured` or `earlier`. Update the relevant `next` destinations and list any standalone preview URLs in `previews`. To reorder a project, move its JSON entry. To rename one, change its data title and case-study heading; `homepage.title` may keep a shorter caption. To hide a project from the homepage and submenu, set `published` to `false` and update any published pages that point to it as their next project. Remove a data entry only when its main page is removed too.

Run `npm run generate:projects` after changing project data. Do not manually edit HTML between `BEGIN GENERATED ...` and `END GENERATED ...` markers. Use `npm run validate:projects` and `python scripts/validate-site.py` to check generated links, project structure and local paths; run the browser QA for navigation changes. `npm run build` runs generation, CSS and JavaScript minification, and structural and local-link validation. All generated links are ordinary HTML links and work on GitHub Pages without runtime JavaScript.

## Images

Original imagery is kept in the adjacent private `original-assets` folder and is not part of the published site. Run `python scripts/archive-original-assets.py` before removing originals. Preview WebP candidates with `./scripts/convert-portfolio-images.ps1 -ReferencedOnly`; add `-Apply` to convert them after reviewing the dry run. The script keeps existing WebP files untouched and uses quality 90 by default. Validate paths with `python scripts/validate-site.py`. See [the refactor and image report](docs/refactor-report.md) for the audit and conversion details.

Winetourism screenshots, its homepage thumbnail and enhanced Ocado showcase PNGs for Campaign Banners, Email Design, Brandshops and Christmas Shop are protected for full pixel quality. For detailed screenshots that need lossless PNG delivery, use the official Oxipng binary with `python scripts/optimize-png-lossless.py --oxipng PATH img/path.png ...`; pass `--archive-root PATH` for a versioned archive containing a new export beside an earlier original. The script copies archived originals into the website and retains an Oxipng result only after matching decoded pixels, metadata and dimensions; it never modifies the archive. Do not convert these protected PNGs to WebP or modify SVG files.

## 🛠️ Tech Stack  

- **Frontend:**  
  HTML, CSS, JavaScript  

- **Hosting:**  
  GitHub Pages
  
- **Libraries & Tools:**  
  - [Font Awesome](https://fontawesome.com/) – Icon toolkit  
  - [AOS (Animate On Scroll)](https://michalsnik.github.io/aos/) – Scroll-based animations  
  - [cbpAnimatedHeader.js](https://tympanus.net/codrops/2013/06/06/on-scroll-animated-header/) – Animates header visibility on scroll  
  - [SVGeezy](https://benhowdle.im/svgwithfallback/) – Automatic image fallback for browsers that don't support SVGs  
  - [smoothscroll.js](https://github.com/iamdustan/smoothscroll) – Adds smooth scrolling behavior for anchor links  

- **Build Tools / Packages:**  
  - PostCSS, Autoprefixer and CSSNano – prefix and minify the four source stylesheets

## 🌟 Features

- **Responsive Design** – Optimized for all screen sizes  
- **Scroll Animations** – Smooth transitions using AOS (Animate On Scroll)  
- **SVG Fallbacks** – Ensures compatibility for older browsers with SVGeezy  
- **Performance Optimizations** – Page-scoped minified CSS, optimised images and lazy loading where appropriate
- **Project Showcase** – Highlights real-world work including branding, UI/UX, and microsites for major brands  
- **About Me Section** – Brief personal intro with career background  
- **Skills Overview** – Summary of tools and technologies used (Figma, Photoshop, HTML/CSS/JS, etc.)  
- **Contact Info** – Easy ways for viewers to get in touch


