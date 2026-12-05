/* Smoke test native page interactions against an isolated Firefox BiDi session. */
const path = require('path');

const port = process.env.FIREFOX_BIDI_PORT || '9226';
const checks = [
  ['ascenta', `const c=document.querySelector('.dc-preview-controls');const b=c?.querySelector('[data-preview-width="360"]');b?.click();return {controlsVisible:!c?.hidden,presetPressed:b?.getAttribute('aria-pressed')}`],
  ['declare-cloud', `const c=document.querySelector('.dc-preview-controls');const b=c?.querySelector('[data-preview-width="360"]');b?.click();return {controlsVisible:!c?.hidden,presetPressed:b?.getAttribute('aria-pressed')}`],
  ['gen-infinity', `const b=document.querySelector('[data-gi-plan="gi-plan-free"]');b?.click();return {planPressed:b?.getAttribute('aria-pressed')}`],
  ['ascenta-brand-adherence', `const g=document.querySelector('.asc-brand-gallery');g?.querySelector('.asc-brand-gallery-next')?.click();return {secondImageVisible:!g?.querySelectorAll('img')[1]?.hidden}`],
  ['ocado-brandshops', `const g=document.querySelector('[data-brandshops-gallery]');const third=g?.querySelectorAll('.case-study-image')[2];const wasHidden=third?.hidden;g?.querySelector('.case-study-show-more')?.click();return {wasHidden,thirdNowVisible:!third?.hidden}`, 390]
];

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
    const timer = setTimeout(() => { pending.delete(key); reject(new Error(`${method} timed out`)); }, 30000);
    pending.set(key, [resolve, reject, timer]);
    socket.send(JSON.stringify({ id: key, method, params }));
  });

  try {
    await call('session.new', { capabilities: {} });
    sessionCreated = true;
    const tree = await call('browsingContext.getTree');
    const context = tree.contexts[0]?.context;
    if (!context) throw new Error('Firefox did not return a top-level browsing context');
    let failures = 0;

    for (const [page, expression, width = 1440] of checks) {
      await call('browsingContext.setViewport', { context, viewport: { width, height: 900 }, devicePixelRatio: 1 });
      const url = 'file:///' + path.join(process.cwd(), page + '.html').replace(/\\/g, '/');
      await call('browsingContext.navigate', { context, url, wait: 'complete' });
      const evaluated = await call('script.evaluate', {
        expression: `JSON.stringify((()=>{${expression}})())`,
        target: { context }, awaitPromise: false
      });
      if (evaluated.type !== 'success' || evaluated.result.type !== 'string') throw new Error(`${page}: ${evaluated.exceptionDetails?.text || 'invalid result'}`);
      const value = JSON.parse(evaluated.result.value);
      const passed = value && Object.values(value).every(item => item === true || item === 'true');
      console.log(`${page}@${width}: ${passed ? 'PASS' : 'FAIL'} ${JSON.stringify(value)}`);
      if (!passed) failures++;
    }

    console.log(`${checks.length} interaction checks; ${failures} failures.`);
    if (failures) process.exitCode = 1;
  } finally {
    if (sessionCreated) try { await call('session.end'); } catch (error) { console.error('Could not end Firefox session:', error.message); }
    socket.close();
  }
}

main().catch(error => { console.error(error); process.exitCode = 1; });
