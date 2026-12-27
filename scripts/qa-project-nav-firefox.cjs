/* Check the generated Portfolio submenu with Firefox WebDriver BiDi. */
const fs = require('fs');
const os = require('os');
const path = require('path');

const port = process.env.FIREFOX_BIDI_PORT || '9226';
const outputDir = path.join(os.tmpdir(), 'portfolio-qa', 'project-navigation-firefox');
const wait = ms => new Promise(resolve => setTimeout(resolve, ms));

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
    if (!message.id || !pending.has(message.id)) return;
    const [resolve, reject, timer] = pending.get(message.id);
    clearTimeout(timer);
    pending.delete(message.id);
    message.type === 'error' ? reject(new Error(`${message.error}: ${message.message}`)) : resolve(message.result);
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
    if (!context) throw new Error('Firefox did not return a browsing context');
    fs.mkdirSync(outputDir, { recursive: true });
    const failures = [];
    const evaluate = async expression => {
      const result = await call('script.evaluate', { expression: `JSON.stringify((${expression}))`, target: { context }, awaitPromise: false });
      if (result.type !== 'success' || result.result.type !== 'string') throw new Error(result.exceptionDetails?.text || 'invalid browser result');
      return JSON.parse(result.result.value);
    };
    const navigate = async (page, width, viewportHeight) => {
      const height = viewportHeight || (width === 320 ? 568 : width === 390 ? 844 : 900);
      await call('browsingContext.setViewport', { context, viewport: { width, height }, devicePixelRatio: 1 });
      const url = 'file:///' + path.join(process.cwd(), page + '.html').replace(/\\/g, '/');
      await call('browsingContext.navigate', { context, url, wait: 'complete' });
    };
    const state = () => evaluate(`(()=>{const menu=document.querySelector('.portfolio-menu');const sub=menu.querySelector('.portfolio-submenu');const toggle=menu.querySelector('.portfolio-submenu-toggle');const collapse=document.querySelector('.navbar-collapse');const nav=collapse.querySelector('.navbar-nav');const panel=collapse.getBoundingClientRect();const navBox=nav.getBoundingClientRect();const style=getComputedStyle(collapse);return {open:menu.classList.contains('is-open'),expanded:toggle.getAttribute('aria-expanded'),visible:getComputedStyle(sub).display==='block',toggleFocused:document.activeElement===toggle,collapseOpen:collapse.classList.contains('in'),scrollWidth:document.documentElement.scrollWidth,viewport:innerWidth,viewportHeight:innerHeight,sub:sub.getBoundingClientRect().toJSON(),panel:{top:panel.top,bottom:panel.bottom,height:panel.height,clientHeight:collapse.clientHeight,scrollHeight:collapse.scrollHeight,scrollTop:collapse.scrollTop,navTop:navBox.top,navBottom:navBox.bottom,navHeight:navBox.height,paddingTop:parseFloat(style.paddingTop),paddingBottom:parseFloat(style.paddingBottom)}}})()`);
    const pressKey = value => call('input.performActions', { context, actions: [{ type: 'key', id: 'nav-keyboard', actions: [
      { type: 'keyDown', value }, { type: 'keyUp', value }
    ] }] });
    const screenshot = async name => {
      const shot = await call('browsingContext.captureScreenshot', { context, origin: 'viewport' });
      fs.writeFileSync(path.join(outputDir, `${name}.png`), Buffer.from(shot.data, 'base64'));
    };
    const expect = (condition, label) => { if (!condition) failures.push(label); };

    for (const width of [1440, 768, 390, 320]) {
      await navigate('index', width);
      let collapsed;
      if (width <= 767) {
        await evaluate(`(()=>{document.querySelector('.navbar-toggle').click();return true})()`);
        await wait(450);
        collapsed = await state();
        expect(collapsed.collapseOpen, `index@${width}: mobile navigation did not open`);
        expect(collapsed.panel.paddingTop === 24 && collapsed.panel.paddingBottom === 24, `index@${width}: mobile menu padding is not 24px`);
        expect(Math.abs(collapsed.panel.navTop - collapsed.panel.top - 24) <= 1, `index@${width}: empty space above first menu item`);
        expect(Math.abs(collapsed.panel.bottom - collapsed.panel.navBottom - 24) <= 1, `index@${width}: empty space below last menu item`);
        expect(collapsed.panel.scrollHeight <= collapsed.panel.clientHeight + 1, `index@${width}: collapsed menu scrolls unnecessarily`);
        await screenshot(`index-${width}-collapsed`);
      }

      if (width === 1440) {
        const rect = await evaluate(`document.querySelector('.portfolio-menu-heading > a').getBoundingClientRect().toJSON()`);
        await call('input.performActions', { context, actions: [{ type: 'pointer', id: 'nav-mouse', parameters: { pointerType: 'mouse' }, actions: [{ type: 'pointerMove', x: Math.round(rect.x + rect.width / 2), y: Math.round(rect.y + rect.height / 2), duration: 0 }] }] });
        await wait(100);
      } else if (width <= 767) {
        const rect = await evaluate(`document.querySelector('.portfolio-submenu-toggle').getBoundingClientRect().toJSON()`);
        await call('input.performActions', { context, actions: [{ type: 'pointer', id: `nav-touch-${width}`, parameters: { pointerType: 'touch' }, actions: [
          { type: 'pointerMove', x: Math.round(rect.x + rect.width / 2), y: Math.round(rect.y + rect.height / 2), duration: 0 },
          { type: 'pointerDown', button: 0 }, { type: 'pointerUp', button: 0 }
        ] }] });
      } else {
        await evaluate(`(()=>{document.querySelector('.portfolio-submenu-toggle').click();return true})()`);
      }

      const open = await state();
      expect(open.open && open.expanded === 'true' && open.visible, `index@${width}: submenu did not expand`);
      expect(open.scrollWidth <= open.viewport + 1, `index@${width}: horizontal overflow`);
      expect(open.sub.x >= -1 && open.sub.x + open.sub.width <= width + 1, `index@${width}: submenu extends beyond viewport`);
      if (width <= 767) {
        expect(open.panel.scrollHeight > collapsed.panel.scrollHeight + 1, `index@${width}: expanded menu did not grow`);
        if (open.panel.scrollHeight <= open.panel.clientHeight + 1) expect(open.panel.height > collapsed.panel.height + 1, `index@${width}: expanded menu height stayed fixed`);
        expect(open.panel.paddingTop === 24 && open.panel.paddingBottom === 24, `index@${width}: expanded menu padding changed`);
        expect(Math.abs(open.panel.navTop - open.panel.top - 24) <= 1, `index@${width}: expanded menu has extra top space`);
        if (open.panel.scrollHeight <= open.panel.clientHeight + 1) {
          expect(Math.abs(open.panel.bottom - open.panel.navBottom - 24) <= 1, `index@${width}: expanded menu has extra bottom space`);
        } else {
          expect(Math.abs(open.panel.height - (open.viewportHeight - 64)) <= 1, `index@${width}: overflowing menu is not viewport-limited`);
        }
      }
      await screenshot(`index-${width}-submenu`);

      if (width <= 767) {
        const reachable = await evaluate(`(()=>{const collapse=document.querySelector('.navbar-collapse');collapse.scrollTop=collapse.scrollHeight;const last=document.querySelector('.portfolio-submenu li:last-child a').getBoundingClientRect();const panel=collapse.getBoundingClientRect();return last.bottom<=panel.bottom+1&&last.top>=panel.top-1})()`);
        expect(reachable, `index@${width}: last project link cannot be reached by scrolling`);
        const rect = await evaluate(`(()=>{document.querySelector('.navbar-collapse').scrollTop=0;return document.querySelector('.portfolio-submenu-toggle').getBoundingClientRect().toJSON()})()`);
        await call('input.performActions', { context, actions: [{ type: 'pointer', id: `nav-touch-${width}`, parameters: { pointerType: 'touch' }, actions: [
          { type: 'pointerMove', x: Math.round(rect.x + rect.width / 2), y: Math.round(rect.y + rect.height / 2), duration: 0 },
          { type: 'pointerDown', button: 0 }, { type: 'pointerUp', button: 0 }
        ] }] });
        const collapsedAgain = await state();
        expect(!collapsedAgain.open && collapsedAgain.expanded === 'false', `index@${width}: submenu did not collapse`);
        expect(Math.abs(collapsedAgain.panel.height - collapsed.panel.height) <= 1, `index@${width}: menu height did not shrink after collapse`);
      }

      if (width === 1440) {
        await call('input.performActions', { context, actions: [{ type: 'pointer', id: 'nav-mouse', parameters: { pointerType: 'mouse' }, actions: [{ type: 'pointerMove', x: 10, y: 500, duration: 0 }] }] });
        expect(!(await state()).open, 'index@1440: mouse leave did not close submenu');
        const rect = await evaluate(`document.querySelector('.portfolio-submenu-toggle').getBoundingClientRect().toJSON()`);
        await call('input.performActions', { context, actions: [{ type: 'pointer', id: 'nav-mouse', parameters: { pointerType: 'mouse' }, actions: [
          { type: 'pointerMove', x: Math.round(rect.x + rect.width / 2), y: Math.round(rect.y + rect.height / 2), duration: 0 },
          { type: 'pointerDown', button: 0 }, { type: 'pointerUp', button: 0 }
        ] }] });
        expect(!(await state()).open, 'index@1440: mouse button did not close the hovered submenu');
        await call('input.performActions', { context, actions: [{ type: 'pointer', id: 'nav-mouse', parameters: { pointerType: 'mouse' }, actions: [
          { type: 'pointerDown', button: 0 }, { type: 'pointerUp', button: 0 }
        ] }] });
        expect((await state()).open, 'index@1440: mouse button did not reopen submenu');
        await pressKey('\uE00C');
        const escaped = await state();
        expect(!escaped.open && escaped.expanded === 'false' && escaped.toggleFocused, 'index@1440: Escape did not close submenu and restore focus');
      } else if (width === 768) {
        await evaluate(`(()=>{document.querySelector('.portfolio-submenu-toggle').click();return true})()`);
        expect(!(await state()).open, 'index@768: submenu did not collapse');
      }
      console.log(`index@${width}: ${failures.filter(item => item.includes(`@${width}`)).length ? 'FAIL' : 'PASS'} submenu interaction`);
    }

    await navigate('index', 390, 400);
    await evaluate(`(()=>{document.querySelector('.navbar-toggle').click();document.querySelector('.portfolio-submenu-toggle').click();return true})()`);
    await wait(450);
    const shortViewport = await state();
    expect(shortViewport.panel.scrollHeight > shortViewport.panel.clientHeight, 'index@390x400: expanded menu does not scroll when viewport is short');
    expect(Math.abs(shortViewport.panel.height - 336) <= 1, 'index@390x400: expanded menu exceeds available height');
    const lastReachable = await evaluate(`(()=>{const panel=document.querySelector('.navbar-collapse');panel.scrollTop=panel.scrollHeight;const last=panel.querySelector('.navbar-nav > li:last-child a').getBoundingClientRect();const box=panel.getBoundingClientRect();return last.bottom<=box.bottom-24+1&&last.top>=box.top-1})()`);
    expect(lastReachable, 'index@390x400: last navigation link is unreachable');
    await evaluate(`(()=>{document.querySelector('.portfolio-submenu-toggle').click();return true})()`);
    const shortCollapsed = await state();
    expect(shortCollapsed.panel.scrollHeight <= shortCollapsed.panel.clientHeight + 1, 'index@390x400: collapsed menu still scrolls');
    console.log(`index@390x400: ${failures.some(item => item.includes('@390x400')) ? 'FAIL' : 'PASS'} viewport overflow`);

    await navigate('index', 768, 500);
    const focused = await evaluate(`(()=>{const toggle=document.querySelector('.portfolio-submenu-toggle');toggle.focus();return document.activeElement===toggle})()`);
    expect(focused, 'index@768x500: submenu toggle could not receive focus');
    await pressKey('\uE007');
    const tabletShort = await state();
    expect(tabletShort.open && tabletShort.expanded === 'true' && tabletShort.visible && tabletShort.toggleFocused, 'index@768x500: keyboard Enter did not expand the submenu with focus retained');
    expect(tabletShort.sub.bottom <= 500 + 1, 'index@768x500: expanded submenu exceeds the short viewport');
    await pressKey('\uE007');
    const enterClosed = await state();
    expect(!enterClosed.open && enterClosed.expanded === 'false' && !enterClosed.visible && enterClosed.toggleFocused, 'index@768x500: keyboard Enter did not collapse the submenu');
    await pressKey('\uE00D');
    const spaceOpen = await state();
    expect(spaceOpen.open && spaceOpen.expanded === 'true' && spaceOpen.visible && spaceOpen.toggleFocused, 'index@768x500: keyboard Space did not expand the submenu');
    await pressKey('\uE00D');
    const spaceClosed = await state();
    expect(!spaceClosed.open && spaceClosed.expanded === 'false' && !spaceClosed.visible && spaceClosed.toggleFocused, 'index@768x500: keyboard Space did not collapse the submenu');
    await pressKey('\uE00D');
    await evaluate(`(()=>{document.querySelector('.portfolio-submenu a').focus();return true})()`);
    expect((await state()).open, 'index@768x500: submenu closed while focus moved to a project link');
    await pressKey('\uE00C');
    const escaped = await state();
    expect(!escaped.open && escaped.expanded === 'false' && !escaped.visible && escaped.toggleFocused, 'index@768x500: keyboard Escape did not collapse the submenu and restore toggle focus');
    await pressKey('\uE00D');
    await pressKey('\uE004');
    const firstProjectFocused = await evaluate(`document.activeElement===document.querySelector('.portfolio-submenu a')`);
    expect(firstProjectFocused && (await state()).open, 'index@768x500: Tab did not keep the submenu open while a project link was focused');
    const remainingProjectLinks = await evaluate(`document.querySelectorAll('.portfolio-submenu a').length`);
    for (let i = 0; i < remainingProjectLinks; i++) await pressKey('\uE004');
    const focusLeft = await state();
    const aboutFocused = await evaluate(`document.activeElement?.getAttribute('href')==='#about'`);
    expect(aboutFocused && !focusLeft.open && focusLeft.expanded === 'false' && !focusLeft.visible, 'index@768x500: Tab out of the submenu did not close it');
    console.log(`index@768x500: ${failures.some(item => item.includes('@768x500')) ? 'FAIL' : 'PASS'} keyboard and viewport`);

    for (const page of ['winetourism', 'project-template']) {
      await navigate(page, 390);
      await evaluate(`(()=>{document.querySelector('.navbar-toggle').click();return true})()`);
      await wait(450);
      const collapsed = await state();
      await evaluate(`(()=>{document.querySelector('.portfolio-submenu-toggle').click();return true})()`);
      const expanded = await state();
      expect(collapsed.panel.paddingTop === 24 && collapsed.panel.paddingBottom === 24, `${page}@390: collapsed menu padding differs`);
      expect(expanded.panel.scrollHeight > collapsed.panel.scrollHeight, `${page}@390: expanded menu did not grow`);
      expect(expanded.panel.scrollHeight <= expanded.panel.clientHeight + 1, `${page}@390: expanded menu scrolls unnecessarily`);
    }

    await navigate('index', 1440);
    await evaluate(`(()=>{document.querySelector('.portfolio-submenu a[href="winetourism.html"]').click();return true})()`);
    await wait(300);
    const destination = await evaluate(`location.pathname.endsWith('/winetourism.html')`);
    expect(destination, 'Homepage project link did not navigate to its HTML page');
    console.log(`Project link navigation: ${destination ? 'PASS' : 'FAIL'}`);

    await navigate('winetourism', 1440);
    const active = await evaluate(`(()=>{const link=document.querySelector('.portfolio-submenu a[aria-current="page"]');return {href:link?.getAttribute('href'),color:link?getComputedStyle(link).color:null}})()`);
    expect(active.href === 'winetourism.html' && active.color === 'rgb(247, 147, 39)', 'Current project link is not visibly active');
    console.log(`Current project state: ${active.href === 'winetourism.html' && active.color === 'rgb(247, 147, 39)' ? 'PASS' : 'FAIL'}`);
    await evaluate(`(()=>{document.querySelector('.portfolio-submenu-toggle').click();return true})()`);
    await screenshot('winetourism-1440-submenu');

    for (const width of [1440, 390]) {
      await navigate('index', width);
      await evaluate(`(()=>{window.scrollTo(0,document.querySelector('#work').offsetTop);return true})()`);
      await wait(1200);
      await screenshot(`index-${width}-work`);
    }

    console.log(`Portfolio submenu checks: ${failures.length} failures. Screenshots: ${outputDir}`);
    if (failures.length) { console.error(failures.join('\n')); process.exitCode = 1; }
  } finally {
    if (sessionCreated) try { await call('session.end'); } catch (error) { console.error('Could not end Firefox session:', error.message); }
    socket.close();
  }
}

main().catch(error => { console.error(error); process.exitCode = 1; });
