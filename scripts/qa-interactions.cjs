/* Smoke test native page interactions against a local Chrome debug port. */
const path = require('path');
const wait = ms => new Promise(resolve => setTimeout(resolve, ms));

async function main() {
  const tab = await (await fetch('http://127.0.0.1:9222/json/new?about:blank', { method: 'PUT' })).json();
  const socket = new WebSocket(tab.webSocketDebuggerUrl);
  await new Promise(resolve => socket.addEventListener('open', resolve, { once: true }));
  let next = 0;
  const pending = new Map();
  socket.addEventListener('message', event => {
    const packet = JSON.parse(event.data);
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
  await call('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });
  const checks = [
    ['ascenta', `const c=document.querySelector('.dc-preview-controls');const b=c?.querySelector('[data-preview-width="360"]');b?.click();return {controlsVisible:!c?.hidden,presetPressed:b?.getAttribute('aria-pressed')}`],
    ['declare-cloud', `const c=document.querySelector('.dc-preview-controls');const b=c?.querySelector('[data-preview-width="360"]');b?.click();return {controlsVisible:!c?.hidden,presetPressed:b?.getAttribute('aria-pressed')}`],
    ['gen-infinity', `const b=document.querySelector('[data-gi-plan="gi-plan-free"]');b?.click();return {planPressed:b?.getAttribute('aria-pressed')}`],
    ['ascenta-brand-adherence', `const g=document.querySelector('.asc-brand-gallery');g?.querySelector('.asc-brand-gallery-next')?.click();return {secondImageVisible:!g?.querySelectorAll('img')[1]?.hidden}`],
    ['ocado-brandshops', `const g=document.querySelector('[data-brandshops-gallery]');const third=g?.querySelectorAll('.case-study-image')[2];const wasHidden=third?.hidden;g?.querySelector('.case-study-show-more')?.click();return {wasHidden,thirdNowVisible:!third?.hidden}`, 390]
  ];
  let failed = false;
  for (const [name, expression, width = 1440] of checks) {
    await call('Emulation.setDeviceMetricsOverride', { width, height: 900, deviceScaleFactor: 1, mobile: width < 768 });
    await call('Page.navigate', { url: 'file:///' + path.join(process.cwd(), name + '.html').replace(/\\/g, '/') });
    await wait(1000);
    const response = await call('Runtime.evaluate', { expression: `(()=>{${expression}})()`, returnByValue: true });
    const value = response.result.value;
    const ok = value && Object.values(value).every(item => item === true || item === 'true');
    console.log(name, ok ? 'PASS' : 'FAIL', value);
    failed ||= !ok;
  }
  socket.close();
  if (failed) process.exitCode = 1;
}
main().catch(error => { console.error(error); process.exitCode = 1; });
