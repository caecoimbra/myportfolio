const labels = {
  pt: {
    title: 'Modo Raio-X', close: 'Fechar', pause: 'Pausar leitura', resume: 'Retomar leitura',
    portrait: 'Retrato 2,5D', fps: 'Quadros/s', interval: 'Intervalo médio', calls: 'Draw calls/quadro',
    details: 'Camadas e parâmetros', coin: 'Moeda · SVG e CSS', carousel: 'Roleta de projetos',
    palette: 'Paleta CSS', collecting: 'Medindo…', idle: 'Cena pausada', fallback: 'WebGL indisponível',
    reduced: 'Movimento reduzido', desk: 'Mesa · imagem e Canvas 2D', frozen: 'Leitura pausada',
    sample: 'Amostra de 1 s · somente o retrato', static: 'Retrato estático',
    pulse: 'Ver Pulse do GitHub',
    cobre: 'Cobre', neblina: 'Neblina', iris: 'Íris',
  },
  en: {
    title: 'X-ray mode', close: 'Close', pause: 'Pause readings', resume: 'Resume readings',
    portrait: '2.5D portrait', fps: 'Frames/s', interval: 'Mean interval', calls: 'Draw calls/frame',
    details: 'Layers and parameters', coin: 'Coin · SVG and CSS', carousel: 'Project carousel',
    palette: 'CSS palette', collecting: 'Sampling…', idle: 'Scene paused', fallback: 'WebGL unavailable',
    reduced: 'Reduced motion', desk: 'Desk · image and Canvas 2D', frozen: 'Readings paused',
    sample: '1 s sample · portrait only', static: 'Static portrait',
    pulse: 'View GitHub Pulse',
    cobre: 'Copper', neblina: 'Mist', iris: 'Iris',
  },
};

let panel, opener, timer, samplingCanvas, paused, started, draws, first, last, uniforms;
let paletteKey, state, copy;
const root = document.documentElement;
const reduced = matchMedia('(prefers-reduced-motion: reduce)');

function put(key, value) {
  const node = panel.querySelector('[data-reading="' + key + '"]');
  if (node.textContent !== value) node.textContent = value;
}

function record(turn, gazeX, gazeY, match) {
  const now = performance.now();
  if (!draws) first = now;
  last = now;
  draws++;
  uniforms = [turn, gazeX, gazeY, match];
}

function sample(complete = false) {
  const stage = document.querySelector('.cae-render');
  const canvas = stage?.querySelector('.cae-render__bust > canvas');
  if (canvas && canvas !== samplingCanvas) {
    if (samplingCanvas) delete samplingCanvas.onPortraitDraw;
    samplingCanvas = canvas;
    canvas.onPortraitDraw = record;
  }
  const renderer = canvas?.dataset.renderer;
  const live = stage?.classList.contains('cae-render--visible');
  const now = performance.now();
  state = reduced.matches ? 'reduced' : live && stage.dataset.shot === 'desk' ? 'desk'
    : renderer === 'unavailable' ? 'fallback' : !live ? 'idle'
    : draws ? '' : renderer ? (complete ? 'idle' : 'collecting') : 'static';
  put('state', copy[state] || renderer);
  put('fps', complete && draws ? (draws * 1000 / (now - started)).toFixed(0) : '—');
  put('interval', draws > 1 ? ((last - first) / (draws - 1)).toFixed(1) + ' ms' : '—');
  put('calls', draws ? '1' : '—');
  put('turn', draws ? uniforms[0].toFixed(2) : '—');
  put('gaze', draws ? uniforms.slice(1, 3).map(n => n.toFixed(2)).join(', ') : '—');
  put('deskMatch', draws ? uniforms[3].toFixed(2) : '—');
  const coin = document.querySelector('.coin');
  const angle = coin && parseFloat(getComputedStyle(coin).getPropertyValue('--coin-angle'));
  put('angle', Number.isFinite(angle) ? Math.round(angle) + '°' : '—');
  updatePalette();
  draws = 0;
  started = now;
}

function updatePalette() {
  const theme = root.dataset.theme || 'cobre';
  const key = theme + root.lang;
  if (key === paletteKey) return;
  paletteKey = key;
  put('theme', copy[theme] || theme);
  const css = getComputedStyle(root);
  for (const token of ['--bg', '--accent', '--secondary']) put(token, css.getPropertyValue(token).trim());
}

function localize() {
  copy = labels[root.lang === 'en' ? 'en' : 'pt'];
  for (const node of panel.querySelectorAll('[data-label]')) node.textContent = copy[node.dataset.label];
  panel.querySelector('[data-pause]').textContent = paused ? copy.resume : copy.pause;
  if (paused || state) put('state', copy[paused ? 'frozen' : state]);
  if (!paused) updatePalette();
}

function stop() {
  clearInterval(timer);
  if (samplingCanvas) delete samplingCanvas.onPortraitDraw;
  samplingCanvas = null;
}

function sync() {
  stop();
  localize();
  if (paused || document.hidden) return;
  draws = 0;
  sample();
  timer = setInterval(() => sample(true), 1000);
}

function close() {
  stop();
  panel.hidden = true;
  document.removeEventListener('keydown', escape);
  document.removeEventListener('visibilitychange', sync);
  document.removeEventListener('portfolio:languagechange', localize);
  document.querySelector('#xray-toggle').setAttribute('aria-expanded', 'false');
  opener?.focus({preventScroll: true});
}

function escape(event) {
  if (event.key === 'Escape' && !event.defaultPrevented && !document.querySelector('dialog[open]')) {
    event.preventDefault();
    close();
  }
}

function makePanel() {
  const aside = document.createElement('aside');
  aside.id = 'xray-panel';
  aside.setAttribute('aria-labelledby', 'xray-title');
  aside.innerHTML = `
    <header><h2 id="xray-title" data-label="title"></h2><button type="button" data-label="close"></button></header>
    <div class="xray-scene"><span data-label="portrait"></span><b data-reading="state"></b></div>
    <dl class="xray-stats">
      <div><dt data-label="fps"></dt><dd data-reading="fps"></dd></div>
      <div><dt data-label="interval"></dt><dd data-reading="interval"></dd></div>
      <div><dt data-label="calls"></dt><dd data-reading="calls"></dd></div>
    </dl>
    <div class="xray-controls"><small data-label="sample"></small><button type="button" data-pause></button></div>
    <details><summary data-label="details"></summary><dl class="xray-layers">
      <dt data-label="coin"></dt><dd data-reading="angle"></dd>
      <dt data-label="carousel"></dt><dd>DOM / CSS</dd>
      <dt>GLSL · turn</dt><dd data-reading="turn"></dd>
      <dt>GLSL · pose.xy</dt><dd data-reading="gaze"></dd>
      <dt>GLSL · deskMatch</dt><dd data-reading="deskMatch"></dd>
      <dt data-label="palette"></dt><dd data-reading="theme"></dd>
      <dt>--bg</dt><dd data-reading="--bg"></dd>
      <dt>--accent</dt><dd data-reading="--accent"></dd>
      <dt>--secondary</dt><dd data-reading="--secondary"></dd>
    </dl></details>
    <a class="xray-pulse" href="#github-pulse" data-label="pulse"></a>`;
  aside.querySelector('[data-label="close"]').addEventListener('click', close);
  aside.querySelector('[data-pause]').addEventListener('click', () => { paused = !paused; sync(); });
  aside.querySelector('.xray-pulse').addEventListener('click', () => {
    close();
    document.querySelector('#github-pulse').focus({preventScroll: true});
  });
  document.body.append(aside);
  return aside;
}

export function openInspector(source) {
  panel ??= makePanel();
  opener = source;
  paused = false;
  panel.hidden = false;
  document.querySelector('#xray-toggle').setAttribute('aria-expanded', 'true');
  document.addEventListener('keydown', escape);
  document.addEventListener('visibilitychange', sync);
  document.addEventListener('portfolio:languagechange', localize);
  sync();
  panel.querySelector('button').focus({preventScroll: true});
}
