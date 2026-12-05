/* Run with local Chrome DevTools on port 9222; output is written to the system temp folder. */
const fs = require('fs');
const path = require('path');
const os = require('os');

const projects = ['ascenta', 'declare-cloud', 'gen-infinity', 'lovefetti', 'ocado-brandshops', 'ocado-campaign-banners', 'ocado-christmas-shop', 'ocado-email-design', 'winetourism', 'project-template'];
const otherPages = ['index', 'ascenta-brand-adherence', 'ascenta-p2p-texting', 'declare-cloud-responsive'];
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
        paragraph: style(paragraphs[0]),
        listItem: style(listItems[0]),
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
      unloadedStyles: [...document.querySelectorAll('link[rel=stylesheet]')].filter(link => link.href.startsWith('file:') && !link.sheet).map(link => link.href),
      fonts: [...document.fonts].filter(face => /Geist|Montserrat|Roboto Slab/.test(face.family)).map(face => ({ family: face.family, status: face.status })),
      tokens: Object.fromEntries(['--space-project-paragraph', '--space-project-list-item'].map(name => [name, parseFloat(getComputedStyle(document.body).getPropertyValue(name))])),
      blocks
    };
  })();
}

function compare(actual, expected, label, context, failures, pixels = false) {
  if (actual == null || expected == null) return;
  const different = pixels ? Math.abs(actual - expected) > 1 : actual !== expected;
  if (different) failures.push(`${context}: ${label}: ${JSON.stringify(actual)} vs ${JSON.stringify(expected)}`);
}

function check(results) {
  const failures = [];
  const reference = new Map();
  for (const result of results) {
    const context = `${result.page}@${result.targetWidth}`;
    if (result.scrollWidth > result.width + 1) failures.push(`${context}: ${result.scrollWidth}px horizontal overflow`);
    if (result.brokenImages.length) failures.push(`${context}: ${result.brokenImages.length} broken loaded images`);
    if (result.unloadedStyles.length) failures.push(`${context}: ${result.unloadedStyles.length} unloaded local stylesheets`);
    if (!projects.includes(result.page)) continue;
    if (!result.blocks.length) failures.push(`${context}: no canonical written blocks`);
    if (result.fonts.some(face => face.status === 'error')) failures.push(`${context}: font loading failure`);
    for (const family of ['Geist', 'Montserrat', 'Roboto Slab']) if (!result.fonts.some(face => face.family.includes(family) && face.status === 'loaded')) failures.push(`${context}: ${family} did not load`);
    if (!reference.has(result.targetWidth)) reference.set(result.targetWidth, result.blocks[0]);
    const expected = reference.get(result.targetWidth);
    for (const block of result.blocks) {
      const here = `${context} ${block.section}`;
      compare(block.structure, expected.structure, 'HTML structure', here, failures);
      compare(parseFloat(block.stackGap), parseFloat(expected.stackGap), 'section gap across pages', here, failures, true);
      for (const property of ['fontFamily', 'fontSize', 'fontWeight', 'lineHeight', 'letterSpacing', 'color']) {
        compare(block.heading.style[property], expected.heading.style[property], `heading ${property}`, here, failures);
        compare(block.body.style[property], expected.body.style[property], `body ${property}`, here, failures);
        const copy = block.paragraph || block.listItem;
        if (copy) compare(copy[property], block.body.style[property], `copy ${property}`, here, failures);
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
  socket.addEventListener('message', event => {
    const message = JSON.parse(event.data);
    if (message.id && pending.has(message.id)) {
      const [resolve, reject] = pending.get(message.id);
      pending.delete(message.id);
      message.error ? reject(new Error(message.error.message)) : resolve(message.result);
    }
  });
  const call = (method, params = {}) => new Promise((resolve, reject) => {
    const key = ++id;
    pending.set(key, [resolve, reject]);
    socket.send(JSON.stringify({ id: key, method, params }));
  });
  await call('Page.enable');
  await call('Runtime.enable');
  fs.mkdirSync(outputDir, { recursive: true });
  const results = [];
  const screenshotFailures = [];
  for (const page of [...projects, ...otherPages]) for (const width of projects.includes(page) ? widths : [1920, 1440, 1024, 768, 390]) {
    await call('Emulation.setDeviceMetricsOverride', { width, height: 900, deviceScaleFactor: 1, mobile: width === 390 });
    const url = 'file:///' + path.join(process.cwd(), page + '.html').replace(/\\/g, '/');
    await call('Page.navigate', { url });
    for (let attempt = 0; attempt < 100; attempt++) {
      const state = await call('Runtime.evaluate', { expression: `location.pathname.endsWith('/${page}.html')`, returnByValue: true });
      if (state.result.value) break;
      if (attempt === 99) throw new Error(`${page}@${width}: navigation timed out`);
      await wait(50);
    }
    const evaluation = await call('Runtime.evaluate', { expression: `(${probe.toString()})()`, awaitPromise: true, returnByValue: true });
    if (evaluation.exceptionDetails || !evaluation.result.value) throw new Error(`${page}@${width}: measurement failed: ${JSON.stringify(evaluation.exceptionDetails)}`);
    const result = { page, targetWidth: width, ...evaluation.result.value };
    results.push(result);
    if (projects.includes(page) && [1440, 390].includes(width)) {
      for (const block of result.blocks) {
        const slug = block.section.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/-$/, '');
        try {
          const shot = await call('Page.captureScreenshot', { format: 'png', captureBeyondViewport: true, clip: { ...block.screenshot, scale: 1 } });
          fs.writeFileSync(path.join(outputDir, `${page}-${width}-${slug}.png`), Buffer.from(shot.data, 'base64'));
        } catch (error) { screenshotFailures.push(`${page}@${width} ${block.section}: ${error.message}`); }
      }
      if (result.pageHeight <= 16000) try {
        const shot = await call('Page.captureScreenshot', { format: 'png', captureBeyondViewport: true, clip: { x: 0, y: 0, width, height: result.pageHeight, scale: 1 } });
        fs.writeFileSync(path.join(outputDir, `${page}-${width}-full.png`), Buffer.from(shot.data, 'base64'));
      } catch (error) { screenshotFailures.push(`${page}@${width} full page: ${error.message}`); }
    }
  }
  const failures = [...check(results), ...screenshotFailures];
  fs.writeFileSync(path.join(outputDir, 'results.json'), JSON.stringify({ results, failures }, null, 2));
  const lines = ['# Project browser consistency QA', '', `Checked ${results.length} page/viewport combinations; ${failures.length} failures.`, '', '| Page | Width | Section | Heading/body gap | Previous block/heading gap | Paragraph gaps | List item gaps |', '| --- | ---: | --- | ---: | ---: | --- | --- |'];
  for (const result of results.filter(item => projects.includes(item.page))) for (const block of result.blocks) lines.push(`| ${result.page} | ${result.targetWidth} | ${block.section} | ${round(block.headingToContent)} | ${block.precedingContentToHeading == null ? '—' : round(block.precedingContentToHeading)} | ${block.paragraphGaps.map(round).join(', ') || '—'} | ${block.listItemGaps.map(round).join(', ') || '—'} |`);
  lines.push('', '## Failures', '', ...(failures.length ? failures.map(failure => `- ${failure}`) : ['None.']), '', `Screenshots and JSON: ${outputDir}`, '');
  fs.writeFileSync(path.join(outputDir, 'report.md'), lines.join('\n'));
  console.log(`Checked ${results.length} page/viewport combinations; ${failures.length} failures. Report: ${path.join(outputDir, 'report.md')}`);
  if (failures.length) { console.error(failures.slice(0, 30).join('\n')); process.exitCode = 1; }
  socket.close();
}

if (require.main === module) main().catch(error => { console.error(error); process.exitCode = 1; });

module.exports = { projects, otherPages, widths, outputDir, probe, check, round };
