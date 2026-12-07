/* Compare the shared brand showcase layout in Declare Cloud and Gen-Infinity. */
const fs = require('fs');
const os = require('os');
const path = require('path');

const port = process.env.FIREFOX_BIDI_PORT || '9226';
const outputDir = path.join(os.tmpdir(), 'portfolio-qa', 'brand-showcase-firefox');
const pages = ['declare-cloud', 'gen-infinity'];
const widths = [1440, 768, 390];

function probe() {
  const card = document.querySelector('.brand-showcase');
  const intro = card.querySelector('.brand-showcase-intro');
  const title = intro.querySelector('h2, h3');
  const group = card.querySelector('.brand-showcase-section');
  const groupHeading = group.querySelector('.brand-showcase-section-heading');
  const groupTitle = groupHeading.querySelector('h3, h4');
  const groupBody = groupHeading.nextElementSibling;
  const subheading = card.querySelector('.brand-showcase-subheading');
  const typeGrid = card.querySelector('.brand-showcase-two-column:is(.declare-brand-type-grid, .gi-components-type)');
  const box = element => {
    const rect = element.getBoundingClientRect();
    return { x: rect.x, y: rect.y + scrollY, width: rect.width, height: rect.height, bottom: rect.bottom + scrollY };
  };
  const style = element => {
    const computed = getComputedStyle(element);
    return Object.fromEntries(['fontFamily', 'fontSize', 'fontWeight', 'lineHeight', 'textTransform', 'gap', 'paddingTop', 'paddingRight', 'paddingBottom', 'paddingLeft', 'borderBottomWidth', 'borderBottomColor', 'gridTemplateColumns', 'columnGap'].map(name => [name, computed[name]]));
  };
  return {
    scrollWidth: document.documentElement.scrollWidth,
    card: { box: box(card), style: style(card) },
    intro: { box: box(intro), style: style(intro) },
    title: { box: box(title), style: style(title) },
    group: { box: box(group), style: style(group) },
    groupHeading: { box: box(groupHeading), style: style(groupHeading) },
    groupTitle: { box: box(groupTitle), style: style(groupTitle) },
    groupBody: { box: box(groupBody) },
    subheading: { style: style(subheading) },
    specimenSpacing: parseFloat(card.classList.contains('declare-brand') ? getComputedStyle(subheading.parentElement).rowGap : getComputedStyle(subheading).marginBottom),
    typeGrid: { style: style(typeGrid) }
  };
}

function compare(first, second, label, failures, tolerance = 0.5) {
  if (typeof first === 'number' && typeof second === 'number') {
    if (Math.abs(first - second) > tolerance) failures.push(`${label}: ${first} vs ${second}`);
  } else if (first !== second) failures.push(`${label}: ${first} vs ${second}`);
}

function check(results) {
  const failures = [];
  for (const width of widths) {
    const declare = results.find(result => result.page === 'declare-cloud' && result.width === width);
    const gen = results.find(result => result.page === 'gen-infinity' && result.width === width);
    for (const [name, first, second] of [
      ['card x', declare.card.box.x, gen.card.box.x],
      ['card width', declare.card.box.width, gen.card.box.width],
      ['card gap', declare.card.style.gap, gen.card.style.gap],
      ['card padding top', declare.card.style.paddingTop, gen.card.style.paddingTop],
      ['card padding inline', declare.card.style.paddingLeft, gen.card.style.paddingLeft],
      ['intro gap', declare.intro.style.gap, gen.intro.style.gap],
      ['title font family', declare.title.style.fontFamily, gen.title.style.fontFamily],
      ['title font size', declare.title.style.fontSize, gen.title.style.fontSize],
      ['title font weight', declare.title.style.fontWeight, gen.title.style.fontWeight],
      ['title line height', declare.title.style.lineHeight, gen.title.style.lineHeight],
      ['group heading x', declare.groupHeading.box.x, gen.groupHeading.box.x],
      ['group heading width', declare.groupHeading.box.width, gen.groupHeading.box.width],
      ['group gap', declare.group.style.gap, gen.group.style.gap],
      ['group title font size', declare.groupTitle.style.fontSize, gen.groupTitle.style.fontSize],
      ['group title font weight', declare.groupTitle.style.fontWeight, gen.groupTitle.style.fontWeight],
      ['group title line height', declare.groupTitle.style.lineHeight, gen.groupTitle.style.lineHeight],
      ['rule width', declare.groupHeading.style.borderBottomWidth, gen.groupHeading.style.borderBottomWidth],
      ['rule colour', declare.groupHeading.style.borderBottomColor, gen.groupHeading.style.borderBottomColor],
      ['rule bottom padding', declare.groupHeading.style.paddingBottom, gen.groupHeading.style.paddingBottom],
      ['subheading size', declare.subheading.style.fontSize, gen.subheading.style.fontSize],
      ['subheading weight', declare.subheading.style.fontWeight, gen.subheading.style.fontWeight],
      ['subheading to specimen gap', declare.specimenSpacing, gen.specimenSpacing],
      ['type grid columns', declare.typeGrid.style.gridTemplateColumns.split(' ').length, gen.typeGrid.style.gridTemplateColumns.split(' ').length],
      ['type grid gap', declare.typeGrid.style.columnGap, gen.typeGrid.style.columnGap],
      ['intro to first group', declare.group.box.y - declare.intro.box.bottom, gen.group.box.y - gen.intro.box.bottom],
      ['heading to group content', declare.groupBody.box.y - declare.groupHeading.box.bottom, gen.groupBody.box.y - gen.groupHeading.box.bottom]
    ]) compare(first, second, `${width}px ${name}`, failures);
    if (declare.scrollWidth > width || gen.scrollWidth > width) failures.push(`${width}px horizontal overflow`);
  }
  return failures;
}

async function main() {
  const socket = new WebSocket(`ws://127.0.0.1:${port}/session`);
  await new Promise((resolve, reject) => {
    socket.addEventListener('open', resolve, { once: true });
    socket.addEventListener('error', reject, { once: true });
  });
  let id = 0;
  let sessionCreated = false;
  const pending = new Map();
  socket.addEventListener('message', event => {
    const message = JSON.parse(event.data);
    if (message.id && pending.has(message.id)) {
      const [resolve, reject, timer] = pending.get(message.id);
      clearTimeout(timer);
      pending.delete(message.id);
      message.type === 'error' ? reject(new Error(`${message.error}: ${message.message}`)) : resolve(message.result);
    }
  });
  const call = (method, params = {}) => new Promise((resolve, reject) => {
    const key = ++id;
    const timer = setTimeout(() => { pending.delete(key); reject(new Error(`${method} timed out`)); }, 60000);
    pending.set(key, [resolve, reject, timer]);
    socket.send(JSON.stringify({ id: key, method, params }));
  });

  try {
    await call('session.new', { capabilities: {} });
    sessionCreated = true;
    const tree = await call('browsingContext.getTree');
    const context = tree.contexts[0]?.context;
    if (!context) throw new Error('Firefox did not return a browsing context');
    fs.mkdirSync(outputDir, { recursive: true });
    const results = [];
    for (const width of widths) for (const page of pages) {
      await call('browsingContext.setViewport', { context, viewport: { width, height: 900 }, devicePixelRatio: 1 });
      const url = 'file:///' + path.join(process.cwd(), `${page}.html`).replace(/\\/g, '/');
      await call('browsingContext.navigate', { context, url, wait: 'complete' });
      await call('script.evaluate', { expression: `document.fonts.ready.then(() => true)`, target: { context }, awaitPromise: true });
      const evaluated = await call('script.evaluate', {
        expression: `JSON.stringify((${probe.toString()})())`, target: { context }, awaitPromise: false
      });
      if (evaluated.type !== 'success' || evaluated.result.type !== 'string') throw new Error(`${page}@${width}: measurement failed`);
      const result = { page, width, ...JSON.parse(evaluated.result.value) };
      results.push(result);
      const clip = { type: 'box', x: result.card.box.x, y: result.card.box.y, width: result.card.box.width, height: result.card.box.height };
      const screenshot = await call('browsingContext.captureScreenshot', { context, origin: 'document', clip });
      fs.writeFileSync(path.join(outputDir, `${page}-${width}.png`), Buffer.from(screenshot.data, 'base64'));
      console.log(`${page}@${width}: ${Math.round(result.card.box.width)}px card`);
    }
    fs.writeFileSync(path.join(outputDir, 'results.json'), JSON.stringify(results, null, 2));
    const failures = check(results);
    console.log(`${widths.length} side-by-side viewport comparisons; ${failures.length} differences. Screenshots: ${outputDir}`);
    for (const failure of failures) console.error(failure);
    if (failures.length) process.exitCode = 1;
  } finally {
    if (sessionCreated) try { await call('session.end'); } catch (error) { console.error('Could not end Firefox session:', error.message); }
    socket.close();
  }
}

main().catch(error => { console.error(error); process.exitCode = 1; });
