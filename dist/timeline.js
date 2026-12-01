(() => {
  const root = document.querySelector('#journey-slider');
  const fallback = document.querySelector('#timeline-fallback');
  const timing = { travel: 800, connector: 200, closing: 400 };
  const periods = [
    { date: '2013 — 2015', title: 'earlyTitle', description: 'earlyDescription' },
    { date: '2021 — 2022', title: 'educationTitle', description: 'educationDescription' },
    { date: '2022 — 2026', title: 'cxTitle', description: 'cxDescription' },
    { date: '2023', title: 'developmentTitle', description: 'developmentDescription' },
    { date: null, title: 'nowTitle', description: 'nowDescription' },
  ];
  const featured = root.querySelector('.featured');
  const drawerContent = featured.querySelector('.drawer-content');
  const range = root.querySelector('.time-range');
  const periodGroup = root.querySelector('.periods');
  const buttons = root.querySelectorAll('.period-choice');
  const sliderGrid = root.querySelector('.slider-grid');
  const drawerLine = root.querySelector('.drawer-line');
  const haloControl = root.querySelector('.halo-control');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const touchInput = window.matchMedia('(pointer: coarse)');
  root.style.setProperty('--travel-duration', `${timing.travel}ms`);
  root.style.setProperty('--connector-duration', `${timing.connector}ms`);
  let selectedPeriod = 0;
  let displayedPeriod = 0;
  let handlePeriod = 0;
  let drawerPhase = 'open';
  let departureTimer;
  let arrivalTimer;
  let revealTimer;
  let markerTimer;
  const section = root.closest?.('#trajetoria');
  let scrollReveal;

  if ('IntersectionObserver' in window) {
    const visibility = new IntersectionObserver(([entry]) => {
      root.classList.toggle('has-visible-episode', entry.isIntersecting);
    });
    visibility.observe(featured);
  } else {
    root.classList.add('has-visible-episode');
  }

  function headerHeight() {
    return document.querySelector('.header')?.getBoundingClientRect().height || 80;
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

  function moveHandle(index) {
    if (index === handlePeriod) return;
    handlePeriod = index;
    sliderGrid.style.setProperty('--period-index', index);
    if (!globalThis.playPortfolioCue) return;
    const bounds = root.getBoundingClientRect();
    if (bounds.bottom > 0 && bounds.top < innerHeight) globalThis.playPortfolioCue('swoosh');
  }

  function openDrawer(index, immediate = false) {
    drawerPhase = 'open';
    drawerLine.style.left = `${index * 25}%`;
    const offset = 14 - index * 7;
    featured.style.setProperty('--frame-anchor', `calc(${index * 25}% ${offset < 0 ? '-' : '+'} ${Math.abs(offset)}px)`);
    updatePanel(index);
    drawerLine.classList.add('is-open');
    const reveal = () => {
      featured.classList.add('is-open');
    };
    if (immediate || reducedMotion.matches) reveal();
    else revealTimer = setTimeout(reveal, timing.connector);
  }

  function travelToSelectedPeriod() {
    if (selectedPeriod === handlePeriod) { openDrawer(selectedPeriod); return; }
    drawerPhase = 'travelling';
    moveHandle(selectedPeriod);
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
        moveHandle(index);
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

  function showPeriodWithTrail(index) {
    if (index === selectedPeriod && drawerPhase === 'open' && featured.classList.contains('is-open')) return;
    clearTimeout(departureTimer);
    clearTimeout(arrivalTimer);
    clearTimeout(revealTimer);
    root.classList.add('is-following-scroll');
    clearTimeout(markerTimer);
    featured.classList.add('awaiting-marker');
    markerTimer = setTimeout(() => featured.classList.remove('awaiting-marker'), timing.travel);
    selectedPeriod = index;
    moveHandle(index);
    openDrawer(index, true);
    selectPeriod(index);
    scrollReveal?.cancel();
    scrollReveal = drawerContent.animate?.(
      [{ opacity: .72, transform: 'translateY(4px)' }, { opacity: 1, transform: 'translateY(0)' }],
      { duration: 220, easing: 'ease-out' },
    );
  }

  function selectManually(index) {
    if (touchInput.matches && !reducedMotion.matches) {
      showPeriodWithTrail(index);
      // Continue the next swipe from the date chosen on the pinned rail.
      if (section?.hasAttribute('data-scroll-scene')) {
        const distance = parseFloat(section.style.getPropertyValue('--scene-distance'));
        const top = parseFloat(section.style.getPropertyValue('--scene-top'));
        const offset = top - section.getBoundingClientRect().top;
        if (offset >= 0 && offset <= distance && Math.floor(offset / distance * periods.length) !== index) {
          window.scrollBy({ top: (index + .5) / periods.length * distance - offset, behavior: 'instant' });
        }
      }
      return;
    }
    scrollReveal?.cancel();
    root.classList.remove('is-following-scroll');
    selectPeriod(index);
  }

  range.addEventListener('input', () => selectManually(Number(range.value)));
  buttons.forEach(button => button.addEventListener('click', () => selectManually(Number(button.dataset.index))));
  haloControl.addEventListener('click', () => {
    root.classList.toggle('halo-paused', !root.classList.contains('halo-paused'));
    updateLanguage();
  });
  document.addEventListener('portfolio:languagechange', updateLanguage);
  reducedMotion.addEventListener?.('change', event => {
    if (!event.matches) return;
    scrollReveal?.cancel();
    clearTimeout(departureTimer);
    clearTimeout(arrivalTimer);
    clearTimeout(revealTimer);
    moveHandle(selectedPeriod);
    openDrawer(selectedPeriod);
  });
  updateLanguage();
  fallback.hidden = true;
  root.hidden = false;
  if (section && window.createScrollScene) {
    const shell = section.querySelector('.shell');
    const contact = document.querySelector('#contato');
    const narrow = window.matchMedia('(max-width: 849px)');
    let sendReady = true;
    contact?.querySelector('.studio-contact__surface').addEventListener('transitionstart', event => {
      if (event.target !== event.currentTarget || event.propertyName !== 'translate' || !sendReady
        || !contact.hasAttribute('data-contact-revealed')) return;
      sendReady = false;
      globalThis.playPortfolioCue?.('send');
    });
    // Let the introduction scroll past when only the controls and episode fit.
    function pinTop() {
      const header = headerHeight();
      if (!narrow.matches || shell.offsetHeight <= innerHeight - header) return header;
      return header + 8 - (root.getBoundingClientRect().top - shell.getBoundingClientRect().top);
    }
    window.createScrollScene({
      element: section,
      top: pinTop,
      enabled: () => shell.offsetHeight + pinTop() <= innerHeight,
      steps: periods.length,
      length: 1.65,
      render: showPeriodWithTrail,
      renderProgress(progress) {
        if (!contact) return;
        if (progress < .88) sendReady = true;
        const revealContact = progress >= .93;
        if (revealContact && !contact.hasAttribute('data-contact-revealed')) showPeriodWithTrail(periods.length - 1);
        contact.toggleAttribute('data-contact-revealed', revealContact);
      },
    });
    // The initial fragment can resolve before the scroll scenes reserve their space.
    if (contact && window.location.hash === '#contato') {
      requestAnimationFrame(() => {
        if (window.location.hash === '#contato') contact.scrollIntoView({ behavior: 'instant' });
      });
    }
  }
})();
