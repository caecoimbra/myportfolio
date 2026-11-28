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
let scene, loading, travel, startY, frame, progress = 0;
let visible = false, showStaticPhoto = true;
let gazeX = 0, gazeY = 0;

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
  if (loading || reduced.matches || navigator.connection?.saveData) return;
  loading = import('./avatar-scene.js').then(({ mountAvatar }) => {
    if (!reduced.matches && !scene) scene = mountAvatar(canvas);
    requestFrame();
  }).catch(() => { /* The portrait remains visible when the renderer is unavailable. */ });
}

function describeButton() {
  const english = document.documentElement.lang === 'en';
  const labels = english ? ['Show my portrait','Meet my avatar','Return to the coin','Show the engraving'] :
    ['Ver meu retrato','Conhecer meu avatar','Voltar à moeda','Ver a gravura'];
  const index = reduced.matches ? (showStaticPhoto ? 3 : 0) : progress < .36 ? 0 : progress < .8 ? 1 : 2;
  if (coin.getAttribute('aria-label') !== labels[index]) coin.setAttribute('aria-label', labels[index]);
}

function draw() {
  frame = 0;
  if (reduced.matches) {
    coin.style.setProperty('--coin-angle', showStaticPhoto ? '180deg' : '0deg');
    describeButton();
    return;
  }
  progress = clamp((window.scrollY - startY) / travel);
  if (visible && progress > .13) prepareAvatar();
  const turn = phase(progress, 0, .38);
  const intro = phase(progress, .385, .61);
  const morph = phase(progress, .51, .67);
  const avatarOpacity = scene && canvas.dataset.avatarState === 'ready' ? morph * morph * (3 - 2 * morph) : 0;
  coin.style.setProperty('--coin-angle', (turn * 180) + 'deg');
  coin.style.setProperty('--coin-lift', (-Math.sin(Math.PI * turn) * 12) + 'px');
  coin.style.setProperty('--portrait-opacity', 1 - avatarOpacity);
  canvas.style.setProperty('--avatar-opacity', avatarOpacity);
  hero.style.setProperty('--halo-opacity', Math.sin(Math.PI * avatarOpacity).toFixed(3));
  narrative.style.setProperty('--intro-opacity', intro);
  narrative.style.setProperty('--intro-rise', ((1 - intro) * 8) + 'px');
  narrative.style.setProperty('--services-opacity', 1 - phase(progress,.31,.385));
  if (avatarOpacity > 0) scene.update(phase(progress,.54,1), gazeX, gazeY);
  describeButton();
}

function measure() {
  const headerHeight = header.getBoundingClientRect().height;
  const pinTop = Math.min(headerHeight, innerHeight - viewport.offsetHeight);
  travel = Math.round(Math.max(550, Math.min(innerHeight * 1.4, 1150)));
  startY = hero.getBoundingClientRect().top + scrollY - pinTop;
  hero.style.setProperty('--pin-top', pinTop + 'px');
  hero.style.setProperty('--travel', travel + 'px');
  requestFrame();
}

function configureMotion() {
  hero.dataset.play = reduced.matches ? 'static' : 'scroll';
  guide.hidden = reduced.matches;
  if (reduced.matches) {
    scene?.destroy();
    scene = loading = null;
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
  } else {
    const next = progress < .36 ? .50 : progress < .8 ? 1 : 0;
    window.scrollTo({ top: startY + next * travel, behavior: 'smooth' });
  }
});
window.addEventListener('scroll', requestFrame, { passive: true });
window.addEventListener('resize', measure, { passive: true });
document.addEventListener('pointermove', event => {
  if (!visible || !scene || progress < .5 || !finePointer.matches || reduced.matches || event.pointerType !== 'mouse') return;
  gazeX = 2 * event.clientX / innerWidth - 1;
  gazeY = 2 * event.clientY / innerHeight - 1;
  requestFrame();
}, { passive: true });
canvas.addEventListener('webglcontextlost', requestFrame);
canvas.addEventListener('webglcontextrestored', requestFrame);
document.addEventListener('visibilitychange', requestFrame);
document.addEventListener('portfolio:languagechange', localize);
reduced.addEventListener('change', configureMotion);
const visibility = new IntersectionObserver(([entry]) => {
  visible = entry.isIntersecting;
  requestFrame();
});
visibility.observe(hero);
new ResizeObserver(measure).observe(viewport);
configureMotion();
