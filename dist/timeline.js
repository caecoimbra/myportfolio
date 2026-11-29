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
  let automaticTimer;
  let scrollFrame = null;
  let manual = false;
  let scrollEnabled = false;
  let desiredPeriod = 0;
  let readStartedAt = performance.now();
  let scrollStart = 0, scrollTravel = 1;
  let wasVisible = false;

  function takeControl() {
    manual = true;
    clearTimeout(automaticTimer);
  }

  function followScroll() {
    scrollFrame = null;
    clearTimeout(automaticTimer);
    if (!scrollEnabled || manual || document.hidden || reducedMotion.matches) return;
    const rect = root.getBoundingClientRect();
    if (rect.bottom < 100 || rect.top > innerHeight * .85) { wasVisible = false; return; }
    if (!wasVisible) { wasVisible = true; readStartedAt = performance.now(); }
    const progress = Math.max(0, Math.min(1, (window.scrollY - scrollStart) / scrollTravel));
    desiredPeriod = Math.min(periods.length - 1, Math.floor(progress * periods.length));
    if (desiredPeriod === selectedPeriod || drawerPhase !== 'open' || !featured.classList.contains('is-open')) return;
    const remaining = 1800 - (performance.now() - readStartedAt);
    if (remaining > 0) automaticTimer = setTimeout(queueScroll, remaining);
    else selectPeriod(selectedPeriod + Math.sign(desiredPeriod - selectedPeriod));
  }

  function queueScroll() {
    if (section && scrollFrame === null) scrollFrame = requestAnimationFrame(followScroll);
  }

  function measureScroll() {
    if (!section) return;
    const headerHeight = document.querySelector('.header')?.getBoundingClientRect().height || 80;
    const pin = headerHeight + 16;
    scrollEnabled = !reducedMotion.matches && root.offsetHeight < innerHeight - pin - 30;
    section.toggleAttribute('data-scroll-timeline', scrollEnabled);
    scrollTravel = innerHeight * 1.8;
    section.style.setProperty('--journey-travel', scrollTravel + 'px');
    section.style.setProperty('--journey-pin', pin + 'px');
    const intro = section.querySelector('.journey__intro');
    scrollStart = intro.getBoundingClientRect().bottom + window.scrollY - pin;
    queueScroll();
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
      readStartedAt = performance.now();
      queueScroll();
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

  range.addEventListener('input', () => { takeControl(); selectPeriod(Number(range.value)); });
  buttons.forEach(button => button.addEventListener('click', () => { takeControl(); selectPeriod(Number(button.dataset.index)); }));
  haloControl.addEventListener('click', () => {
    root.classList.toggle('halo-paused', !root.classList.contains('halo-paused'));
    updateLanguage();
  });
  document.addEventListener('portfolio:languagechange', () => { updateLanguage(); measureScroll(); });
  reducedMotion.addEventListener?.('change', event => {
    measureScroll();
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
  if (section) {
    featured.addEventListener('transitionend', event => {
      if (event.target === featured.querySelector('.drawer-content') &&
          event.propertyName === 'opacity' && featured.classList.contains('is-open')) {
        readStartedAt = performance.now();
        queueScroll();
      }
    });
    root.addEventListener('focusin', takeControl);
    root.addEventListener('pointerdown', event => {
      if (event.pointerType !== 'touch') takeControl();
    }, { passive: true });
    window.addEventListener('scroll', queueScroll, { passive: true });
    window.addEventListener('resize', measureScroll);
    document.addEventListener('visibilitychange', () => {
      readStartedAt = performance.now();
      if (document.hidden) clearTimeout(automaticTimer);
      else queueScroll();
    });
    measureScroll();
    document.fonts?.ready.then(measureScroll);
  }
})();
