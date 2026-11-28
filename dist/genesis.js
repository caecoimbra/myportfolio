const hero = document.querySelector('.genesis');
const viewport = hero.querySelector('.genesis__viewport');
const header = document.querySelector('.header');
const canvas = hero.querySelector('canvas');
const coin = hero.querySelector('.coin');
const guide = hero.querySelector('.genesis__guide');
const narrative = hero.querySelector('.genesis__narrative');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const finePointer = matchMedia('(hover: hover) and (pointer: fine)');
const clamp = value => Math.max(0, Math.min(1, value));
const phase = (progress, start, end) => clamp((progress - start) / (end - start));
const performanceStart = .615;
const performanceEnd = .985;
let scene, loading, travel, startY, frame, progress = 0;
let visible = false, showStaticPhoto = true;
let gazeX = 0, gazeY = 0, targetX = 0, targetY = 0, lastDraw = 0;
let playback;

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
  clock.hidden = reduced.matches;
  const heading = hero.querySelector('h1');
  const first = heading.firstElementChild, last = heading.lastElementChild;
  if (reduced.matches) {
    greeting.textContent = localGreeting(date, english);
    first.textContent = 'Caetano';
    last.textContent = 'Coimbra.';
  } else {
    typeText(greeting, localGreeting(date, english), 530);
    typeText(first, 'Caetano', 800);
    typeText(last, 'Coimbra.', 960);
  }
  measure();
}

function requestFrame() {
  if (visible && !document.hidden && !frame) frame = requestAnimationFrame(draw);
}

function prepareAvatar() {
  if (scene || loading || reduced.matches || navigator.connection?.saveData || canvas.dataset.avatarState === 'unavailable') return;
  const controller = new AbortController();
  loading = controller;
  canvas.dataset.avatarState = 'loading';
  import('./avatar-scene.js')
    .then(({ mountAvatar }) => controller.signal.aborted ? null : mountAvatar(canvas, controller.signal, requestFrame))
    .then(view => {
      if (controller.signal.aborted) { view?.destroy(); return; }
      scene = view;
      if (!scene) canvas.dataset.avatarState = 'unavailable';
      else if (canvas.dataset.avatarState !== 'context-lost') canvas.dataset.avatarState = 'ready';
    })
    .catch(() => {
      if (!controller.signal.aborted) canvas.dataset.avatarState = 'unavailable';
    })
    .finally(() => {
      if (loading === controller) loading = null;
      requestFrame();
    });
}

function describeButton() {
  const english = document.documentElement.lang === 'en';
  const labels = english ? ['Show my portrait','Meet my avatar','Return to the coin','Show the engraving'] :
    ['Ver meu retrato','Conhecer meu avatar','Voltar à moeda','Ver a gravura'];
  const index = reduced.matches ? (showStaticPhoto ? 3 : 0) : progress < .36 ? 0 : progress < performanceEnd ? 1 : 2;
  let label = labels[index];
  if (playback) label = english ? 'Pause the animation' : 'Pausar a animação';
  else if (index === 1 && portraitOnly()) label = english ? 'Read my introduction' : 'Ler minha apresentação';
  if (coin.getAttribute('aria-label') !== label) coin.setAttribute('aria-label', label);
}

function portraitOnly() {
  return navigator.connection?.saveData || ['unavailable', 'context-lost'].includes(canvas.dataset.avatarState);
}

function stopPlayback() {
  if (playback) { playback = null; requestFrame(); }
}

function advancePlayback(now) {
  if (!playback) return;
  if (portraitOnly()) {
    stopPlayback();
    window.scrollTo({ top: startY + travel, behavior: 'smooth' });
    return;
  }
  if (!scene) return;
  playback.started ??= now;
  const elapsed = now - playback.started;
  const preludeMs = Math.max(0, performanceStart - playback.from) * 5600;
  const next = elapsed < preludeMs ? playback.from + elapsed / 5600 :
    Math.max(performanceStart, playback.from) + (elapsed - preludeMs) / (scene.duration * 1000) * (1 - performanceStart);
  window.scrollTo({ top: startY + clamp(next) * travel, behavior: 'instant' });
  if (next >= 1) playback = null;
  else requestFrame();
}

function draw(now = 0) {
  frame = 0;
  if (reduced.matches) {
    coin.style.setProperty('--coin-angle', showStaticPhoto ? '180deg' : '0deg');
    describeButton();
    return;
  }
  advancePlayback(now);
  progress = clamp((window.scrollY - startY) / travel);
  if (visible && progress > .13) prepareAvatar();
  const turn = phase(progress, 0, .38);
  const intro = phase(progress, .385, .61);
  const morph = phase(progress, .50, .61);
  let avatarOpacity = scene && canvas.dataset.avatarState === 'ready' ? morph * morph * (3 - 2 * morph) : 0;
  if (avatarOpacity > 0) {
    const deferred = Math.abs(targetX - gazeX) + Math.abs(targetY - gazeY) > .002;
    const ease = 1 - Math.exp(-Math.min(64, Math.max(1, now - lastDraw)) / 65);
    gazeX = deferred ? gazeX + (targetX - gazeX) * ease : targetX;
    gazeY = deferred ? gazeY + (targetY - gazeY) * ease : targetY;
    try {
      scene.update(phase(progress, performanceStart, 1), gazeX, gazeY);
    } catch {
      scene.destroy();
      scene = null;
      canvas.dataset.avatarState = 'unavailable';
      avatarOpacity = 0;
    }
    if (deferred && scene) requestFrame();
  }
  lastDraw = now;
  coin.style.setProperty('--coin-angle', (turn * 180) + 'deg');
  coin.style.setProperty('--coin-lift', (-Math.sin(Math.PI * turn) * 12) + 'px');
  coin.style.setProperty('--portrait-opacity', 1 - avatarOpacity);
  canvas.style.setProperty('--avatar-opacity', avatarOpacity);
  canvas.style.setProperty('--avatar-mask', (64 + 89 * phase(progress, .59, .73)) + '%');
  hero.style.setProperty('--halo-opacity', Math.sin(Math.PI * avatarOpacity).toFixed(3));
  narrative.style.setProperty('--intro-opacity', intro);
  narrative.style.setProperty('--intro-rise', ((1 - intro) * 8) + 'px');
  narrative.style.setProperty('--services-opacity', 1 - phase(progress,.31,.385));
  describeButton();
}

function measure() {
  const headerHeight = header.getBoundingClientRect().height;
  const pinTop = Math.min(headerHeight, innerHeight - viewport.offsetHeight);
  travel = Math.round(Math.max(720, Math.min(innerHeight * 1.95, 1600)));
  startY = hero.getBoundingClientRect().top + scrollY - pinTop;
  hero.style.setProperty('--pin-top', pinTop + 'px');
  hero.style.setProperty('--travel', travel + 'px');
  requestFrame();
}

function configureMotion() {
  hero.dataset.play = reduced.matches ? 'static' : 'scroll';
  guide.hidden = reduced.matches;
  if (reduced.matches) {
    stopPlayback();
    loading?.abort();
    scene?.destroy();
    scene = loading = null;
    delete canvas.dataset.avatarState;
    gazeX = gazeY = targetX = targetY = 0;
    coin.style.removeProperty('--portrait-opacity');
    coin.style.removeProperty('--coin-lift');
    canvas.style.removeProperty('--avatar-opacity');
    hero.style.setProperty('--halo-opacity', 0);
  }
  localize();
  draw();
}

coin.disabled = false;
coin.addEventListener('click', () => {
  if (reduced.matches) {
    showStaticPhoto = !showStaticPhoto;
    draw();
  } else if (playback) {
    stopPlayback();
  } else if (progress >= .36 && progress < performanceEnd && !portraitOnly()) {
    playback = { from: progress };
    prepareAvatar();
    requestFrame();
  } else {
    const next = progress < .36 ? .50 : progress < performanceEnd ? 1 : 0;
    window.scrollTo({ top: startY + next * travel, behavior: 'smooth' });
  }
});
window.addEventListener('scroll', requestFrame, { passive: true });
window.addEventListener('wheel', stopPlayback, { passive: true });
window.addEventListener('touchmove', stopPlayback, { passive: true });
window.addEventListener('pointerdown', event => { if (!coin.contains(event.target)) stopPlayback(); }, { passive: true });
window.addEventListener('keydown', event => {
  if (event.target !== coin || ![' ', 'Enter'].includes(event.key)) stopPlayback();
});
window.addEventListener('resize', measure, { passive: true });
document.addEventListener('pointermove', event => {
  if (!visible || !scene || progress < .5 || !finePointer.matches || reduced.matches || event.pointerType !== 'mouse') return;
  targetX = 2 * event.clientX / innerWidth - 1;
  targetY = 2 * event.clientY / innerHeight - 1;
  requestFrame();
}, { passive: true });
document.addEventListener('pointerout', event => {
  if (!event.relatedTarget) { targetX = targetY = 0; requestFrame(); }
}, { passive: true });
canvas.addEventListener('webglcontextlost', event => {
  event.preventDefault();
  if (scene || loading) canvas.dataset.avatarState = 'context-lost';
  requestFrame();
});
canvas.addEventListener('webglcontextrestored', () => {
  if (scene) canvas.dataset.avatarState = 'ready';
  else if (loading) canvas.dataset.avatarState = 'loading';
  requestFrame();
});
document.addEventListener('visibilitychange', () => {
  if (document.hidden) stopPlayback();
  else requestFrame();
});
document.addEventListener('portfolio:languagechange', localize);
reduced.addEventListener('change', configureMotion);
const visibility = new IntersectionObserver(([entry]) => {
  visible = entry.isIntersecting;
  requestFrame();
});
visibility.observe(hero);
new ResizeObserver(measure).observe(viewport);
configureMotion();
