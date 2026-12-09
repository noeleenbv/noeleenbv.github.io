/* Browser-side check of every Ascenta organisation logo rotation state. */
async function checkAscentaLogos() {
  const expected = [
    ['sierra', 'medicins', 'ready-refresh', 'ifaw', 'heifer', 'aspca'],
    ['american-ccbf', 'habitat', 'dav', 'un-wfp', 'child-fund', 'no-kid-hungry'],
    ['asdf', 'cmt', 'food-ww', 'ftc', 'the-nature', 'uso']
  ];
  const grid = document.querySelector('.asc-organization-grid');
  if (!grid) return { logoGridFound: false };
  const slots = [...grid.querySelectorAll('.asc-organization-slot')];
  const failed = new Set();
  const labelStates = [];
  const localImage = image => image && new URL(image.currentSrc || image.src, document.baseURI).protocol === 'file:';
  document.addEventListener('error', event => {
    if (event.target instanceof HTMLImageElement && localImage(event.target)) failed.add(event.target.src);
  }, true);
  const waitFor = async predicate => {
    const deadline = Date.now() + 6500;
    while (Date.now() < deadline) {
      if (predicate()) return true;
      await new Promise(resolve => setTimeout(resolve, 100));
    }
    return false;
  };
  const state = async names => {
    const reached = await waitFor(() => slots.every((slot, index) =>
      [...slot.querySelectorAll('img')].some(image => !image.classList.contains('is-hidden') &&
        new URL(image.src).pathname.endsWith('/org-logo-' + names[index] + '.webp'))));
    if (!reached) return false;
    const images = slots.map(slot => [...slot.querySelectorAll('img')].find(image => !image.classList.contains('is-hidden')));
    images.forEach(image => { image.loading = 'eager'; });
    const loaded = await waitFor(() => images.every(image => image.complete && image.naturalWidth > 0));
    if (!loaded) return false;
    const decoded = await Promise.all(images.map(image => image.decode().then(() => true, () => {
      failed.add(image.src);
      return false;
    })));
    labelStates.push(slots.map(slot => slot.getAttribute('aria-label')));
    return decoded.every(Boolean) && images.every(image => image.complete && image.naturalWidth > 0);
  };

  grid.scrollIntoView({ block: 'center' });
  const firstSet = await state(expected[0]);
  const secondSet = await state(expected[1]);
  const thirdSet = await state(expected[2]);
  const wrapsToFirst = await state(expected[0]);

  // Force remaining lazy local images to decode, and inspect the preloaded logo
  // layer as well as the visible one. This catches failed local requests even
  // when the browser does not surface an image error in the console.
  const localImages = [...document.images].filter(localImage);
  localImages.forEach(image => { image.loading = 'eager'; });
  const loaded = await Promise.all(localImages.map(image => image.decode().then(() => true, () => {
    failed.add(image.src);
    return false;
  })));
  return {
    sixSlots: slots.length === 6,
    firstSet,
    secondSet,
    thirdSet,
    wrapsToFirst,
    labelsRotate: labelStates.length === 4 && labelStates[0].every((label, index) =>
      label && labelStates[1][index] !== label && labelStates[2][index] !== labelStates[1][index] && labelStates[3][index] === label),
    localImagesLoad: loaded.every(Boolean) && localImages.every(image => image.naturalWidth > 0),
    failedLocalRequests: failed.size === 0 || [...failed].join(', '),
    diagnostics: firstSet && secondSet && thirdSet && wrapsToFirst ? true : {
      visibility: document.visibilityState,
      reducedMotion: matchMedia('(prefers-reduced-motion: reduce)').matches,
      gridPosition: grid.getBoundingClientRect().toJSON(),
      labels: slots.map(slot => slot.getAttribute('aria-label')),
      visiblePaths: slots.map(slot => [...slot.querySelectorAll('img')].find(image => !image.classList.contains('is-hidden'))?.src)
    }
  };
}

module.exports = { checkAscentaLogos };
