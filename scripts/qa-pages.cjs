/* Run with local Chrome DevTools on port 9222; output is written to the system temp folder. */
const fs = require('fs');
const path = require('path');
const os = require('os');
const projectData = require('../data/projects.json');

function discoverPages(rootDir = process.cwd()) {
  const htmlPages = fs.readdirSync(rootDir, { withFileTypes: true })
    .filter(entry => entry.isFile() && entry.name.endsWith('.html'))
    .map(entry => path.basename(entry.name, '.html')).sort();
  const projects = htmlPages.filter(page => /<[a-z][\w-]*\b[^>]*\bclass\s*=\s*["'][^"']*\bcase-study-(?:intro|content)\b/.test(fs.readFileSync(path.join(rootDir, `${page}.html`), 'utf8')));
  return { projects, otherPages: htmlPages.filter(page => !projects.includes(page)) };
}
const { projects, otherPages } = discoverPages();
const widths = [1920, 1440, 1200, 1199, 1024, 901, 900, 835, 834, 768, 767, 576, 575, 390];
const outputDir = path.join(os.tmpdir(), 'portfolio-qa', 'project-structure');
const wait = ms => new Promise(resolve => setTimeout(resolve, ms));
const round = number => Math.round(number * 100) / 100;

function probe() {
  return (async () => {
    if (document.readyState !== 'complete') await new Promise(resolve => addEventListener('load', resolve, { once: true }));
    await document.fonts.ready;
    await new Promise(requestAnimationFrame);
    const box = element => {
      const rect = element.getBoundingClientRect();
      return { x: rect.x, y: rect.y, width: rect.width, height: rect.height, bottom: rect.bottom, top: rect.top };
    };
    const style = element => {
      if (!element) return null;
      const css = getComputedStyle(element);
      return Object.fromEntries(['fontFamily', 'fontSize', 'fontWeight', 'lineHeight', 'letterSpacing', 'color', 'marginTop', 'marginBottom', 'paddingTop', 'paddingBottom', 'paddingLeft', 'paddingRight'].map(key => [key, css[key]]));
    };
    const outer = document.querySelector('.case-study-content');
    const contentStack = outer?.querySelector(':scope > .container.case-study-stack');
    const contentBlocks = contentStack ? [...contentStack.children].filter(child => child.classList.contains('case-study-block')) : [];
    const outerBox = outer ? box(outer) : null;
    const outerStyle = outer ? getComputedStyle(outer) : null;
    const outerSpacing = outerBox && contentBlocks.length ? {
      top: box(contentBlocks[0]).top - outerBox.top,
      bottom: outerBox.bottom - box(contentBlocks.at(-1)).bottom,
      paddingTop: parseFloat(outerStyle.paddingTop),
      paddingBottom: parseFloat(outerStyle.paddingBottom)
    } : null;
    const main = document.querySelector('main.case-study-main');
    const projectMenu = document.querySelector('.portfolio-menu');
    const projectSubmenu = projectMenu?.querySelector('.portfolio-submenu');
    const projectToggle = projectMenu?.querySelector('.portfolio-submenu-toggle');
    const projectNavigation = projectSubmenu && projectToggle ? {
      links: [...projectSubmenu.querySelectorAll('a')].map(link => ({ href: link.getAttribute('href'), text: link.textContent.trim(), current: link.getAttribute('aria-current') })),
      expanded: projectToggle.getAttribute('aria-expanded'),
      controls: projectToggle.getAttribute('aria-controls'),
      submenuId: projectSubmenu.id,
      display: getComputedStyle(projectSubmenu).display
    } : null;
    const hero = main?.querySelector(':scope > .case-study-hero');
    const topNav = hero?.querySelector('.case-study-top-nav');
    const topBack = topNav?.querySelector(':scope > .case-study-back:not(.case-study-top-next)');
    const topNext = topNav?.querySelector(':scope > .case-study-top-next');
    const projectTitle = hero?.querySelector('h1');
    const topNavigation = topNav && topBack && topNext && projectTitle ? {
      box: box(topNav), back: box(topBack), next: box(topNext), title: box(projectTitle),
      column: box(topNav.parentElement),
      columnPaddingLeft: parseFloat(getComputedStyle(topNav.parentElement).paddingLeft),
      columnPaddingRight: parseFloat(getComputedStyle(topNav.parentElement).paddingRight),
      backStyle: style(topBack), nextStyle: style(topNext),
      backArrowStyle: style(topBack.querySelector('i')), nextArrowStyle: style(topNext.querySelector('i')),
      display: getComputedStyle(topNav).display,
      direction: getComputedStyle(topNav).flexDirection,
      marginBottom: parseFloat(getComputedStyle(topNav).marginBottom),
      backHref: topBack.getAttribute('href'),
      nextHref: topNext.getAttribute('href'),
      bottomHref: main?.querySelector('.case-study-next-link')?.getAttribute('href')
    } : null;
    const meta = hero?.querySelector('.case-study-meta-inline');
    const divider = hero?.querySelector('.case-study-intro-divider');
    const overview = hero?.querySelector('.case-study-intro .case-study-block > h2');
    const bottomNav = main?.querySelector('.case-study-next-nav');
    const introDivider = meta && divider && overview && bottomNav ? {
      meta: box(meta), line: box(divider), overview: box(overview),
      column: box(divider.parentElement),
      columnPaddingLeft: parseFloat(getComputedStyle(divider.parentElement).paddingLeft),
      columnPaddingRight: parseFloat(getComputedStyle(divider.parentElement).paddingRight),
      border: Object.fromEntries(['borderTopWidth', 'borderTopStyle', 'borderTopColor'].map(key => [key, getComputedStyle(divider)[key]])),
      bottomBorder: Object.fromEntries(['borderTopWidth', 'borderTopStyle', 'borderTopColor'].map(key => [key, getComputedStyle(bottomNav)[key]]))
    } : null;
    const introEnd = hero?.querySelector('.case-study-intro > .case-study-block:last-child');
    const firstShowcaseContent = main?.querySelector('.case-study-showcase-content');
    const lastShowcaseOuter = outer?.previousElementSibling;
    const lastShowcaseContent = lastShowcaseOuter?.querySelectorAll('.case-study-showcase-content');
    const finalContent = lastShowcaseContent?.[lastShowcaseContent.length - 1];
    const firstWrittenHeading = outer?.querySelector('.case-study-block > h2');
    const showcaseTransition = introEnd && firstShowcaseContent && lastShowcaseOuter && finalContent && firstWrittenHeading ? {
      introToFirst: box(firstShowcaseContent).top - box(introEnd).bottom,
      finalContentToEnd: box(lastShowcaseOuter).bottom - box(finalContent).bottom,
      endToWritten: box(outer).top - box(lastShowcaseOuter).bottom,
      writtenToHeading: box(firstWrittenHeading).top - box(outer).top,
      finalContentToHeading: box(firstWrittenHeading).top - box(finalContent).bottom,
      firstOuterClass: firstShowcaseContent.closest('.case-study-showcase-outer')?.className || null,
      finalOuterClass: lastShowcaseOuter.className,
      screenshot: {
        x: 0,
        y: Math.max(0, Math.floor(box(finalContent).bottom + scrollY - 120)),
        width: innerWidth,
        height: Math.ceil(box(firstWrittenHeading).bottom + scrollY + 100) - Math.max(0, Math.floor(box(finalContent).bottom + scrollY - 120))
      }
    } : null;
    const blocks = [...document.querySelectorAll('.case-study-stack > .case-study-block')].map(block => {
      const heading = block.querySelector(':scope > h2');
      const body = block.querySelector(':scope > .case-study-block-body');
      const first = body.firstElementChild;
      const paragraphs = [...body.querySelectorAll(':scope > p')];
      const listItems = [...body.querySelectorAll(':scope > ul > li, :scope > ol > li')];
      const previous = block.previousElementSibling;
      const headingBox = box(heading);
      const blockBox = box(block);
      const screenshotX = Math.max(0, Math.floor(blockBox.x - 12));
      return {
        section: heading.textContent.trim(),
        location: block.closest('.case-study-hero') ? 'intro' : 'content',
        structure: `${block.tagName.toLowerCase()}.${block.className} > ${heading.tagName.toLowerCase()} + ${body.tagName.toLowerCase()}.${body.className}`,
        heading: { style: style(heading), box: headingBox },
        body: { style: style(body), box: box(body) },
        paragraphs: [...body.querySelectorAll('p')].map(style),
        listItems: [...body.querySelectorAll('li')].map(style),
        bold: style(body.querySelector('strong')),
        block: { style: style(block), box: blockBox },
        headingToContent: box(first).top - headingBox.bottom,
        paragraphGaps: paragraphs.slice(1).map((item, index) => box(item).top - box(paragraphs[index]).bottom),
        listItemGaps: listItems.slice(1).map((item, index) => box(item).top - box(listItems[index]).bottom),
        precedingContentToHeading: previous ? headingBox.top - box(previous).bottom : null,
        stackGap: getComputedStyle(block.parentElement).rowGap,
        screenshot: { x: screenshotX, y: Math.max(0, Math.floor(blockBox.y + scrollY - 12)), width: Math.min(innerWidth - screenshotX, Math.ceil(blockBox.width + 24)), height: Math.ceil(blockBox.height + 24) }
      };
    });
    return {
      width: innerWidth,
      scrollWidth: document.documentElement.scrollWidth,
      pageHeight: document.documentElement.scrollHeight,
      brokenImages: [...document.images].filter(image => image.complete && image.naturalWidth === 0).map(image => image.currentSrc || image.src),
      winetourismImages: [...document.querySelectorAll('.winetourism-showcase img')].map(image => {
        const desktop = image.parentElement.querySelector('source');
        const selected = image.currentSrc.endsWith('-desktop.webp') ? desktop : image;
        return { source: image.currentSrc, naturalWidth: image.naturalWidth, naturalHeight: image.naturalHeight,
          declaredWidth: Number(selected?.getAttribute('width')), declaredHeight: Number(selected?.getAttribute('height')),
          renderedWidth: image.getBoundingClientRect().width };
      }),
      winetourismThumbnail: (() => {
        const image = document.querySelector('#work img[src="img/portfolio/winetourism-thumbnail-preview.png"]');
        return image ? { source: image.currentSrc, naturalWidth: image.naturalWidth, naturalHeight: image.naturalHeight,
          renderedWidth: image.getBoundingClientRect().width } : null;
      })(),
      ocadoBannerImage: (() => {
        const image = document.querySelector('.ocado-campaign-banners-page .case-study-image-group img');
        return image ? { source: image.currentSrc, naturalWidth: image.naturalWidth, naturalHeight: image.naturalHeight,
          renderedWidth: image.getBoundingClientRect().width,
          declaredWidth: Number(image.getAttribute('width')), declaredHeight: Number(image.getAttribute('height')) } : null;
      })(),
      ocadoBrandshopsImages: [...document.querySelectorAll('.case-study-image-grid[data-brandshops-gallery] img')].map(image => ({
        source: image.currentSrc, naturalWidth: image.naturalWidth, naturalHeight: image.naturalHeight,
        renderedWidth: image.getBoundingClientRect().width
      })),
      ocadoEmailImages: [...document.querySelectorAll('.ocado-email-preview-grid img')].map(image => ({
        source: image.currentSrc, naturalWidth: image.naturalWidth, naturalHeight: image.naturalHeight,
        declaredWidth: Number(image.getAttribute('width')), declaredHeight: Number(image.getAttribute('height')),
        loading: image.dataset.qaOriginalLoading ?? image.getAttribute('loading')
      })),
      ocadoChristmasImage: (() => {
        const image = document.querySelector('img[src="img/portfolio/christmas-preview.webp"]');
        return image ? { source: image.currentSrc, naturalWidth: image.naturalWidth, naturalHeight: image.naturalHeight,
          declaredWidth: Number(image.getAttribute('width')), declaredHeight: Number(image.getAttribute('height')),
          loading: image.dataset.qaOriginalLoading ?? image.getAttribute('loading') } : null;
      })(),
      unloadedStyles: [...document.querySelectorAll('link[rel=stylesheet]')].filter(link => link.href.startsWith('file:') && !link.sheet).map(link => link.href),
      fonts: [...document.fonts].filter(face => /Geist|Montserrat|Roboto Slab/.test(face.family)).map(face => ({ family: face.family, status: face.status })),
      tokens: Object.fromEntries(['--space-project-outer', '--space-project-block', '--space-project-meta-divider', '--space-project-paragraph', '--space-project-list-item', '--space-project-intro-showcase', '--space-project-showcase-end'].map(name => [name, parseFloat(getComputedStyle(document.body).getPropertyValue(name))])),
      outerSpacing,
      projectNavigation,
      topNavigation,
      introDivider,
      showcaseTransition,
      blocks
    };
  })();
}

function compare(actual, expected, label, context, failures, pixels = false) {
  if (actual == null || expected == null) return;
  const different = pixels ? !Number.isFinite(actual) || !Number.isFinite(expected) || Math.abs(actual - expected) > 1 : actual !== expected;
  if (different) failures.push(`${context}: ${label}: ${JSON.stringify(actual)} vs ${JSON.stringify(expected)}`);
}

function check(results) {
  const failures = [];
  const reference = new Map();
  const tokenReference = new Map();
  const published = projectData.filter(project => project.published);
  if (!projects.length) failures.push('No main case-study pages discovered');
  for (const result of results) {
    const context = `${result.page}@${result.targetWidth}`;
    if (result.scrollWidth > result.width + 1) failures.push(`${context}: ${result.scrollWidth}px horizontal overflow`);
    if (result.brokenImages.length) failures.push(`${context}: ${result.brokenImages.length} broken loaded images`);
    if (result.unloadedStyles.length) failures.push(`${context}: ${result.unloadedStyles.length} unloaded local stylesheets`);
    if (result.page === 'index') {
      const image = result.winetourismThumbnail;
      if (!image) failures.push(`${context}: Winetourism PNG thumbnail missing`);
      else {
        compare(image.naturalWidth, 1280, 'Winetourism thumbnail intrinsic width', context, failures);
        compare(image.naturalHeight, 747, 'Winetourism thumbnail intrinsic height', context, failures);
        if (image.renderedWidth > image.naturalWidth + 1) failures.push(`${context}: Winetourism thumbnail is upscaled`);
      }
    }
    if (result.page === 'winetourism' && [4096, 1440, 768, 390].includes(result.targetWidth)) {
      const version = result.targetWidth >= 835 ? 'desktop' : 'tablet';
      for (const [index, name] of ['landing-page', 'tours-page'].entries()) {
        const image = result.winetourismImages[index];
        if (!image) { failures.push(`${context}: ${name} image missing`); continue; }
        if (!image.source.endsWith(`/winetourism-site/${name}-${version}.webp`)) failures.push(`${context}: wrong ${name} WebP source: ${image.source}`);
        if (!image.declaredWidth || !image.declaredHeight) failures.push(`${context}: ${name} WebP dimensions are not declared`);
        compare(image.naturalWidth, image.declaredWidth, `${name} WebP intrinsic width`, context, failures);
        compare(image.naturalHeight, image.declaredHeight, `${name} WebP intrinsic height`, context, failures);
        if (image.renderedWidth > image.naturalWidth + 1) failures.push(`${context}: ${name} WebP is upscaled`);
      }
    }
    if (result.page === 'ocado-campaign-banners' && [1440, 768, 390].includes(result.targetWidth)) {
      const image = result.ocadoBannerImage;
      if (!image || !image.source.endsWith('/img/portfolio/ocado-banners-preview.webp')) failures.push(`${context}: Ocado banner WebP is missing`);
      else {
        compare(image.naturalWidth, 2844, 'Ocado banner WebP intrinsic width', context, failures);
        compare(image.naturalHeight, 9308, 'Ocado banner WebP intrinsic height', context, failures);
        compare(image.declaredWidth, 2844, 'Ocado banner WebP declared width', context, failures);
        compare(image.declaredHeight, 9308, 'Ocado banner WebP declared height', context, failures);
        if (image.renderedWidth > image.naturalWidth + 1) failures.push(`${context}: Ocado banner WebP is upscaled`);
      }
    }
    if (result.page === 'ocado-brandshops' && [1440, 768, 390].includes(result.targetWidth)) {
      const expectedImages = [['brindisa', 4281], ['daylesford', 4299], ['peroni', 4724], ['wholegood', 4306]];
      compare(result.ocadoBrandshopsImages.length, expectedImages.length, 'Brandshops image count', context, failures);
      for (const [index, [name, height]] of expectedImages.entries()) {
        const image = result.ocadoBrandshopsImages[index];
        if (!image || !image.source.endsWith(`/img/portfolio/${name}-preview.webp`)) failures.push(`${context}: ${name} WebP is missing`);
        else {
          compare(image.naturalWidth, 1825, `${name} WebP intrinsic width`, context, failures);
          compare(image.naturalHeight, height, `${name} WebP intrinsic height`, context, failures);
          if (image.renderedWidth > image.naturalWidth + 1) failures.push(`${context}: ${name} WebP is upscaled`);
        }
      }
    }
    if (result.page === 'ocado-email-design' && [1440, 768, 390].includes(result.targetWidth)) {
      const expected = [['ocado-email-pampers-preview', 1559, 4267], ['ocado-email-huggies-preview', 1806, 2719]];
      compare(result.ocadoEmailImages.length, expected.length, 'Email showcase image count', context, failures);
      for (const [index, [name, width, height]] of expected.entries()) {
        const image = result.ocadoEmailImages[index];
        if (!image || !image.source.endsWith(`/img/portfolio/${name}.webp`)) { failures.push(`${context}: ${name} WebP is missing`); continue; }
        compare(image.naturalWidth, width, `${name} intrinsic width`, context, failures);
        compare(image.naturalHeight, height, `${name} intrinsic height`, context, failures);
        compare(image.declaredWidth, width, `${name} declared width`, context, failures);
        compare(image.declaredHeight, height, `${name} declared height`, context, failures);
        compare(image.loading, 'lazy', `${name} loading`, context, failures);
      }
    }
    if (result.page === 'ocado-christmas-shop' && [1440, 768, 390].includes(result.targetWidth)) {
      const image = result.ocadoChristmasImage;
      if (!image || !image.source.endsWith('/img/portfolio/christmas-preview.webp')) failures.push(`${context}: Christmas showcase WebP is missing`);
      else {
        compare(image.naturalWidth, 2844, 'Christmas showcase intrinsic width', context, failures);
        compare(image.naturalHeight, 6446, 'Christmas showcase intrinsic height', context, failures);
        compare(image.declaredWidth, 2844, 'Christmas showcase declared width', context, failures);
        compare(image.declaredHeight, 6446, 'Christmas showcase declared height', context, failures);
        compare(image.loading, 'lazy', 'Christmas showcase loading', context, failures);
      }
    }
    if (!result.projectNavigation) failures.push(`${context}: Portfolio submenu is missing`);
    else {
      const nav = result.projectNavigation;
      const expectedLinks = [{ href: result.page === 'index' ? '#work' : 'index.html#work', text: 'View all projects', current: null },
        ...published.map(project => ({ href: project.url, text: project.title, current: (project.url === `${result.page}.html` || project.previews?.includes(`${result.page}.html`)) ? 'page' : null }))];
      compare(JSON.stringify(nav.links), JSON.stringify(expectedLinks), 'Portfolio submenu links and active state', context, failures);
      compare(nav.expanded, 'false', 'initial Portfolio submenu state', context, failures);
      compare(nav.controls, nav.submenuId, 'Portfolio submenu control target', context, failures);
      compare(nav.display, 'none', 'initial Portfolio submenu visibility', context, failures);
    }
    if (!projects.includes(result.page)) continue;
    if (!result.blocks.length) failures.push(`${context}: no canonical written blocks`);
    const expectedOuter = result.tokens['--space-project-outer'];
    const expectedBlock = result.tokens['--space-project-block'];
    const expectedIntroShowcase = result.tokens['--space-project-intro-showcase'];
    const expectedShowcaseEnd = result.tokens['--space-project-showcase-end'];
    if (!tokenReference.has(result.targetWidth)) tokenReference.set(result.targetWidth, result.tokens);
    else for (const [name, value] of Object.entries(tokenReference.get(result.targetWidth))) {
      compare(result.tokens[name], value, `${name} across project pages`, context, failures, true);
    }
    if (!result.introDivider) failures.push(`${context}: metadata divider could not be measured`);
    else {
      const divider = result.introDivider;
      compare(divider.line.top - divider.meta.bottom, result.tokens['--space-project-meta-divider'], 'metadata to divider spacing', context, failures, true);
      compare(divider.overview.top - divider.line.bottom, result.tokens['--space-project-meta-divider'], 'divider to overview spacing', context, failures, true);
      compare(divider.line.x, divider.column.x + divider.columnPaddingLeft, 'divider left content boundary', context, failures, true);
      compare(divider.line.x + divider.line.width, divider.column.x + divider.column.width - divider.columnPaddingRight, 'divider right content boundary', context, failures, true);
      for (const property of ['borderTopWidth', 'borderTopStyle', 'borderTopColor']) {
        compare(divider.border[property], divider.bottomBorder[property], `divider ${property}`, context, failures);
      }
    }
    if (!result.topNavigation) failures.push(`${context}: top project navigation could not be measured`);
    else {
      const nav = result.topNavigation;
      compare(nav.display, 'flex', 'top navigation display', context, failures);
      compare(nav.direction, 'row', 'top navigation direction', context, failures);
      compare(nav.back.top, nav.next.top, 'top link vertical alignment', context, failures, true);
      if (nav.back.x + nav.back.width > nav.next.x + 1) failures.push(`${context}: top links overlap`);
      compare(nav.back.x + parseFloat(nav.backStyle.paddingLeft), nav.column.x + nav.columnPaddingLeft, 'Back to work content boundary', context, failures, true);
      compare(nav.next.x + nav.next.width - parseFloat(nav.nextStyle.paddingRight), nav.column.x + nav.column.width - nav.columnPaddingRight, 'Next project content boundary', context, failures, true);
      compare(nav.title.top - nav.box.bottom, nav.marginBottom, 'top navigation to title spacing', context, failures, true);
      compare(nav.nextHref, nav.bottomHref, 'top and bottom next destination', context, failures);
      for (const property of ['fontFamily', 'fontSize', 'fontWeight', 'color']) {
        compare(nav.nextStyle[property], nav.backStyle[property], `top link ${property}`, context, failures);
        compare(nav.nextArrowStyle[property], nav.backArrowStyle[property], `top arrow ${property}`, context, failures);
      }
    }
    if (!result.outerSpacing) failures.push(`${context}: outer content spacing could not be measured`);
    else {
      compare(result.outerSpacing.top, expectedOuter, 'outer top spacing', context, failures, true);
      compare(result.outerSpacing.bottom, expectedOuter, 'outer bottom spacing', context, failures, true);
      compare(result.outerSpacing.paddingTop, expectedOuter, 'outer top padding', context, failures, true);
      compare(result.outerSpacing.paddingBottom, expectedOuter, 'outer bottom padding', context, failures, true);
    }
    if (!result.showcaseTransition) failures.push(`${context}: showcase transition could not be measured`);
    else {
      const transition = result.showcaseTransition;
      if (!transition.firstOuterClass?.split(' ').includes('case-study-showcase-outer')) failures.push(`${context}: first visual content lacks a shared outer showcase`);
      if (!transition.finalOuterClass?.split(' ').includes('case-study-showcase-end')) failures.push(`${context}: final showcase lacks the shared end class`);
      compare(transition.introToFirst, result.tokens['--space-project-intro-showcase'], 'introduction to first showcase', context, failures, true);
      compare(transition.finalContentToEnd, expectedShowcaseEnd, 'final visual content to showcase end', context, failures, true);
      compare(transition.endToWritten, 0, 'showcase end to written content', context, failures, true);
      compare(transition.writtenToHeading, expectedOuter, 'written content start to first heading', context, failures, true);
      compare(transition.finalContentToHeading, expectedShowcaseEnd + expectedOuter, 'final visual content to first heading', context, failures, true);
    }
    if (result.fonts.some(face => face.status === 'error')) failures.push(`${context}: font loading failure`);
    for (const family of ['Geist', 'Montserrat', 'Roboto Slab']) if (!result.fonts.some(face => face.family.includes(family) && face.status === 'loaded')) failures.push(`${context}: ${family} did not load`);
    if (!reference.has(result.targetWidth)) reference.set(result.targetWidth, result.blocks[0]);
    const expected = reference.get(result.targetWidth);
    for (const block of result.blocks) {
      const here = `${context} ${block.section}`;
      compare(block.structure, expected.structure, 'HTML structure', here, failures);
      compare(parseFloat(block.stackGap), parseFloat(expected.stackGap), 'section gap across pages', here, failures, true);
      compare(parseFloat(block.stackGap), expectedBlock, 'section gap token', here, failures, true);
      for (const property of ['fontFamily', 'fontSize', 'fontWeight', 'lineHeight', 'letterSpacing', 'color']) {
        compare(block.heading.style[property], expected.heading.style[property], `heading ${property}`, here, failures);
        compare(block.body.style[property], expected.body.style[property], `body ${property}`, here, failures);
        for (const [kind, styles] of [['paragraph', block.paragraphs], ['list item', block.listItems]]) {
          styles.forEach((copy, index) => compare(copy[property], block.body.style[property], `${kind} ${index + 1} ${property}`, here, failures));
        }
      }
      compare(block.body.box.x, expected.body.box.x, 'horizontal alignment', here, failures, true);
      compare(block.body.box.width, expected.body.box.width, 'content width', here, failures, true);
      compare(block.headingToContent, expected.headingToContent, 'heading-to-content gap', here, failures, true);
      compare(block.headingToContent, parseFloat(block.body.style.marginTop), 'heading-to-content token', here, failures, true);
      for (const property of ['marginTop', 'marginBottom', 'paddingTop', 'paddingBottom', 'paddingLeft', 'paddingRight']) {
        compare(block.heading.style[property], expected.heading.style[property], `heading ${property}`, here, failures);
        compare(block.body.style[property], expected.body.style[property], `body ${property}`, here, failures);
        compare(block.block.style[property], expected.block.style[property], `section ${property}`, here, failures);
      }
      if (block.precedingContentToHeading != null) compare(block.precedingContentToHeading, parseFloat(block.stackGap), 'adjacent-block gap', here, failures, true);
      for (const gap of block.paragraphGaps) compare(gap, result.tokens['--space-project-paragraph'], 'paragraph gap', here, failures, true);
      for (const gap of block.listItemGaps) compare(gap, result.tokens['--space-project-list-item'], 'list-item gap', here, failures, true);
      if (block.bold && Number(block.bold.fontWeight) < 600) failures.push(`${here}: bold text weight ${block.bold.fontWeight}`);
    }
  }
  return failures;
}

async function main() {
  let tab;
  try { tab = await (await fetch('http://127.0.0.1:9222/json/new?about:blank', { method: 'PUT' })).json(); }
  catch (error) { throw new Error(`Chrome DevTools port 9222 unavailable: ${error.message}`); }
  const socket = new WebSocket(tab.webSocketDebuggerUrl);
  await new Promise((resolve, reject) => { socket.addEventListener('open', resolve, { once: true }); socket.addEventListener('error', reject, { once: true }); });
  let id = 0;
  const pending = new Map();
  socket.addEventListener('close', () => {
    for (const [key, [resolve, reject, timer]] of pending) {
      clearTimeout(timer);
      reject(new Error(`Chrome DevTools connection closed during command ${key}`));
    }
    pending.clear();
  });
  socket.addEventListener('message', event => {
    const message = JSON.parse(event.data);
    if (message.id && pending.has(message.id)) {
      const [resolve, reject, timer] = pending.get(message.id);
      clearTimeout(timer);
      pending.delete(message.id);
      message.error ? reject(new Error(message.error.message)) : resolve(message.result);
    }
  });
  const call = (method, params = {}) => new Promise((resolve, reject) => {
    const key = ++id;
    const timer = setTimeout(() => { pending.delete(key); reject(new Error(`${method} timed out`)); }, 60000);
    pending.set(key, [resolve, reject, timer]);
    socket.send(JSON.stringify({ id: key, method, params }));
  });
  await call('Page.enable');
  await call('Runtime.enable');
  fs.mkdirSync(outputDir, { recursive: true });
  const results = [];
  const screenshotFailures = [];
  for (const page of [...projects, ...otherPages]) for (const width of projects.includes(page) ? widths : [1920, 1440, 1024, 768, 390]) {
    console.log(`Checking ${page}@${width}`);
    await call('Emulation.setDeviceMetricsOverride', { width, height: 900, deviceScaleFactor: 1, mobile: width === 390 });
    const url = 'file:///' + path.join(process.cwd(), page + '.html').replace(/\\/g, '/');
    await call('Page.navigate', { url });
    for (let attempt = 0; attempt < 100; attempt++) {
      const state = await call('Runtime.evaluate', { expression: `location.pathname.endsWith('/${page}.html')`, returnByValue: true });
      if (state.result.value) break;
      if (attempt === 99) throw new Error(`${page}@${width}: navigation timed out`);
      await wait(50);
    }
    if (['winetourism', 'ocado-brandshops', 'ocado-email-design', 'ocado-campaign-banners', 'ocado-christmas-shop'].includes(page) && [1440, 768, 390].includes(width)) {
      await call('Runtime.evaluate', {
        expression: `(async () => { await Promise.all([...document.querySelectorAll('.case-study-showcase-content img')].map(async image => {
          image.dataset.qaOriginalLoading = image.getAttribute('loading') || '';
          image.loading = 'eager';
          try { await image.decode(); } catch { /* The broken image check reports failures. */ }
        })); return true; })()`,
        awaitPromise: true, returnByValue: true
      });
    }
    const evaluation = await call('Runtime.evaluate', { expression: `(${probe.toString()})()`, awaitPromise: true, returnByValue: true });
    if (evaluation.exceptionDetails || !evaluation.result.value) throw new Error(`${page}@${width}: measurement failed: ${JSON.stringify(evaluation.exceptionDetails)}`);
    const result = { page, targetWidth: width, ...evaluation.result.value };
    results.push(result);
    if (projects.includes(page) && [1440, 768, 390].includes(width) && result.showcaseTransition) try {
      const shot = await call('Page.captureScreenshot', { format: 'png', captureBeyondViewport: true, clip: { ...result.showcaseTransition.screenshot, scale: 1 } });
      fs.writeFileSync(path.join(outputDir, `${page}-${width}-showcase-transition.png`), Buffer.from(shot.data, 'base64'));
    } catch (error) { screenshotFailures.push(`${page}@${width} showcase transition: ${error.message}`); }
    if (projects.includes(page) && [1440, 390].includes(width)) {
      for (const block of result.blocks) {
        const slug = block.section.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/-$/, '');
        try {
          const shot = await call('Page.captureScreenshot', { format: 'png', captureBeyondViewport: true, clip: { ...block.screenshot, scale: 1 } });
          fs.writeFileSync(path.join(outputDir, `${page}-${width}-${slug}.png`), Buffer.from(shot.data, 'base64'));
        } catch (error) { screenshotFailures.push(`${page}@${width} ${block.section}: ${error.message}`); }
      }
      // Firefox captures full pages; keep Chromium clips bounded for very tall showcase art.
    }
  }
  const failures = [...check(results), ...screenshotFailures];
  fs.writeFileSync(path.join(outputDir, 'results.json'), JSON.stringify({ results, failures }, null, 2));
  const lines = ['# Project browser consistency QA', '', `Checked ${results.length} page/viewport combinations; ${failures.length} failures.`, '', '| Page | Width | Outer top | Outer bottom | Section | Heading/body gap | Previous block/heading gap | Paragraph gaps | List item gaps |', '| --- | ---: | ---: | ---: | --- | ---: | ---: | --- | --- |'];
  for (const result of results.filter(item => projects.includes(item.page))) for (const block of result.blocks) lines.push(`| ${result.page} | ${result.targetWidth} | ${result.outerSpacing ? round(result.outerSpacing.top) : '—'} | ${result.outerSpacing ? round(result.outerSpacing.bottom) : '—'} | ${block.section} | ${round(block.headingToContent)} | ${block.precedingContentToHeading == null ? '—' : round(block.precedingContentToHeading)} | ${block.paragraphGaps.map(round).join(', ') || '—'} | ${block.listItemGaps.map(round).join(', ') || '—'} |`);
  lines.push('', '## Showcase transitions', '', '| Page | Width | Intro to first visual | Final visual to showcase end | Showcase end to written area | Written area to first heading | Final visual to first heading |', '| --- | ---: | ---: | ---: | ---: | ---: | ---: |');
  for (const result of results.filter(item => projects.includes(item.page))) {
    const transition = result.showcaseTransition;
    lines.push(`| ${result.page} | ${result.targetWidth} | ${transition ? round(transition.introToFirst) : '—'} | ${transition ? round(transition.finalContentToEnd) : '—'} | ${transition ? round(transition.endToWritten) : '—'} | ${transition ? round(transition.writtenToHeading) : '—'} | ${transition ? round(transition.finalContentToHeading) : '—'} |`);
  }
  lines.push('', '## Failures', '', ...(failures.length ? failures.map(failure => `- ${failure}`) : ['None.']), '', `Screenshots and JSON: ${outputDir}`, '');
  fs.writeFileSync(path.join(outputDir, 'report.md'), lines.join('\n'));
  console.log(`Checked ${results.length} page/viewport combinations; ${failures.length} failures. Report: ${path.join(outputDir, 'report.md')}`);
  if (failures.length) { console.error(failures.slice(0, 30).join('\n')); process.exitCode = 1; }
  socket.close();
}

if (require.main === module) {
  const imagePhase = process.argv.find(arg => arg.startsWith('--image-scaling='))?.split('=')[1];
  (imagePhase ? require('./qa-image-scaling.cjs').runChromium(imagePhase) : main())
    .catch(error => { console.error(error); process.exitCode = 1; });
}

module.exports = { discoverPages, projects, otherPages, widths, outputDir, probe, check, round };
