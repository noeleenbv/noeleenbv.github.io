/* Run through qa-pages.cjs or qa-firefox.cjs with --image-scaling=before|after. */
const fs = require('fs');
const path = require('path');
const os = require('os');

const widths = [390, 768, 1440, 1920, 2560, 3840];
const dprs = [1, 1.25, 1.5, 2];
const priorityPages = new Set([
  'ocado-campaign-banners', 'ocado-christmas-shop', 'ocado-brandshops',
  'ocado-email-design', 'winetourism', 'lovefetti'
]);
const screenshotSources = {
  'ocado-campaign-banners': 'ocado-banners-preview.webp',
  'ocado-christmas-shop': 'christmas-preview.webp',
  'ocado-brandshops': 'brindisa-preview.webp',
  'ocado-email-design': 'ocado-email-pampers-preview.webp',
  winetourism: 'landing-page-desktop.webp',
  lovefetti: 'product-desktop.webp'
};
const pause = ms => new Promise(resolve => setTimeout(resolve, ms));
const round = value => Math.round(value * 100) / 100;

function probeImages() {
  return (async () => {
    if (document.readyState !== 'complete') await new Promise(resolve => addEventListener('load', resolve, { once: true }));
    const images = [...document.querySelectorAll('.case-study-showcase-content img, img.case-study-showcase-content, #work img')]
      .filter(image => /\.(?:png|jpe?g|webp|gif|avif)(?:[?#]|$)/i.test(image.currentSrc || image.src));
    for (const image of images) image.loading = 'eager';
    await Promise.race([
      Promise.all(images.map(image => image.decode().catch(() => {}))),
      new Promise(resolve => setTimeout(resolve, 10000))
    ]);
    await new Promise(requestAnimationFrame);
    const backgrounds = [];
    const loadedBackgrounds = new Map();
    for (const element of document.querySelectorAll('*')) {
      for (const pseudo of ['', '::before', '::after']) {
        const css = getComputedStyle(element, pseudo || null);
        if (!css.backgroundImage.includes('url(')) continue;
        const box = element.getBoundingClientRect();
        if (!box.width || !box.height || css.display === 'none') continue;
        const width = css.width.endsWith('px') ? parseFloat(css.width) : box.width;
        const height = css.height.endsWith('px') ? parseFloat(css.height) : box.height;
        const size = css.backgroundSize.split(',').at(-1).trim();
        for (const match of css.backgroundImage.matchAll(/url\(["']?([^"')]+)["']?\)/g)) {
          const source = match[1];
          if (!/\.(?:png|jpe?g|webp|gif|avif)(?:[?#]|$)/i.test(source)) continue;
          if (!loadedBackgrounds.has(source)) {
            const image = new Image();
            image.src = source;
            loadedBackgrounds.set(source, image.decode().then(() => image).catch(() => image));
          }
          const image = await loadedBackgrounds.get(source);
          const scale = !image.naturalWidth || !image.naturalHeight ? 0
            : size === 'cover' ? Math.max(width / image.naturalWidth, height / image.naturalHeight)
            : size === 'contain' ? Math.min(width / image.naturalWidth, height / image.naturalHeight) : 1;
          backgrounds.push({
            source, element: element.tagName.toLowerCase() + (element.className && typeof element.className === 'string' ? '.' + element.className.trim().split(/\s+/).slice(0, 2).join('.') : '') + pseudo,
            naturalWidth: image.naturalWidth, naturalHeight: image.naturalHeight,
            boxWidth: width, boxHeight: height,
            paintedWidth: image.naturalWidth * scale, paintedHeight: image.naturalHeight * scale,
            backgroundSize: size, cssUpscale: scale > 1.001
          });
        }
      }
    }
    return {
      viewport: innerWidth,
      dpr: devicePixelRatio,
      documentHeight: document.documentElement.scrollHeight,
      backgrounds,
      images: images.map(image => {
        const box = image.getBoundingClientRect();
        const style = getComputedStyle(image);
        const fit = style.objectFit;
        const naturalWidth = image.naturalWidth;
        const naturalHeight = image.naturalHeight;
        const xScale = naturalWidth ? box.width / naturalWidth : 0;
        const yScale = naturalHeight ? box.height / naturalHeight : 0;
        const scale = fit === 'contain' ? Math.min(xScale, yScale)
          : fit === 'cover' ? Math.max(xScale, yScale)
          : fit === 'none' ? 1
          : fit === 'scale-down' ? Math.min(1, Math.min(xScale, yScale))
          : null;
        const paintedWidth = scale === null ? box.width : naturalWidth * scale;
        const paintedHeight = scale === null ? box.height : naturalHeight * scale;
        const picture = image.closest('picture');
        const selectedSource = picture && [...picture.querySelectorAll('source')].find(source => {
          const srcset = source.getAttribute('srcset')?.trim();
          return srcset && (!source.media || matchMedia(source.media).matches) &&
            (image.currentSrc || '').endsWith(srcset);
        });
        let maxContainer = null;
        for (let parent = image.parentElement; parent; parent = parent.parentElement) {
          const max = getComputedStyle(parent).maxWidth;
          if (max.endsWith('px')) { maxContainer = parseFloat(max); break; }
        }
        const group = image.parentElement.closest('.case-study-image-grid, .case-study-image-group, .winetourism-showcase, .case-study-showcase-content, .case-study-showcase');
        const visible = box.width > 0 && box.height > 0 && image.getClientRects().length > 0 && style.visibility !== 'hidden';
        return {
          source: image.currentSrc || image.src,
          declaredWidth: Number(image.getAttribute('width')) || null,
          declaredHeight: Number(image.getAttribute('height')) || null,
          selectedWidth: Number((selectedSource || image).getAttribute('width')) || null,
          selectedHeight: Number((selectedSource || image).getAttribute('height')) || null,
          selectedFromPicture: !!selectedSource,
          naturalWidth, naturalHeight,
          boxWidth: box.width, boxHeight: box.height,
          paintedWidth, paintedHeight,
          layoutWidth: group?.getBoundingClientRect().width || null,
          maxContainerWidth: maxContainer,
          imageMaxWidth: style.maxWidth,
          objectFit: fit,
          visible,
          cssUpscale: visible && (paintedWidth > naturalWidth + 1 || paintedHeight > naturalHeight + 1),
          aspectDistortion: visible && fit === 'fill' && Math.abs(xScale - yScale) > Math.max(xScale, yScale) * 0.005,
          fractionalWidth: visible && Math.abs(box.width - Math.round(box.width)) > 0.05,
          documentX: box.x + scrollX,
          documentY: box.y + scrollY
        };
      })
    };
  })();
}

function decorate(result) {
  for (const image of result.images) {
    image.source = decodeURI(image.source);
    for (const key of ['boxWidth', 'boxHeight', 'paintedWidth', 'paintedHeight', 'layoutWidth', 'documentX', 'documentY']) {
      if (image[key] !== null) image[key] = round(image[key]);
    }
    image.physicalPixels = Object.fromEntries(dprs.map(dpr => [dpr, {
      width: Math.ceil(image.paintedWidth * dpr),
      height: Math.ceil(image.paintedHeight * dpr),
      underResolved: image.visible && (image.paintedWidth * dpr > image.naturalWidth + 1 || image.paintedHeight * dpr > image.naturalHeight + 1)
    }]));
  }
  for (const background of result.backgrounds) {
    background.source = decodeURI(background.source);
    for (const key of ['boxWidth', 'boxHeight', 'paintedWidth', 'paintedHeight']) background[key] = round(background[key]);
    background.physicalPixels = Object.fromEntries(dprs.map(dpr => [dpr, {
      width: Math.ceil(background.paintedWidth * dpr),
      height: Math.ceil(background.paintedHeight * dpr),
      underResolved: background.paintedWidth * dpr > background.naturalWidth + 1 || background.paintedHeight * dpr > background.naturalHeight + 1
    }]));
  }
  return result;
}

function pageNames() {
  return fs.readdirSync(process.cwd())
    .filter(name => name.endsWith('.html') && name !== 'project-template.html')
    .map(name => path.basename(name, '.html')).sort();
}

function matrix(page) {
  const runs = widths.map(width => ({ width, dpr: 1 }));
  if (priorityPages.has(page)) {
    for (const width of [1440, 2560, 3840]) for (const dpr of dprs.slice(1)) runs.push({ width, dpr });
    for (const width of [390, 768]) runs.push({ width, dpr: 2 });
  }
  return runs.sort((a, b) => a.width - b.width || a.dpr - b.dpr);
}

function screenshotName(page, width) { return `${page}-${width}-dpr1.png`; }
function wantsScreenshot(page, width, dpr) {
  return dpr === 1 && (width === 1440 || page === 'winetourism' && width === 3840 || page === 'ocado-campaign-banners' && width === 2560) && priorityPages.has(page);
}

async function runAudit(browser, phase, adapter) {
  if (!['before', 'after'].includes(phase)) throw new Error('Use --image-scaling=before or --image-scaling=after');
  const outputDir = path.join(os.tmpdir(), 'portfolio-qa', 'image-scaling', browser, phase);
  fs.mkdirSync(outputDir, { recursive: true });
  const results = [];
  const failures = [];
  try {
    for (const page of pageNames()) {
      for (const { width, dpr } of matrix(page)) {
        await adapter.setViewport(width, dpr);
        await adapter.navigate(page);
        const result = decorate({ page, targetWidth: width, targetDpr: dpr, ...await adapter.evaluate(`(${probeImages.toString()})()`) });
        if (Math.abs(result.dpr - dpr) > 0.01) failures.push(`${page}@${width}/${dpr}: device pixel ratio was ${result.dpr}`);
        for (const image of result.images) {
          const label = `${page}@${width}/${dpr} ${path.basename(new URL(image.source).pathname)}`;
          if (!image.naturalWidth || !image.naturalHeight) failures.push(`${label}: failed to decode`);
          if (image.selectedWidth && image.selectedWidth !== image.naturalWidth || image.selectedHeight && image.selectedHeight !== image.naturalHeight) failures.push(`${label}: selected HTML dimensions do not match source`);
          if (phase === 'after' && image.cssUpscale) failures.push(`${label}: CSS enlarges a raster image`);
          if (image.aspectDistortion) failures.push(`${label}: aspect ratio is distorted`);
        }
        for (const background of result.backgrounds) {
          if (!background.naturalWidth || !background.naturalHeight) failures.push(`${page}@${width}/${dpr} ${background.source}: background failed to decode`);
        }
        results.push(result);
        if (wantsScreenshot(page, width, dpr)) {
          const image = result.images.find(item => item.source.endsWith('/' + screenshotSources[page]) && item.visible);
          if (!image) failures.push(`${page}@${width}: screenshot image was not visible`);
          else {
            const y = Math.max(0, Math.floor(image.documentY - 40));
            const clip = { x: 0, y, width, height: Math.min(700, Math.max(1, result.documentHeight - y)) };
            try { await adapter.screenshot(path.join(outputDir, screenshotName(page, width)), clip); }
            catch (error) { failures.push(`${page}@${width}: screenshot failed: ${error.message}`); }
          }
        }
        const visible = result.images.filter(image => image.visible);
        const cssUpscaled = visible.filter(image => image.cssUpscale).length;
        const highDpi = visible.filter(image => image.physicalPixels[dpr].underResolved).length;
        const coverUpscaled = result.backgrounds.filter(background => background.cssUpscale).length;
        console.log(`${page}@${width}/${dpr}: ${visible.length} visible raster images, ${cssUpscaled} CSS enlarged, ${highDpi} under-resolved at DPR ${dpr}; ${coverUpscaled} cover backgrounds enlarged`);
      }
    }
    fs.writeFileSync(path.join(outputDir, 'results.json'), JSON.stringify({ browser, phase, widths, dprs, results, failures }, null, 2));
    console.log(`${browser} ${phase}: ${results.length} page/viewport/DPR combinations, ${failures.length} failures. ${outputDir}`);
    if (failures.length) { console.error(failures.slice(0, 25).join('\n')); process.exitCode = 1; }
  } finally { await adapter.close(); }
}

async function runChromium(phase) {
  let tab;
  try { tab = await (await fetch('http://127.0.0.1:9222/json/new?about:blank', { method: 'PUT' })).json(); }
  catch (error) { throw new Error(`Chrome DevTools port 9222 unavailable: ${error.message}`); }
  const socket = new WebSocket(tab.webSocketDebuggerUrl);
  await new Promise((resolve, reject) => { socket.addEventListener('open', resolve, { once: true }); socket.addEventListener('error', reject, { once: true }); });
  let id = 0;
  const pending = new Map();
  socket.addEventListener('message', event => {
    const message = JSON.parse(event.data);
    if (!message.id || !pending.has(message.id)) return;
    const [resolve, reject, timer] = pending.get(message.id);
    clearTimeout(timer);
    pending.delete(message.id);
    message.error ? reject(new Error(message.error.message)) : resolve(message.result);
  });
  const call = (method, params = {}) => new Promise((resolve, reject) => {
    const key = ++id;
    const timer = setTimeout(() => { pending.delete(key); reject(new Error(`${method} timed out`)); }, 60000);
    pending.set(key, [resolve, reject, timer]);
    socket.send(JSON.stringify({ id: key, method, params }));
  });
  await call('Page.enable');
  await call('Runtime.enable');
  const adapter = {
    setViewport: (width, dpr) => call('Emulation.setDeviceMetricsOverride', { width, height: 900, deviceScaleFactor: dpr, mobile: false }),
    navigate: async page => {
      await call('Page.navigate', { url: 'file:///' + path.join(process.cwd(), page + '.html').replace(/\\/g, '/') });
      for (let attempt = 0; attempt < 200; attempt++) {
        const state = await call('Runtime.evaluate', { expression: `location.pathname.endsWith('/${page}.html')`, returnByValue: true });
        if (state.result.value) return;
        await pause(50);
      }
      throw new Error(`${page}: navigation timed out`);
    },
    evaluate: async expression => {
      const value = await call('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
      if (value.exceptionDetails || !value.result.value) throw new Error(value.exceptionDetails?.text || 'Image probe returned no result');
      return value.result.value;
    },
    screenshot: async (file, clip) => {
      const shot = await call('Page.captureScreenshot', { format: 'png', captureBeyondViewport: true, clip: { ...clip, scale: 1 } });
      fs.writeFileSync(file, Buffer.from(shot.data, 'base64'));
    },
    close: async () => { socket.close(); }
  };
  return runAudit('chromium', phase, adapter);
}

async function runFirefox(phase) {
  const socket = new WebSocket(`ws://127.0.0.1:${process.env.FIREFOX_BIDI_PORT || '9226'}/session`);
  await new Promise((resolve, reject) => { socket.addEventListener('open', resolve, { once: true }); socket.addEventListener('error', reject, { once: true }); });
  let id = 0;
  const pending = new Map();
  socket.addEventListener('message', event => {
    const message = JSON.parse(event.data);
    if (!message.id || !pending.has(message.id)) return;
    const [resolve, reject, timer] = pending.get(message.id);
    clearTimeout(timer);
    pending.delete(message.id);
    message.type === 'error' ? reject(new Error(`${message.error}: ${message.message}`)) : resolve(message.result);
  });
  const call = (method, params = {}) => new Promise((resolve, reject) => {
    const key = ++id;
    const timer = setTimeout(() => { pending.delete(key); reject(new Error(`${method} timed out`)); }, 60000);
    pending.set(key, [resolve, reject, timer]);
    socket.send(JSON.stringify({ id: key, method, params }));
  });
  await call('session.new', { capabilities: {} });
  const tree = await call('browsingContext.getTree');
  const context = tree.contexts[0]?.context;
  if (!context) throw new Error('Firefox did not return a browsing context');
  const adapter = {
    setViewport: (width, dpr) => call('browsingContext.setViewport', { context, viewport: { width, height: 900 }, devicePixelRatio: dpr }),
    navigate: page => call('browsingContext.navigate', { context, url: 'file:///' + path.join(process.cwd(), page + '.html').replace(/\\/g, '/'), wait: 'complete' }),
    evaluate: async expression => {
      const value = await call('script.evaluate', { expression: `(async () => JSON.stringify(await ${expression}))()`, target: { context }, awaitPromise: true });
      if (value.type !== 'success' || value.result.type !== 'string') throw new Error(value.exceptionDetails?.text || 'Image probe returned no result');
      return JSON.parse(value.result.value);
    },
    screenshot: async (file, clip) => {
      const shot = await call('browsingContext.captureScreenshot', { context, origin: 'document', clip: { type: 'box', ...clip } });
      fs.writeFileSync(file, Buffer.from(shot.data, 'base64'));
    },
    close: async () => { await call('session.end'); socket.close(); }
  };
  return runAudit('firefox', phase, adapter);
}

module.exports = { runChromium, runFirefox, probeImages, widths, dprs };
