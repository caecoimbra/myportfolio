(() => {
  const root = document.querySelector('#journey-slider');
  const fallback = document.querySelector('#timeline-fallback');
  const timing = { travel: 800, connector: 200, closing: 400 };
  const periods = [
    { date: '2013 — 2015', title: 'earlyTitle', description: 'earlyDescription' },
    { date: '2021 — 2022', title: 'educationTitle', description: 'educationDescription' },
    { date: '2022 — 2025', title: 'cxTitle', description: 'cxDescription' },
    { date: '2023', title: 'developmentTitle', description: 'developmentDescription' },
    { date: null, title: 'nowTitle', description: 'nowDescription' },
  ];
  const featured = root.querySelector('.featured');
  const range = root.querySelector('.time-range');
  const periodGroup = root.querySelector('.periods');
  const buttons = root.querySelectorAll('.period-choice');
  const sliderGrid = root.querySelector('.slider-grid');
  const sliderHandle = root.querySelector('.slider-handle');
  const sliderDust = root.querySelector('.slider-dust');
  const drawerLine = root.querySelector('.drawer-line');
  const haloControl = root.querySelector('.halo-control');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  root.style.setProperty('--travel-duration', `${timing.travel}ms`);
  root.style.setProperty('--connector-duration', `${timing.connector}ms`);
  let trailFrame = null;
  let selectedPeriod = 0;
  let displayedPeriod = 0;
  let handlePeriod = 0;
  let sparkleCount = 0;
  let drawerPhase = 'open';
  let departureTimer;
  let arrivalTimer;
  let revealTimer;
  const section = root.closest?.('#trajetoria');
  let sequence;

  function headerHeight() {
    return document.querySelector('.header')?.getBoundingClientRect().height || 80;
  }

  function chapterAnchor() {
    return section.getBoundingClientRect().top + window.scrollY - headerHeight();
  }

  function measureSequence() {
    if (!section) return;
    section.style.setProperty('--journey-header', headerHeight() + 'px');
    section.toggleAttribute('data-step-timeline',
      Boolean(window.createScrollSequence) && !reducedMotion.matches);
    sequence?.refresh();
  }

  function entryAt(index) {
    const entry = periods[index];
    const copy = translations[language];
    return { date: entry.date || copy.today, title: copy[entry.title], description: copy[entry.description] };
  }

  function updatePanel(index) {
    displayedPeriod = index;
    const entry = entryAt(index);
    featured.querySelector('.date').textContent = entry.date;
    featured.querySelector('strong').textContent = entry.title;
    featured.querySelector('p').textContent = entry.description;
  }

  function updateLanguage() {
    const copy = translations[language];
    updatePanel(displayedPeriod);
    range.setAttribute('aria-label', copy.timelineRange);
    periodGroup.setAttribute('aria-label', copy.timelinePeriods);
    const selected = entryAt(selectedPeriod);
    range.setAttribute('aria-valuetext', `${selected.date}: ${selected.title}`);
    buttons.forEach((button, index) => {
      const entry = entryAt(index);
      button.setAttribute('aria-label', `${entry.date}: ${entry.title}`);
    });
    haloControl.textContent = root.classList.contains('halo-paused') ? copy.timelineResume : copy.timelinePause;
  }

  function showTrail() {
    if (trailFrame !== null) cancelAnimationFrame(trailFrame);
    if (reducedMotion.matches) return;
    let previousX = null;
    let previousTime = 0;
    const until = performance.now() + timing.travel + 40;
    function draw(now) {
      if (reducedMotion.matches) { trailFrame = null; return; }
      const rect = sliderHandle.getBoundingClientRect();
      const x = rect.left + rect.width / 2 - sliderGrid.getBoundingClientRect().left;
      if (previousX === null) previousX = x;
      if (Math.abs(x - previousX) >= 1.5 && now - previousTime >= 35) {
        const sparkle = document.createElement('span');
        sparkle.className = 'sparkle';
        sparkle.style.left = `${x}px`;
        sparkle.style.setProperty('--size', `${4 + sparkleCount % 2}px`);
        sparkle.style.setProperty('--rise', `${8 + sparkleCount % 3 * 3}px`);
        sliderDust.appendChild(sparkle);
        setTimeout(() => sparkle.remove(), 950);
        sparkleCount++;
        previousX = x;
        previousTime = now;
      }
      if (now < until) trailFrame = requestAnimationFrame(draw);
      else trailFrame = null;
    }
    trailFrame = requestAnimationFrame(draw);
  }

  function openDrawer(index) {
    drawerPhase = 'open';
    drawerLine.style.left = `${index * 25}%`;
    const offset = 14 - index * 7;
    featured.style.setProperty('--frame-anchor', `calc(${index * 25}% ${offset < 0 ? '-' : '+'} ${Math.abs(offset)}px)`);
    updatePanel(index);
    drawerLine.classList.add('is-open');
    const reveal = () => {
      featured.classList.add('is-open');
    };
    if (reducedMotion.matches) reveal();
    else revealTimer = setTimeout(reveal, timing.connector);
  }

  function travelToSelectedPeriod() {
    if (selectedPeriod === handlePeriod) { openDrawer(selectedPeriod); return; }
    drawerPhase = 'travelling';
    handlePeriod = selectedPeriod;
    sliderHandle.style.left = `${selectedPeriod * 25}%`;
    showTrail();
    clearTimeout(arrivalTimer);
    arrivalTimer = setTimeout(() => openDrawer(selectedPeriod), timing.travel);
  }

  function selectPeriod(index) {
    if (!periods[index]) return;
    if (index !== selectedPeriod) {
      selectedPeriod = index;
      if (reducedMotion.matches) {
        clearTimeout(departureTimer);
        clearTimeout(arrivalTimer);
        clearTimeout(revealTimer);
        handlePeriod = index;
        sliderHandle.style.left = `${index * 25}%`;
        openDrawer(index);
      } else if (drawerPhase === 'travelling') {
        travelToSelectedPeriod();
      } else if (drawerPhase !== 'closing') {
        clearTimeout(arrivalTimer);
        clearTimeout(revealTimer);
        featured.classList.remove('is-open');
        drawerLine.classList.remove('is-open');
        drawerPhase = 'closing';
        departureTimer = setTimeout(travelToSelectedPeriod, timing.closing);
      }
    }
    range.value = String(index);
    const entry = entryAt(index);
    range.setAttribute('aria-valuetext', `${entry.date}: ${entry.title}`);
    buttons.forEach((button, position) => button.setAttribute('aria-pressed', String(position === index)));
  }

  range.addEventListener('input', () => selectPeriod(Number(range.value)));
  buttons.forEach(button => button.addEventListener('click', () => selectPeriod(Number(button.dataset.index))));
  haloControl.addEventListener('click', () => {
    root.classList.toggle('halo-paused', !root.classList.contains('halo-paused'));
    updateLanguage();
  });
  document.addEventListener('portfolio:languagechange', () => { updateLanguage(); measureSequence(); });
  reducedMotion.addEventListener?.('change', event => {
    measureSequence();
    if (!event.matches) return;
    clearTimeout(departureTimer);
    clearTimeout(arrivalTimer);
    clearTimeout(revealTimer);
    handlePeriod = selectedPeriod;
    sliderHandle.style.left = `${selectedPeriod * 25}%`;
    openDrawer(selectedPeriod);
  });
  updateLanguage();
  fallback.hidden = true;
  root.hidden = false;
  if (section && window.createScrollSequence) {
    measureSequence();
    sequence = window.createScrollSequence({
      element: section,
      anchor: chapterAnchor,
      enabled: () => !reducedMotion.matches &&
        section.offsetHeight <= innerHeight - headerHeight() + 1,
      count: periods.length,
      getIndex: () => selectedPeriod,
      select: selectPeriod,
      ready: () => drawerPhase === 'open' && selectedPeriod === displayedPeriod &&
        featured.classList.contains('is-open') &&
        Number(getComputedStyle(featured.querySelector('.drawer-content')).opacity) > .999,
      enter: direction => selectPeriod(direction > 0 ? 0 : periods.length - 1),
      exit: direction => direction > 0
        ? document.querySelector('#contato').getBoundingClientRect().top + window.scrollY - headerHeight()
        : Math.max(0, chapterAnchor() - innerHeight * .9),
    });
    window.addEventListener('resize', measureSequence);
    document.fonts?.ready.then(measureSequence);
  }
})();
