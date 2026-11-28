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
const shortScreen = matchMedia('(max-width: 849px) and (max-height: 620px)');
const useStaticLayout = () => reduced.matches || shortScreen.matches;
let startY = 0, travel = 1, frame = 0, progress = 0, showPhoto = true;
let visualProgress = 0, previousFrame;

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
  clock.hidden = reduced.matches;
  const heading = hero.querySelector('h1');
  const first = heading.firstElementChild, last = heading.lastElementChild;
  if (useStaticLayout()) {
    greeting.textContent = localGreeting(date, english);
    first.textContent = 'Caetano';
    last.textContent = 'Coimbra.';
  } else {
    typeText(greeting, localGreeting(date, english), 530);
    typeText(first, 'Caetano', 800);
    typeText(last, 'Coimbra.', 960);
  }

}

function draw(time) {
  frame = 0;
  const english = document.documentElement.lang === 'en';
  if (useStaticLayout()) {
    coin.style.setProperty('--coin-angle', showPhoto ? '180deg' : '0deg');
    coin.setAttribute('aria-label', english ? (showPhoto ? 'Show engraving' : 'Show portrait') : (showPhoto ? 'Ver gravura' : 'Ver retrato'));
    window.setStudioAvatarPose?.(avatar, 1, 1);
    return;
  }
  progress = Math.max(0, Math.min(1, (window.scrollY - startY) / travel));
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
  const flip = phase(visualProgress, 0, .14);
  const emerge = phase(visualProgress, .13, .27);
  const turn = phase(visualProgress, .29, .52);
  const introduce = phase(visualProgress, .26, .37);
  const clear = phase(visualProgress, .62, .77);
  const pullback = phase(visualProgress, .75, 1);
  const shift = phase(visualProgress, .67, .98);

  coin.style.setProperty('--coin-angle', (180 * flip) + 'deg');
  coin.style.setProperty('--coin-lift', (-10 * Math.sin(Math.PI * flip)) + 'px');
  coin.style.setProperty('--portrait-opacity', 1 - emerge);
  hero.style.setProperty('--emerge', emerge);
  hero.style.setProperty('--introduce', introduce);
  hero.style.setProperty('--clear', clear);
  hero.style.setProperty('--shift', shift);
  hero.style.setProperty('--descent', phase(visualProgress, .60, .76) * (1 - pullback));
  window.setStudioAvatarPose?.(avatar, turn, pullback, emerge > 0);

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
  shell.style.setProperty('--stage-center', (stage.offsetTop + stage.offsetHeight / 2) + 'px');
  const top = Math.min(header.getBoundingClientRect().height, Math.max(0, innerHeight - viewport.offsetHeight));
  travel = Math.max(850, innerHeight * 2.55);
  startY = hero.getBoundingClientRect().top + window.scrollY - top;
  hero.style.setProperty('--shot-height', viewport.offsetHeight + 'px');
  hero.style.setProperty('--pin-top', top + 'px');
  hero.style.setProperty('--travel', travel + 'px');
  queueDraw();
}

function configureMotion() {
  hero.dataset.play = useStaticLayout() ? 'static' : 'scroll';
  guide.hidden = useStaticLayout();
  if (useStaticLayout()) {
    chapter.prepend(art);
    [introActions, coin].forEach(el => { el.inert = false; });
    coin.style.removeProperty('--portrait-opacity');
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
    draw();
    return;
  }
  const stop = [.26, .55, 1].find(value => value > progress + .02) ?? 1;
  window.scrollTo({ top: startY + stop * travel, behavior: 'smooth' });
});
window.addEventListener('scroll', () => {
  if (useStaticLayout()) return;
  if (progress === 1 && window.scrollY >= startY + travel) return;
  if (progress === 0 && window.scrollY <= startY) return;
  queueDraw();
}, { passive: true });
window.addEventListener('resize', measure);
reduced.addEventListener('change', configureMotion);
shortScreen.addEventListener('change', configureMotion);
document.addEventListener('portfolio:languagechange', () => { localize(); measure(); });
new ResizeObserver(measure).observe(viewport);
configureMotion();
