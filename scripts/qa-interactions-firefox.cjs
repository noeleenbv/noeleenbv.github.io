/* Smoke test native page interactions against an isolated Firefox BiDi session. */
const path = require('path');
const { checkAscentaLogos } = require('./qa-ascenta-logos.cjs');
const localImageUrl = url => /^file:\/\/\/.*\.(?:avif|gif|ico|jpe?g|png|svg|webp)(?:[?#]|$)/i.test(url || '');

const port = process.env.FIREFOX_BIDI_PORT || '9226';
const checks = [
  ['ascenta', `return await (${checkAscentaLogos.toString()})()`],
  ['winetourism', `const a=document.querySelector('.case-study-top-next');await new Promise(resolve=>setTimeout(resolve,320));return {hovered:a.matches(':hover'),arrowMoves:getComputedStyle(a.querySelector('i')).transform!=='none',underlineVisible:getComputedStyle(a,'::after').transform.startsWith('matrix(1,')}`, 390],
  ['ascenta', `const c=document.querySelector('.dc-preview-controls');const b=c?.querySelector('[data-preview-width="360"]');b?.click();return {controlsVisible:!c?.hidden,presetPressed:b?.getAttribute('aria-pressed')}`],
  ['declare-cloud', `const c=document.querySelector('.dc-preview-controls');const b=c?.querySelector('[data-preview-width="360"]');b?.click();return {controlsVisible:!c?.hidden,presetPressed:b?.getAttribute('aria-pressed')}`],
  ['gen-infinity', `const b=document.querySelector('[data-gi-plan="gi-plan-free"]');b?.click();return {planPressed:b?.getAttribute('aria-pressed')}`],
  ['ascenta-brand-adherence', `const g=document.querySelector('.asc-brand-gallery');g?.querySelector('.asc-brand-gallery-next')?.click();return {secondImageVisible:!g?.querySelectorAll('img')[1]?.hidden}`],
  ['ocado-brandshops', `const g=document.querySelector('[data-brandshops-gallery]');const images=[...g.querySelectorAll('.case-study-image')];const buttons=[...g.querySelectorAll('.case-study-show-more')];const thirdWasHidden=images[2].hidden;const fourthWasHidden=images[3].hidden;buttons[0].click();buttons[1].click();const allImagesDecode=await Promise.all(images.map(async image=>{image.loading='eager';try{await image.decode();return true}catch{return false}}));return {thirdWasHidden,fourthWasHidden,thirdNowVisible:!images[2].hidden,fourthNowVisible:!images[3].hidden,allImagesDecode:allImagesDecode.every(Boolean)}`, 390]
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
  const failedLocalImages = new Set();
  socket.addEventListener('message', event => {
    const message = JSON.parse(event.data);
    if (message.method === 'network.fetchError' && localImageUrl(message.params.request?.url))
      failedLocalImages.add(message.params.request.url);
    if (message.method === 'network.responseCompleted' && message.params.response?.status >= 400 && localImageUrl(message.params.response.url))
      failedLocalImages.add(message.params.response.url);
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
    await call('session.subscribe', { events: ['network.fetchError', 'network.responseCompleted'], contexts: [context] });
    try {
      await call('emulation.setMediaFeaturesOverride', { contexts: [context], features: { 'prefers-reduced-motion': 'no-preference' } });
    } catch (error) {
      if (!/prefers-reduced-motion.*not supported/.test(error.message)) throw error;
      // Older Firefox BiDi builds cannot override this feature. Keep the
      // browser's setting intact and simulate normal motion for page scripts.
      await call('script.addPreloadScript', {
        contexts: [context],
        functionDeclaration: `() => {
          const nativeMatchMedia = window.matchMedia.bind(window);
          window.matchMedia = query => {
            const result = nativeMatchMedia(query);
            if (query === '(prefers-reduced-motion: reduce)')
              Object.defineProperty(result, 'matches', { value: false });
            return result;
          };
        }`
      });
      console.log('Firefox BiDi media override unavailable; using a page-script normal-motion override.');
    }
    let failures = 0;

    for (const [page, expression, width = 1440] of checks) {
      failedLocalImages.clear();
      await call('browsingContext.setViewport', { context, viewport: { width, height: 900 }, devicePixelRatio: 1 });
      const url = 'file:///' + path.join(process.cwd(), page + '.html').replace(/\\/g, '/');
      await call('browsingContext.navigate', { context, url, wait: 'complete' });
      await call('browsingContext.activate', { context });
      if (page === 'winetourism') {
        const target = await call('script.evaluate', { expression: `JSON.stringify(document.querySelector('.case-study-top-next').getBoundingClientRect().toJSON())`, target: { context }, awaitPromise: false });
        const rect = JSON.parse(target.result.value);
        await call('input.performActions', { context, actions: [{ type: 'pointer', id: 'project-nav-mouse', parameters: { pointerType: 'mouse' }, actions: [{ type: 'pointerMove', x: Math.round(rect.x + rect.width / 2), y: Math.round(rect.y + rect.height / 2), duration: 0 }] }] });
      }
      const evaluated = await call('script.evaluate', {
        expression: `(async()=>JSON.stringify(await (async()=>{${expression}})()))()`,
        target: { context }, awaitPromise: true
      });
      if (evaluated.type !== 'success' || evaluated.result.type !== 'string') throw new Error(`${page}: ${evaluated.exceptionDetails?.text || 'invalid result'}`);
      const value = { ...JSON.parse(evaluated.result.value), networkLocalImages: failedLocalImages.size === 0 || [...failedLocalImages].join(', ') };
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
