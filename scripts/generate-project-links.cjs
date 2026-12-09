/* Generate static project links for GitHub Pages. Use --check to detect stale HTML. */
const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '..');
const check = process.argv.includes('--check');
if (process.argv.some(argument => argument !== '--check' && argument !== process.argv[0] && argument !== process.argv[1])) {
  throw new Error('Usage: node scripts/generate-project-links.cjs [--check]');
}

const projects = JSON.parse(fs.readFileSync(path.join(root, 'data/projects.json'), 'utf8'));
const errors = [];
const html = value => String(value).replace(/[&<>"']/g, character => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[character]);
const exists = relative => fs.existsSync(path.join(root, relative));
const projectByUrl = new Map();
const ids = new Set();
const previewUrls = new Set();

if (!Array.isArray(projects) || !projects.length) errors.push('data/projects.json must contain an ordered, nonempty project array');
for (const project of Array.isArray(projects) ? projects : []) {
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(project.id || '')) errors.push(`Invalid project ID: ${project.id}`);
  if (ids.has(project.id)) errors.push(`Duplicate project ID: ${project.id}`);
  ids.add(project.id);
  if (!/^[a-z0-9-]+\.html$/.test(project.url || '')) errors.push(`${project.id}: invalid project URL`);
  if (projectByUrl.has(project.url)) errors.push(`Duplicate project URL: ${project.url}`);
  projectByUrl.set(project.url, project);
  for (const key of ['title', 'thumbnail', 'thumbnailAlt', 'expertise', 'category', 'next']) {
    if (typeof project[key] !== 'string' || !project[key].trim()) errors.push(`${project.id}: ${key} must be a nonempty string`);
  }
  if (typeof project.published !== 'boolean') errors.push(`${project.id}: published must be a boolean`);
  if (!exists(project.url)) errors.push(`${project.id}: missing page ${project.url}`);
  if (!exists(project.thumbnail || '')) errors.push(`${project.id}: missing thumbnail ${project.thumbnail}`);
  if (!project.homepage || !['featured', 'earlier'].includes(project.homepage.section)) errors.push(`${project.id}: homepage.section must be featured or earlier`);
  if (!project.homepage || typeof project.homepage.title !== 'string' || !project.homepage.title.trim()) errors.push(`${project.id}: homepage.title is required`);
  if (project.homepage && Boolean(project.homepage.imageWidth) !== Boolean(project.homepage.imageHeight)) errors.push(`${project.id}: image width and height must be provided together`);
  for (const preview of project.previews || []) {
    if (previewUrls.has(preview)) errors.push(`Duplicate preview URL: ${preview}`);
    previewUrls.add(preview);
    if (!exists(preview)) errors.push(`${project.id}: missing preview ${preview}`);
  }
}
for (const project of Array.isArray(projects) ? projects : []) {
  if (!projectByUrl.has(project.next)) errors.push(`${project.id}: next destination is not a project URL: ${project.next}`);
  if (project.published && !projectByUrl.get(project.next)?.published) errors.push(`${project.id}: next destination is unpublished: ${project.next}`);
}
let seenEarlier = false;
for (const project of Array.isArray(projects) ? projects.filter(item => item.published) : []) {
  if (project.homepage?.section === 'earlier') seenEarlier = true;
  if (seenEarlier && project.homepage?.section === 'featured') errors.push(`${project.id}: featured projects must precede earlier projects in data order`);
}

const files = fs.readdirSync(root).filter(name => name.endsWith('.html')).sort();
const sources = new Map(files.map(name => [name, fs.readFileSync(path.join(root, name), 'utf8')]));
const mainPages = files.filter(name => name !== 'project-template.html' && /\bcase-study-(?:intro|content)\b/.test(sources.get(name)));
for (const name of mainPages) if (!projectByUrl.has(name)) errors.push(`Main project page missing from data: ${name}`);
for (const project of Array.isArray(projects) ? projects : []) {
  if (!mainPages.includes(project.url)) errors.push(`${project.id}: URL is not a main case-study page: ${project.url}`);
  const source = sources.get(project.url) || '';
  const heading = source.match(/<h1>([^<]+)<\/h1>/)?.[1]?.trim();
  const expertise = source.match(/<p class="case-study-meta-item"><strong>Expertise:<\/strong>\s*([^<]+)<\/p>/)?.[1]?.trim();
  if (heading !== project.title) errors.push(`${project.id}: page h1 differs from data title`);
  if (expertise !== project.expertise) errors.push(`${project.id}: page expertise differs from project data`);
}
const navPages = files.filter(name => /<ul class="nav navbar-nav">/.test(sources.get(name)));
for (const name of ['index.html', 'project-template.html', ...mainPages, ...previewUrls]) {
  if (!navPages.includes(name)) errors.push(`Navigation page not discovered: ${name}`);
}
if (!Array.isArray(projects) || !projects.some(project => project.published)) errors.push('At least one project must be published');
if (errors.length) {
  console.error(errors.join('\n'));
  process.exit(1);
}

const published = projects.filter(project => project.published);
const byPage = new Map(projects.map(project => [project.url, project]));
for (const project of projects) for (const preview of project.previews || []) byPage.set(preview, project);
const changed = [];

function replaceRegion(source, label, page, render) {
  const expression = new RegExp('(^[ \\t]*)<!-- BEGIN ' + label + ' -->[\\s\\S]*?^[ \\t]*<!-- END ' + label + ' -->', 'm');
  const match = source.match(expression);
  if (!match) {
    errors.push(`${page}: missing generated region ${label}`);
    return source;
  }
  const indent = match[1];
  const eol = source.includes('\r\n') ? '\r\n' : '\n';
  const replacement = `${indent}<!-- BEGIN ${label} -->${eol}${render(indent, eol)}${eol}${indent}<!-- END ${label} -->`;
  if (match[0] !== replacement) {
    if (check) errors.push(`${page}: generated region ${label} is out of date`);
    else changed.push(page);
  }
  return source.replace(expression, replacement);
}

function renderNavigation(page, indent, eol) {
  const active = byPage.get(page);
  const workHref = page === 'index.html' ? '#work' : 'index.html#work';
  const scrollClass = page === 'index.html' ? ' class="page-scroll"' : '';
  const lines = [
    `${indent}<li class="portfolio-menu">`,
    `${indent}    <div class="portfolio-menu-heading">`,
    `${indent}        <a${scrollClass} href="${workHref}">Portfolio</a>`,
    `${indent}        <button class="portfolio-submenu-toggle" type="button" aria-expanded="false" aria-controls="portfolio-project-links" aria-label="Show portfolio projects"><span class="portfolio-chevron" aria-hidden="true"></span></button>`,
    `${indent}    </div>`,
    `${indent}    <ul class="portfolio-submenu" id="portfolio-project-links" aria-label="Projects">`,
    `${indent}        <li><a${scrollClass} href="${workHref}">View all projects</a></li>`
  ];
  for (const project of published) {
    const current = active?.id === project.id ? ' aria-current="page"' : '';
    lines.push(`${indent}        <li><a href="${html(project.url)}"${current}>${html(project.title)}</a></li>`);
  }
  lines.push(`${indent}    </ul>`, `${indent}</li>`);
  return lines.join(eol);
}

function renderCard(project, position, section, indent, eol) {
  const home = project.homepage;
  const featured = section === 'featured';
  const wrapper = featured ? 'col-md-6 portfolio-item featured-work-item' : 'col-md-4 col-sm-6 portfolio-item';
  const delay = featured ? 200 + position * 50 : 200 + position * 100;
  const imageClass = `img-responsive${home.imageClass ? ' ' + html(home.imageClass) : ''}`;
  const dimensions = home.imageWidth && home.imageHeight ? ` width="${home.imageWidth}" height="${home.imageHeight}"` : '';
  const loading = featured ? '' : ' loading="lazy"';
  const muted = home.captionMuted === false ? '' : ' class="text-muted"';
  return [
    `${indent}<!-- ${html(project.title)} -->`,
    `${indent}<div class="${wrapper}" data-aos="fade-up" data-aos-delay="${delay}">`,
    `${indent}    <a href="${html(project.url)}" class="portfolio-link">`,
    `${indent}        <div class="portfolio-hover">`,
    `${indent}            <div class="portfolio-hover-content">`,
    `${indent}                <span>View Work</span>`,
    `${indent}            </div>`,
    `${indent}        </div>`,
    `${indent}        <img src="${html(project.thumbnail)}" class="${imageClass}"${dimensions} alt="${html(project.thumbnailAlt)}"${loading}>`,
    `${indent}    </a>`,
    `${indent}    <a href="${html(project.url)}" class="portfolio-caption">`,
    `${indent}        <h4>${html(home.title || project.title)}</h4>`,
    `${indent}        <p${muted}>${html(project.category)}</p>`,
    `${indent}    </a>`,
    `${indent}</div>`
  ].join(eol);
}

function renderCards(section, indent, eol) {
  return published.filter(project => project.homepage.section === section)
    .map((project, index) => renderCard(project, index, section, indent, eol)).join(eol + eol);
}

for (const page of navPages) {
  sources.set(page, replaceRegion(sources.get(page), 'GENERATED PROJECT NAVIGATION', page,
    (indent, eol) => renderNavigation(page, indent, eol)));
}
for (const page of [...mainPages, 'project-template.html']) {
  const current = page === 'project-template.html' ? published[0] : byPage.get(page);
  const next = projectByUrl.get(current.next);
  sources.set(page, replaceRegion(sources.get(page), 'GENERATED NEXT PROJECT TOP', page,
    indent => `${indent}<a class="case-study-back case-study-top-next" href="${html(next.url)}">Next project <i class="fa fa-arrow-right" aria-hidden="true"></i></a>`));
  sources.set(page, replaceRegion(sources.get(page), 'GENERATED NEXT PROJECT BOTTOM', page,
    indent => `${indent}<a class="case-study-next-link" href="${html(next.url)}"><strong>${html(next.title)}</strong><i class="fa fa-arrow-right case-study-next-arrow" aria-hidden="true"></i></a>`));
}
sources.set('index.html', replaceRegion(sources.get('index.html'), 'GENERATED FEATURED PROJECTS', 'index.html',
  (indent, eol) => renderCards('featured', indent, eol)));
sources.set('index.html', replaceRegion(sources.get('index.html'), 'GENERATED EARLIER PROJECTS', 'index.html',
  (indent, eol) => renderCards('earlier', indent, eol)));

if (errors.length) {
  console.error(errors.join('\n'));
  process.exit(1);
}
if (!check) {
  for (const [name, next] of sources) {
    const file = path.join(root, name);
    if (fs.readFileSync(file, 'utf8') !== next) fs.writeFileSync(file, next, 'utf8');
  }
}
console.log(check ? `Project links current across ${navPages.length} navigation pages.` : `Generated project links across ${navPages.length} navigation pages; ${new Set(changed).size} pages changed.`);
