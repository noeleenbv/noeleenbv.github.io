/* Run against an isolated headless Firefox with --remote-debugging-port=9226. */
const fs = require('fs');
const path = require('path');
const os = require('os');
const { projects, otherPages, widths, probe, check, round } = require('./qa-pages.cjs');

const outputDir = path.join(os.tmpdir(), 'portfolio-qa', 'project-structure-firefox');
const port = process.env.FIREFOX_BIDI_PORT || '9226';
const pageFilter = process.argv.find(arg => arg.startsWith('--page='))?.slice('--page='.length);
const widthFilter = process.argv.find(arg => arg.startsWith('--width='))?.slice('--width='.length);
const pages = pageFilter ? [pageFilter] : [...projects, ...otherPages];
const testWidths = widthFilter ? [Number(widthFilter)] : widths;

function loadPageImages() {
  return (async () => {
    const images = [...document.images];
    for (const image of images) {
      image.dataset.qaOriginalLoading = image.getAttribute('loading') || '';
      image.loading = 'eager';
    }
    await Promise.all(images.map(image => Promise.race([
      image.decode().catch(() => {}),
      new Promise(resolve => setTimeout(resolve, 5000))
    ])));
    await new Promise(requestAnimationFrame);
    return true;
  })();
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
    if (!context) throw new Error('Firefox did not return a top-level browsing context');
    fs.mkdirSync(outputDir, { recursive: true });
    const results = [];
    const screenshotFailures = [];

    for (const page of pages) {
      for (const width of projects.includes(page) ? testWidths : testWidths.filter(value => [1920, 1440, 1024, 768, 390].includes(value))) {
        await call('browsingContext.setViewport', { context, viewport: { width, height: 900 }, devicePixelRatio: 1 });
        const url = 'file:///' + path.join(process.cwd(), page + '.html').replace(/\\/g, '/');
        await call('browsingContext.navigate', { context, url, wait: 'complete' });
        if (projects.includes(page) && [4096, 1440, 768, 390].includes(width)) {
          await call('script.evaluate', {
            expression: `(${loadPageImages.toString()})()`, target: { context }, awaitPromise: true
          });
        }
        const evaluated = await call('script.evaluate', {
          expression: `(async () => JSON.stringify(await (${probe.toString()})()))()`,
          target: { context }, awaitPromise: true
        });
        if (evaluated.type !== 'success' || evaluated.result.type !== 'string') throw new Error(`${page}@${width}: ${evaluated.exceptionDetails?.text || 'invalid measurement'}`);
        const result = { page, targetWidth: width, ...JSON.parse(evaluated.result.value) };
        results.push(result);
        console.log(`${page}@${width}: ${result.blocks.length} blocks`);

        if (projects.includes(page) && [1440, 768, 390].includes(width)) try {
          const shot = await call('browsingContext.captureScreenshot', { context, origin: 'document', clip: { type: 'box', x: 0, y: 0, width, height: Math.min(900, result.pageHeight) } });
          fs.writeFileSync(path.join(outputDir, `${page}-${width}-hero.png`), Buffer.from(shot.data, 'base64'));
        } catch (error) { screenshotFailures.push(`${page}@${width} hero: ${error.message}`); }

        if (projects.includes(page) && [1440, 768, 390].includes(width) && result.showcaseTransition) try {
          const shot = await call('browsingContext.captureScreenshot', { context, origin: 'document', clip: { type: 'box', ...result.showcaseTransition.screenshot } });
          fs.writeFileSync(path.join(outputDir, `${page}-${width}-showcase-transition.png`), Buffer.from(shot.data, 'base64'));
        } catch (error) { screenshotFailures.push(`${page}@${width} showcase transition: ${error.message}`); }
        if (projects.includes(page) && [1440, 390].includes(width)) {
          for (const block of result.blocks) {
            const slug = block.section.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/-$/, '');
            try {
              const clip = { type: 'box', ...block.screenshot };
              const shot = await call('browsingContext.captureScreenshot', { context, origin: 'document', clip });
              fs.writeFileSync(path.join(outputDir, `${page}-${width}-${slug}.png`), Buffer.from(shot.data, 'base64'));
            } catch (error) { screenshotFailures.push(`${page}@${width} ${block.section}: ${error.message}`); }
          }
          if (result.pageHeight <= 16000) try {
            const shot = await call('browsingContext.captureScreenshot', { context, origin: 'document' });
            fs.writeFileSync(path.join(outputDir, `${page}-${width}-full.png`), Buffer.from(shot.data, 'base64'));
          } catch (error) { screenshotFailures.push(`${page}@${width} full page: ${error.message}`); }
        }
      }
    }

    const failures = [...check(results), ...screenshotFailures];
    fs.writeFileSync(path.join(outputDir, 'results.json'), JSON.stringify({ results, failures }, null, 2));
    const lines = ['# Firefox project consistency QA', '', `Checked ${results.length} page/viewport combinations; ${failures.length} failures.`, '', '| Page | Width | Outer top | Outer bottom | Section | Heading/body gap | Previous block/heading gap | Paragraph gaps | List item gaps |', '| --- | ---: | ---: | ---: | --- | ---: | ---: | --- | --- |'];
    for (const result of results.filter(item => projects.includes(item.page))) for (const block of result.blocks) lines.push(`| ${result.page} | ${result.targetWidth} | ${result.outerSpacing ? round(result.outerSpacing.top) : '—'} | ${result.outerSpacing ? round(result.outerSpacing.bottom) : '—'} | ${block.section} | ${round(block.headingToContent)} | ${block.precedingContentToHeading == null ? '—' : round(block.precedingContentToHeading)} | ${block.paragraphGaps.map(round).join(', ') || '—'} | ${block.listItemGaps.map(round).join(', ') || '—'} |`);
    lines.push('', '## Showcase transitions', '', '| Page | Width | Intro to first visual | Final visual to showcase end | Showcase end to written area | Written area to first heading | Final visual to first heading |', '| --- | ---: | ---: | ---: | ---: | ---: | ---: |');
    for (const result of results.filter(item => projects.includes(item.page))) {
      const transition = result.showcaseTransition;
      lines.push(`| ${result.page} | ${result.targetWidth} | ${transition ? round(transition.introToFirst) : '—'} | ${transition ? round(transition.finalContentToEnd) : '—'} | ${transition ? round(transition.endToWritten) : '—'} | ${transition ? round(transition.writtenToHeading) : '—'} | ${transition ? round(transition.finalContentToHeading) : '—'} |`);
    }
    lines.push('', '## Failures', '', ...(failures.length ? failures.map(failure => `- ${failure}`) : ['None.']), '', `Screenshots and JSON: ${outputDir}`, '');
    fs.writeFileSync(path.join(outputDir, 'report.md'), lines.join('\n'));
    console.log(`Checked ${results.length} combinations; ${failures.length} failures. Report: ${path.join(outputDir, 'report.md')}`);
    if (failures.length) { console.error(failures.slice(0, 30).join('\n')); process.exitCode = 1; }
  } finally {
    if (sessionCreated) try { await call('session.end'); } catch (error) { console.error('Could not end Firefox session:', error.message); }
    socket.close();
  }
}

const imagePhase = process.argv.find(arg => arg.startsWith('--image-scaling='))?.split('=')[1];
(imagePhase ? require('./qa-image-scaling.cjs').runFirefox(imagePhase) : main())
  .catch(error => { console.error(error); process.exitCode = 1; });
