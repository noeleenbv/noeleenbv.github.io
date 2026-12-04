/* Run against a local headless Chrome with --remote-debugging-port=9222. */
const fs = require('fs');
const path = require('path');
const os = require('os');

const pages = ['index', 'ascenta', 'declare-cloud', 'gen-infinity', 'lovefetti', 'ocado-brandshops', 'ocado-campaign-banners', 'ocado-christmas-shop', 'ocado-email-design', 'winetourism', 'project-template', 'ascenta-brand-adherence', 'ascenta-p2p-texting', 'declare-cloud-responsive'];
const widths = [1920, 1440, 1024, 768, 390];
const wait = ms => new Promise(resolve => setTimeout(resolve, ms));

async function main() {
  const tab = await (await fetch('http://127.0.0.1:9222/json/new?about:blank', { method: 'PUT' })).json();
  const socket = new WebSocket(tab.webSocketDebuggerUrl);
  await new Promise(resolve => socket.addEventListener('open', resolve, { once: true }));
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
  const output = [];
  const screenshotDir = path.join(os.tmpdir(), 'portfolio-qa');
  fs.mkdirSync(screenshotDir, { recursive: true });
  for (const name of pages) {
    for (const width of widths) {
      await call('Emulation.setDeviceMetricsOverride', { width, height: 900, deviceScaleFactor: 1, mobile: width <= 390 });
      const url = 'file:///' + path.join(process.cwd(), name + '.html').replace(/\\/g, '/');
      await call('Page.navigate', { url });
      await wait(1000);
      const result = await call('Runtime.evaluate', {
        expression: `(async()=>{await document.fonts.ready; const sample=s=>{const e=document.querySelector(s);if(!e)return null;const c=getComputedStyle(e);return {font:c.fontFamily,size:c.fontSize,weight:c.fontWeight,line:c.lineHeight,marginTop:c.marginTop,paddingTop:c.paddingTop,width:Math.round(e.getBoundingClientRect().width)}};return {title:document.title,width:innerWidth,scrollWidth:document.documentElement.scrollWidth,images:[...document.images].filter(i=>i.complete&&i.naturalWidth===0).map(i=>i.currentSrc||i.src),styles:[...document.querySelectorAll('link[rel=stylesheet]')].filter(x=>x.href.startsWith('file:')).map(x=>({href:x.href,loaded:!!x.sheet})),h1:sample('.case-study-hero h1, #page-top h1'),h2:sample('.case-study-copy h2, .case-study-content h2'),paragraph:sample('.case-study-copy p, .case-study-content p'),meta:sample('.case-study-meta p')};})()`,
        awaitPromise: true, returnByValue: true
      });
      output.push({ page: name, targetWidth: width, ...result.result.value });
      if ([390, 1440].includes(width)) {
        const shot = await call('Page.captureScreenshot', { format: 'png', captureBeyondViewport: false });
        fs.writeFileSync(path.join(screenshotDir, `${name}-${width}.png`), Buffer.from(shot.data, 'base64'));
      }
    }
  }
  fs.writeFileSync(path.join(screenshotDir, 'results.json'), JSON.stringify(output, null, 2));
  console.log('Checked', output.length, 'page/viewports. Results:', screenshotDir);
  console.log('Overflow:', output.filter(x => x.scrollWidth > x.width + 1).map(x => `${x.page}@${x.targetWidth}:${x.scrollWidth}`).join(', ') || 'none');
  console.log('Broken images:', output.filter(x => x.images.length).map(x => `${x.page}@${x.targetWidth}:${x.images.length}`).join(', ') || 'none');
  console.log('Unloaded styles:', output.filter(x => x.styles.some(s => !s.loaded)).map(x => `${x.page}@${x.targetWidth}`).join(', ') || 'none');
  socket.close();
}
main().catch(error => { console.error(error); process.exitCode = 1; });
