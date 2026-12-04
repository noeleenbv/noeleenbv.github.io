# Noeleen Sisson Portfolio Website

My portfolio website showcasing various projects I have worked on.

## ✨ Overview  
This is my personal portfolio site, created to present my skills, experience, and selected projects to potential employers and collaborators. It reflects my design expertise, development skills, and the type of work I enjoy.

## 🔗 Live Demo  
[Visit the live site](https://noeleenbv.github.io)  

## Site styles

Edit `css/global.css` for shared tokens, navigation and footer; `css/home.css` for the homepage; `css/projects.css` for case studies; and `css/previews.css` for client website previews. Run `npm run minify:css` to regenerate the four `.min.css` files used by the pages. Start a new case study from `project-template.html` and reuse its shared components.

## Images

Original imagery is kept in the adjacent private `original-assets` folder and is not part of the published site. Run `python scripts/archive-original-assets.py` before removing originals. Preview WebP candidates with `./scripts/convert-portfolio-images.ps1 -ReferencedOnly`; add `-Apply` to convert them after reviewing the dry run. The script keeps existing WebP files untouched and uses quality 90 by default. Validate paths with `python scripts/validate-site.py`. See [the refactor and image report](docs/refactor-report.md) for the audit and conversion details.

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


