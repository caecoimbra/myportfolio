const hero = document.querySelector('.genesis');
const viewport = hero.querySelector('.genesis__viewport');
const header = document.querySelector('.header');
const coin = hero.querySelector('.coin');
const guide = hero.querySelector('.genesis__guide');
const art = hero.querySelector('.studio-shot');
const avatar = art.querySelector('[data-studio-avatar]');
const shell = hero.querySelector('.genesis__shell');
const chapter = hero.querySelector('.studio-chapter__shell');

const introActions = hero.querySelector('.genesis__actions');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const resumeLink = hero.querySelector('.genesis__actions a[download]');
function positionResumeGlint(event) {
  if (reduced.matches) return;
  const bounds = resumeLink.getBoundingClientRect();
  resumeLink.style.setProperty('--glint-x', (event.clientX - bounds.left) + 'px');
  resumeLink.style.setProperty('--glint-y', (event.clientY - bounds.top) + 'px');
}
resumeLink?.addEventListener('pointerenter', positionResumeGlint);
resumeLink?.addEventListener('pointermove', positionResumeGlint);
resumeLink?.addEventListener('pointerdown', event => {
  positionResumeGlint(event);
  if (event.pointerType === 'touch') resumeLink.dataset.pressed = '';
});
function releaseResumeGlint() {
  delete resumeLink.dataset.pressed;
}
resumeLink?.addEventListener('pointerup', releaseResumeGlint);
resumeLink?.addEventListener('pointercancel', releaseResumeGlint);
resumeLink?.addEventListener('lostpointercapture', releaseResumeGlint);
const shortScreen = matchMedia('(max-height: 32rem)');
const useStaticLayout = () => reduced.matches || shortScreen.matches;
let startY = 0, travel = 1, frame = 0, progress = 0, showPhoto = true;
let visualProgress = 0, previousFrame;
const flipShot = { value: 0, target: 0, from: 0, start: 0, duration: 1100 };
const emergeShot = { value: 0, target: 0, from: 0, start: 0, duration: 520 };
const turnShot = { value: 0, target: 0, from: 0, start: 0, duration: 560 };
const deskShot = { value: 0, target: 0, from: 0, start: 0, duration: 780 };
let shotsReady = false;
let photoReadyAt = null;
const photoHold = 480;
const bio = hero.querySelector('.studio-bio');
let bioPlayed = false, bioLimit = null, releaseTimer = 0;

function releaseBioLimit() {
  bioLimit = null;
  if (releaseTimer) clearTimeout(releaseTimer);
  releaseTimer = 0;
}

function prepareBioStop(event) {
  if (innerWidth >= 850 || useStaticLayout() || bioPlayed || bioLimit !== null) return;
  if (event.ctrlKey || event.target.closest?.('dialog, .nav.is-open, .appearance__panel, .studio-screen__body')) return;
  const position = (window.scrollY - startY) / travel;
  if (position < .62) bioLimit = Math.min(.60, Math.max(.44, position));
}

function keepBioInView() {
  if (bioLimit === null) return;
  const stop = Math.round(startY + travel * bioLimit);
  if (window.scrollY <= stop) return;
  window.scrollTo({top: stop, behavior: 'instant'});
  // An unavailable image or a user stylesheet disabling animation must never trap scrolling.
  if (!releaseTimer) releaseTimer = setTimeout(() => {
    bioPlayed = true;
    releaseBioLimit();
  }, 8000);
}

const bioCues = new Map([
  ['bio-title-reveal', 'bioTitle'],
  ['bio-lines-reveal', 'bioLines'],
]);
bio.addEventListener('animationstart', event => {
  const cue = bioCues.get(event.animationName);
  if (!cue || useStaticLayout() || hero.dataset.bioVisible !== 'true') return;
  const bounds = event.target.getBoundingClientRect();
  if (bounds.bottom <= 0 || bounds.top >= innerHeight) return;
  globalThis.playPortfolioCue?.(cue, {maxDelay: 140, queueWhileBlocked: false});
});
bio.addEventListener('animationend', event => {
  if (event.animationName === 'bio-lines-reveal') {
    bioPlayed = true;
    releaseBioLimit();
  }
});
window.addEventListener('touchstart', event => {
  if (event.touches.length > 1) releaseBioLimit();
  else prepareBioStop(event);
}, {passive: true});
window.addEventListener('wheel', event => {
  if (event.deltaY > 0) prepareBioStop(event);
}, {passive: true});
// Links, command palette actions and keyboard navigation can jump directly to their destinations.
document.addEventListener('click', releaseBioLimit, true);
document.addEventListener('keydown', releaseBioLimit);
window.addEventListener('hashchange', releaseBioLimit);
window.addEventListener('pagehide', releaseBioLimit);

function advanceShot(shot, target, time, snap) {
  if (snap) {
    shot.value = shot.target = shot.from = target;
  } else {
    if (target !== shot.target) {
      shot.from = shot.value;
      shot.target = target;
      shot.start = time;
    }
    const duration = shot.duration * Math.abs(shot.target - shot.from);
    const amount = duration ? phase(time - shot.start, 0, duration) : 1;
    shot.value = shot.from + (shot.target - shot.from) * amount;
    if (amount < 1) queueDraw();
  }
  return shot.value;
}

function phase(value, start, end) {
  const t = Math.max(0, Math.min(1, (value - start) / (end - start)));
  return t * t * (3 - 2 * t);
}
function localGreeting(date, english) {
  const hour = date.getHours();
  const period = hour < 5 || hour >= 18 ? 2 : hour < 12 ? 0 : 1;
  return (english ? ['Good morning, I’m', 'Good afternoon, I’m', 'Good evening, I’m'] :
    ['Bom dia, eu sou', 'Boa tarde, eu sou', 'Boa noite, eu sou'])[period];
}

function typeText(node, text, delay) {
  const accessible = document.createElement('span');
  accessible.className = 'visually-hidden';
  accessible.textContent = text;
  const letters = document.createElement('span');
  letters.setAttribute('aria-hidden', 'true');
  Array.from(text).forEach((character, index) => {
    const letter = document.createElement('span');
    letter.className = 'genesis__letter';
    letter.textContent = character;
    letter.style.setProperty('--delay', (delay + index * 22) + 'ms');
    letters.append(letter);
  });
  node.replaceChildren(accessible, letters);
}

function localize() {
  const english = document.documentElement.lang === 'en';
  const date = new Date();
  const greeting = hero.querySelector('[data-greeting]');
  const clock = hero.querySelector('time');
  clock.textContent = new Intl.DateTimeFormat(english ? 'en' : 'pt-BR', {
    hour: '2-digit', minute: '2-digit', hourCycle: 'h23'
  }).format(date);
  clock.dateTime = date.toISOString();
  clock.hidden = useStaticLayout() || innerWidth < 850;
  const heading = hero.querySelector('h1');
  const first = heading.firstElementChild, last = heading.lastElementChild;
  first.textContent = 'Caetano';
  last.textContent = 'Coimbra.';
  if (clock.hidden) {
    greeting.textContent = localGreeting(date, english);
  } else {
    typeText(greeting, localGreeting(date, english), 530);
  }

}

function draw(time = performance.now()) {
  frame = 0;
  const english = document.documentElement.lang === 'en';
  if (useStaticLayout()) {
    coin.style.setProperty('--coin-angle', showPhoto ? '180deg' : '0deg');
    coin.setAttribute('aria-label', english ? (showPhoto ? 'Show engraving' : 'Show portrait') : (showPhoto ? 'Ver gravura' : 'Ver retrato'));
    window.setStudioAvatarPose?.(avatar, 1, 1);
    return;
  }
  keepBioInView();
  progress = window.scrollY <= 0 ? 0 : Math.max(0, Math.min(1, (window.scrollY - startY) / travel));
  if (progress <= .25) bioPlayed = false;
  // Scroll selects a shot. Its clock completes the motion even after input
  // stops, while the separate return threshold prevents boundary flicker.
  const atStart = progress === 0;
  const snap = !shotsReady || atStart;
  // An already visible coin keeps turning when the page reaches the top.
  const snapFlip = !shotsReady || (atStart && emergeShot.value === 1);
  const flipTarget = progress >= .025 ? 1 : progress <= .005 ? 0 : flipShot.target;
  if (!snapFlip && flipTarget !== flipShot.target && window.scrollY < startY + travel) globalThis.playPortfolioCue?.('coin');
  const flip = advanceShot(flipShot, flipTarget, time, snapFlip);
  if (snapFlip) photoReadyAt = flip === 1 ? time - photoHold : null;
  else if (flip < 1) photoReadyAt = null;
  else if (photoReadyAt === null) photoReadyAt = time;
  const wantsAvatar = progress >= .13 || (progress > .10 && emergeShot.target === 1);
  const photoReady = flip === 1 && time - photoReadyAt >= photoHold && avatar.dataset.studioPortrait !== 'loading';
  if (wantsAvatar && flip === 1 && time - photoReadyAt < photoHold) queueDraw();
  const emerge = advanceShot(emergeShot, wantsAvatar && photoReady ? 1 : 0, time, snap);
  const turnTarget = progress >= .30 && (snap || emerge === 1) ? 1 : progress <= .25 ? 0 : turnShot.target;
  const turn = advanceShot(turnShot, turnTarget, time, snap);
  const deskTarget = progress >= .77 && (snap || turn === 1) && avatar.dataset.studioDesk !== 'loading'
    ? 1 : progress <= .69 ? 0 : deskShot.target;
  const deskWasReady = deskShot.value === 1;
  const pullback = advanceShot(deskShot, deskTarget, time, snap);
  if (!deskWasReady && pullback === 1) document.dispatchEvent(new Event('portfolio:studio-ready'));
  shotsReady = true;
  // Interpolate wheel notches on the display clock while keeping anchors,
  // large seeks and the browser's native scroll position immediate.
  const delta = progress - visualProgress;
  if (time > previousFrame && Math.abs(delta) < .15 && Math.abs(delta) > .0002) {
    const millis = time - previousFrame;
    visualProgress += delta * (1 - Math.exp(-(millis > 100 ? 16.7 : millis) / 50));
    queueDraw();
  } else {
    visualProgress = progress;
  }
  previousFrame = time;
  const introduce = turn;
  const clear = phase(visualProgress, .62, .77) * turn;
  const shift = pullback;
  const bioVisible = (innerWidth < 850 ? turn === 1 && pullback === 0 : turn >= .4) && clear < .94;
  if (bioVisible !== (hero.dataset.bioVisible === 'true')) {
    if (bioVisible) bioPlayed = false;
    hero.dataset.bioVisible = String(bioVisible);
  }

  coin.style.setProperty('--coin-angle', (180 * flip) + 'deg');
  coin.style.setProperty('--coin-lift', (-10 * Math.sin(Math.PI * flip)) + 'px');
  coin.style.setProperty('--portrait-opacity', 1 - emerge);
  hero.style.setProperty('--emerge', emerge);
  hero.style.setProperty('--introduce', introduce);
  hero.style.setProperty('--clear', clear);
  hero.style.setProperty('--shift', shift);
  hero.style.setProperty('--descent', phase(visualProgress, .60, .76) * (1 - pullback));
  window.setStudioAvatarPose?.(avatar, turn, pullback, emerge > 0, flipTarget === 1);

  // Faded controls leave the tab order. The biography stays available to readers.

  introActions.inert = clear > .96;
  coin.inert = clear > .96;
  coin.setAttribute('aria-label', english ? 'Advance the portrait scene' : 'Avançar a cena do retrato');
}

function queueDraw() {
  if (!frame) frame = requestAnimationFrame(draw);
}

function measure() {
  const stage = hero.querySelector('.genesis__stage');
  shell.style.setProperty('--stage-x', (stage.offsetLeft + stage.offsetWidth / 2) + 'px');
  shell.style.setProperty('--stage-center', (stage.offsetTop + stage.offsetHeight / 2) + 'px');
  const headerHeight = header.getBoundingClientRect().height;
  hero.style.setProperty('--header-height', headerHeight + 'px');
  const top = Math.min(headerHeight, Math.max(0, innerHeight - viewport.offsetHeight));
  travel = Math.max(850, innerHeight * (innerWidth < 850 ? 1.9 : 2.55));
  startY = hero.getBoundingClientRect().top + window.scrollY - top;
  hero.style.setProperty('--shot-height', viewport.offsetHeight + 'px');
  hero.style.setProperty('--pin-top', top + 'px');
  hero.style.setProperty('--travel', travel + 'px');
  queueDraw();
}

function configureMotion() {
  releaseBioLimit();
  bioPlayed = false;
  shotsReady = false;
  hero.dataset.play = useStaticLayout() ? 'static' : 'scroll';
  guide.hidden = useStaticLayout();
  if (useStaticLayout()) {
    chapter.prepend(art);
    [introActions, coin].forEach(el => { el.inert = false; });
    coin.style.removeProperty('--portrait-opacity');
    coin.style.removeProperty('--coin-lift');
  } else {
    shell.append(art);
  }
  localize();
  measure();
  draw();
}

coin.disabled = false;
coin.addEventListener('click', () => {
  if (useStaticLayout()) {
    showPhoto = !showPhoto;
    globalThis.playPortfolioCue?.('coin');
    draw();
    return;
  }
  const stop = [.26, .55, 1].find(value => value > progress + .02) ?? 1;
  window.scrollTo({ top: startY + stop * travel, behavior: 'smooth' });
});
window.addEventListener('scroll', () => {
  if (useStaticLayout()) return;
  keepBioInView();
  if (progress === 1 && window.scrollY >= startY + travel) return;
  if (progress === 0 && window.scrollY <= startY) return;
  queueDraw();
}, { passive: true });
window.addEventListener('resize', () => {
  if (innerWidth >= 850) releaseBioLimit();
  measure();
});
reduced.addEventListener('change', configureMotion);
shortScreen.addEventListener('change', configureMotion);
document.addEventListener('portfolio:languagechange', () => { localize(); measure(); });
document.addEventListener('portfolio:portrait-ready', queueDraw);
document.addEventListener('portfolio:desk-ready', queueDraw);
new ResizeObserver(measure).observe(viewport);
configureMotion();
