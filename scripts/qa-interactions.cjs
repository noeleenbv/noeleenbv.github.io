/* Smoke test native page interactions against a local Chrome debug port. */
const path = require('path');
const { checkAscentaLogos } = require('./qa-ascenta-logos.cjs');
const wait = ms => new Promise(resolve => setTimeout(resolve, ms));
const localImageUrl = url => /^file:\/\/\/.*\.(?:avif|gif|ico|jpe?g|png|svg|webp)(?:[?#]|$)/i.test(url || '');

async function main() {
  const tab = await (await fetch('http://127.0.0.1:9222/json/new?about:blank', { method: 'PUT' })).json();
  const socket = new WebSocket(tab.webSocketDebuggerUrl);
  await new Promise(resolve => socket.addEventListener('open', resolve, { once: true }));
  let next = 0;
  const pending = new Map();
  const requestUrls = new Map();
  const failedLocalImages = new Set();
  socket.addEventListener('message', event => {
    const packet = JSON.parse(event.data);
    if (packet.method === 'Network.requestWillBeSent') requestUrls.set(packet.params.requestId, packet.params.request.url);
    if (packet.method === 'Network.loadingFailed') {
      const url = requestUrls.get(packet.params.requestId);
      if (localImageUrl(url)) failedLocalImages.add(url);
    }
    if (packet.method === 'Network.responseReceived' && packet.params.response.status >= 400 && localImageUrl(packet.params.response.url))
      failedLocalImages.add(packet.params.response.url);
    if (packet.id && pending.has(packet.id)) {
      const [resolve, reject] = pending.get(packet.id);
      pending.delete(packet.id);
      packet.error ? reject(new Error(packet.error.message)) : resolve(packet.result);
    }
  });
  const call = (method, params = {}) => new Promise((resolve, reject) => {
    const id = ++next;
    pending.set(id, [resolve, reject]);
    socket.send(JSON.stringify({ id, method, params }));
  });
  await call('Page.enable');
  await call('Runtime.enable');
  await call('Network.enable');
  await call('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'no-preference' }] });
  await call('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });
  const checks = [
    ['ascenta', `return await (${checkAscentaLogos.toString()})()`],
    ['ascenta', `const c=document.querySelector('.dc-preview-controls');const b=c?.querySelector('[data-preview-width="360"]');b?.click();return {controlsVisible:!c?.hidden,presetPressed:b?.getAttribute('aria-pressed')}`],
    ['declare-cloud', `const c=document.querySelector('.dc-preview-controls');const b=c?.querySelector('[data-preview-width="360"]');b?.click();return {controlsVisible:!c?.hidden,presetPressed:b?.getAttribute('aria-pressed')}`],
    ['gen-infinity', `const b=document.querySelector('[data-gi-plan="gi-plan-free"]');b?.click();return {planPressed:b?.getAttribute('aria-pressed')}`],
    ['ascenta-brand-adherence', `const g=document.querySelector('.asc-brand-gallery');g?.querySelector('.asc-brand-gallery-next')?.click();return {secondImageVisible:!g?.querySelectorAll('img')[1]?.hidden}`],
    ['ocado-brandshops', `const g=document.querySelector('[data-brandshops-gallery]');const third=g?.querySelectorAll('.case-study-image')[2];const wasHidden=third?.hidden;g?.querySelector('.case-study-show-more')?.click();return {wasHidden,thirdNowVisible:!third?.hidden}`, 390]
  ];
  let failed = false;
  for (const [name, expression, width = 1440] of checks) {
    failedLocalImages.clear();
    await call('Emulation.setDeviceMetricsOverride', { width, height: 900, deviceScaleFactor: 1, mobile: width < 768 });
    await call('Page.navigate', { url: 'file:///' + path.join(process.cwd(), name + '.html').replace(/\\/g, '/') });
    await call('Page.bringToFront');
    await wait(1000);
    const response = await call('Runtime.evaluate', { expression: `(async()=>{${expression}})()`, awaitPromise: true, returnByValue: true });
    const value = { ...response.result.value, networkLocalImages: failedLocalImages.size === 0 || [...failedLocalImages].join(', ') };
    const ok = value && Object.values(value).every(item => item === true || item === 'true');
    console.log(name, ok ? 'PASS' : 'FAIL', value);
    failed ||= !ok;
  }
  const evaluate = async expression => (await call('Runtime.evaluate', { expression, returnByValue: true })).result.value;
  const navState = () => evaluate(`(()=>{const menu=document.querySelector('.portfolio-menu');const toggle=menu.querySelector('.portfolio-submenu-toggle');return {open:menu.classList.contains('is-open'),expanded:toggle.getAttribute('aria-expanded'),visible:getComputedStyle(menu.querySelector('.portfolio-submenu')).display==='block',focused:document.activeElement===toggle}})()`);
  const key = async (name, code, virtualKeyCode) => {
    const params = { key: name, code, windowsVirtualKeyCode: virtualKeyCode, nativeVirtualKeyCode: virtualKeyCode };
    await call('Input.dispatchKeyEvent', { type: 'rawKeyDown', ...params });
    await call('Input.dispatchKeyEvent', { type: 'keyUp', ...params });
  };
  const mouse = (type, x, y) => call('Input.dispatchMouseEvent', { type, x, y, button: type === 'mouseMoved' ? 'none' : 'left', clickCount: type === 'mouseMoved' ? 0 : 1 });
  const navPage = async (width, height, mobile = false) => {
    await call('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile });
    await call('Page.navigate', { url: 'file:///' + path.join(process.cwd(), 'index.html').replace(/\\/g, '/') });
    await call('Page.bringToFront');
    await wait(500);
  };
  await navPage(768, 500);
  await evaluate(`document.querySelector('.portfolio-submenu-toggle').focus()`);
  await key('Enter', 'Enter', 13);
  const enterOpen = await navState();
  await key('Enter', 'Enter', 13);
  const enterClosed = await navState();
  await key(' ', 'Space', 32);
  const spaceOpen = await navState();
  await key('Escape', 'Escape', 27);
  const escaped = await navState();
  const keyboardOk = enterOpen.open && enterOpen.expanded === 'true' && enterOpen.visible && enterOpen.focused &&
    !enterClosed.open && enterClosed.expanded === 'false' && spaceOpen.open && spaceOpen.expanded === 'true' &&
    !escaped.open && escaped.expanded === 'false' && escaped.focused;
  console.log('index@768x500 keyboard navigation', keyboardOk ? 'PASS' : 'FAIL', { enterOpen, enterClosed, spaceOpen, escaped });
  failed ||= !keyboardOk;

  await navPage(1440, 900);
  const portfolioLink = await evaluate(`document.querySelector('.portfolio-menu-heading > a').getBoundingClientRect().toJSON()`);
  await mouse('mouseMoved', Math.round(portfolioLink.x + portfolioLink.width / 2), Math.round(portfolioLink.y + portfolioLink.height / 2));
  const hoverOpen = await navState();
  await mouse('mouseMoved', 10, 500);
  const hoverClosed = await navState();
  const toggle = await evaluate(`document.querySelector('.portfolio-submenu-toggle').getBoundingClientRect().toJSON()`);
  const x = Math.round(toggle.x + toggle.width / 2), y = Math.round(toggle.y + toggle.height / 2);
  await mouse('mouseMoved', x, y);
  await mouse('mousePressed', x, y);
  await mouse('mouseReleased', x, y);
  const clickClosed = await navState();
  await mouse('mousePressed', x, y);
  await mouse('mouseReleased', x, y);
  const clickOpen = await navState();
  const mouseOk = hoverOpen.open && hoverOpen.expanded === 'true' && !hoverClosed.open && hoverClosed.expanded === 'false' &&
    !clickClosed.open && clickClosed.expanded === 'false' && clickOpen.open && clickOpen.expanded === 'true';
  console.log('index@1440 mouse navigation', mouseOk ? 'PASS' : 'FAIL', { hoverOpen, hoverClosed, clickClosed, clickOpen });
  failed ||= !mouseOk;

  await navPage(390, 844, true);
  await evaluate(`document.querySelector('.navbar-toggle').click()`);
  await wait(450);
  await call('Emulation.setTouchEmulationEnabled', { enabled: true });
  const touchToggle = await evaluate(`document.querySelector('.portfolio-submenu-toggle').getBoundingClientRect().toJSON()`);
  const tx = Math.round(touchToggle.x + touchToggle.width / 2), ty = Math.round(touchToggle.y + touchToggle.height / 2);
  const touch = async () => {
    await call('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: tx, y: ty }] });
    await call('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  };
  await touch();
  const touchOpen = await navState();
  await touch();
  const touchClosed = await navState();
  await call('Emulation.setTouchEmulationEnabled', { enabled: false });
  const touchOk = touchOpen.open && touchOpen.expanded === 'true' && touchOpen.visible &&
    !touchClosed.open && touchClosed.expanded === 'false' && !touchClosed.visible;
  console.log('index@390 touch navigation', touchOk ? 'PASS' : 'FAIL', { touchOpen, touchClosed });
  failed ||= !touchOk;
  socket.close();
  if (failed) process.exitCode = 1;
}
main().catch(error => { console.error(error); process.exitCode = 1; });
