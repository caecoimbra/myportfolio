// General skills and course subjects are displayed separately so that a course
// listing never reads as a claim of professional experience.
const studioScreenText = {
  pt: {
    background: 'Minha bagagem',
    services: 'Como posso ajudar',
    softSkills: [
      ['Comunicação e escuta ativa', 'No atendimento, eu fazia perguntas para entender o que a pessoa precisava. Nos treinamentos, adaptava a explicação para quem estava começando.'],
      ['Trabalho em equipe', 'Trabalhei com outras pessoas nas entregas de interfaces e na organização das rotinas de atendimento.'],
      ['Liderança e feedback', 'Na supervisão de CX, acompanhava indicadores, dava feedback e construía planos de ação com a equipe.'],
    ],
    groups: [
      ['Interfaces e desenvolvimento web', ['HTML', 'CSS', 'Flexbox', 'Design responsivo', 'Formulários', 'JavaScript ES6+', 'DOM e eventos', 'Web Storage', 'JavaScript assíncrono', 'React', 'Hooks', 'Context API', 'Redux', 'Next.js']],
      ['Back-end e dados', ['Node.js', 'TypeScript', 'SQL', 'JOINs e normalização', 'NoSQL', 'ORM', 'Autenticação', 'APIs REST', 'Model–Service–Controller', 'POO', 'SOLID']],
      ['Ferramentas e entrega', ['Unix', 'Shell', 'Git', 'GitHub', 'Docker', 'Deploy em nuvem', 'Testes unitários', 'React Testing Library', 'Scrum', 'Kanban']],
      ['Ciência da computação', ['Python', 'Algoritmos', 'Métodos de array', 'Listas lineares', 'Hashmaps', 'Sets']],
      ['Automação e marketing · Alura', ['n8n', 'Webhooks', 'Modelagem de fluxos', 'Integração de serviços', 'Automação com IA', 'Tráfego pago', 'Segmentação', 'Google Ads', 'Meta Ads', 'Google Analytics 4', 'Google Tag Manager']],
      ['Grade inicial · Engenharia de Software na UNIASSELVI', ['Arquitetura de Computadores', 'Lógica e Técnicas de Programação', 'Segurança em Tecnologia da Informação', 'Inteligência Artificial e Empreendedorismo Criativo', 'Imersão Profissional: Carreira e Sucesso']],
    ],
  },
  en: {
    background: 'My background',
    services: 'How I can help',
    softSkills: [
      ['Communication and active listening', 'In customer service, I asked questions to understand what each person needed. When training new colleagues, I adapted my explanations to their experience.'],
      ['Teamwork', 'I worked with others to deliver web interfaces and coordinate day-to-day customer service.'],
      ['Leadership and feedback', 'As a CX supervisor, I tracked performance, gave feedback and worked with the team on action plans.'],
    ],
    groups: [
      ['Interfaces and web development', ['HTML', 'CSS', 'Flexbox', 'Responsive design', 'Forms', 'JavaScript ES6+', 'DOM and events', 'Web Storage', 'Asynchronous JavaScript', 'React', 'Hooks', 'Context API', 'Redux', 'Next.js']],
      ['Back-end and data', ['Node.js', 'TypeScript', 'SQL', 'JOINs and normalization', 'NoSQL', 'ORM', 'Authentication', 'REST APIs', 'Model–Service–Controller', 'OOP', 'SOLID']],
      ['Tools and delivery', ['Unix', 'Shell', 'Git', 'GitHub', 'Docker', 'Cloud deployment', 'Unit testing', 'React Testing Library', 'Scrum', 'Kanban']],
      ['Computer science', ['Python', 'Algorithms', 'Array methods', 'Linear lists', 'Hash maps', 'Sets']],
      ['Automation and marketing · Alura', ['n8n', 'Webhooks', 'Workflow modeling', 'Service integration', 'AI automation', 'Paid advertising', 'Audience targeting', 'Google Ads', 'Meta Ads', 'Google Analytics 4', 'Google Tag Manager']],
      ['First-semester curriculum · Software Engineering at UNIASSELVI', ['Computer Architecture', 'Programming Logic and Techniques', 'Information Technology Security', 'Artificial Intelligence and Creative Entrepreneurship', 'Professional Immersion: Career and Success']],
    ],
  },
};

const studioScreenControllers = new WeakMap();

function mountStudioScreens(container, language, pageText = translations[language]) {
  if (!container || container.dataset.screenLanguage === language) return;
  const text = studioScreenText[language];
  const previous = container.querySelector('.studio-screen[open]');
  const previousScreen = previous?.dataset.screen;
  const previousScroll = previous?.querySelector('.studio-screen__body').scrollTop || 0;
  const previousController = studioScreenControllers.get(container);
  const restorePinned = previousController?.active;
  const state = previousController?.state || { index: -1, readyAt: 0, pending: null };
  previousController?.dispose();
  const entry = ([heading, description]) => `<div><dt>${heading}</dt><dd>${description}</dd></div>`;
  const groups = text.groups.map(([heading, tags]) => `
    <div class="studio-screen__group"><h4>${heading}</h4>
      <ul class="studio-screen__tags" role="list">${tags.map(tag => `<li>${tag}</li>`).join('')}</ul>
    </div>`).join('');
  const services = ['Software', 'Seo', 'Ads', 'Chat'].map(key => entry([
    pageText[`service${key}Title`], pageText[`service${key}Description`],
  ])).join('');
  const background = `
    <p>${pageText.perspectiveDescription}</p>
    <h3>Soft skills</h3><dl class="studio-screen__list">${text.softSkills.map(entry).join('')}</dl>
    <a class="text-link" href="/assets/Caetano-Coimbra-Curriculo.pdf" download>${pageText.downloadCv} <span aria-hidden="true">↓</span></a>`;
  const offer = `
    <p>${pageText.servicesIntro}</p>
    <dl class="studio-screen__list">${services}</dl>
    <h3>Hard skills</h3>${groups}
    <a class="text-link" href="#contato">${pageText.servicesContact} <span aria-hidden="true">↗</span></a>`;

  // All HTML here comes from the portfolio's own bilingual copy.
  function screen(key, title, headline, body) {
    return `<details class="studio-screen" data-screen="${key}" name="studio-screens">
      <summary>
        <span class="studio-screen__bar"><span class="studio-screen__title">${title}</span><span class="studio-screen__toggle" aria-hidden="true"></span></span>
        <span class="studio-screen__headline">${headline}</span>
      </summary>
      <div class="studio-screen__reveal">
        <div class="studio-screen__body" role="region" aria-label="${title}" tabindex="0">${body}</div>
      </div>
    </details>`;
  }
  container.classList.add('studio-screens');
  container.innerHTML = screen('background', text.background, pageText.perspectiveTitle, background)
    + screen('services', text.services, pageText.servicesTitle, offer);
  container.dataset.screenLanguage = language;
  const hover = window.matchMedia('(hover: hover) and (pointer: fine)');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const panels = [...container.querySelectorAll('.studio-screen')];
  const hero = container.closest('.genesis');
  const avatar = hero?.querySelector('[data-studio-avatar]');
  const events = new AbortController();
  const signal = events.signal;
  const hoverTimers = new Set();
  let sequence;

  const sceneReady = () => !avatar || Number(avatar.dataset.studioPullback) >= .995;
  function select(index) {
    state.index = index;
    if (!sceneReady()) { state.pending = index; return; }
    state.pending = null;
    state.readyAt = performance.now() + (reducedMotion.matches ? 0 : 450);
    panels.forEach((panel, position) => { panel.open = position === index; });
  }
  function applyPending() {
    if (state.pending !== null && sceneReady()) select(state.pending);
  }
  function enabled() {
    return !reducedMotion.matches && hero?.dataset.play === 'scroll' &&
      innerHeight >= (innerWidth < 850 ? 780 : 620);
  }
  function anchor() {
    return hero.getBoundingClientRect().top + scrollY
      - parseFloat(hero.style.getPropertyValue('--pin-top'))
      + parseFloat(hero.style.getPropertyValue('--travel'));
  }
  if (window.createScrollSequence && hero) {
    container.toggleAttribute('data-scroll-sequence', enabled());
    sequence = window.createScrollSequence({
      element: container, anchor, enabled, count: panels.length,
      getIndex: () => state.index,
      select,
      ready: () => sceneReady() && state.pending === null && performance.now() >= state.readyAt,
      enter: direction => select(direction > 0 ? 0 : panels.length - 1),
      exit: direction => direction > 0
        ? document.querySelector('#projetos').getBoundingClientRect().top + scrollY
          - document.querySelector('.header').getBoundingClientRect().height
        : anchor() - parseFloat(hero.style.getPropertyValue('--travel')) * .45,
    });
    if (restorePinned) sequence.resume();
  }
  function refresh() {
    container.toggleAttribute('data-scroll-sequence', Boolean(sequence && enabled()));
    sequence?.refresh();
  }
  window.addEventListener('resize', refresh, { passive: true, signal });
  reducedMotion.addEventListener('change', refresh, { signal });
  document.addEventListener('portfolio:studio-ready', () => requestAnimationFrame(applyPending), { signal });
  studioScreenControllers.set(container, {
    state,
    get active() { return Boolean(sequence?.active); },
    dispose() {
      events.abort();
      sequence?.destroy();
      hoverTimers.forEach(clearTimeout);
    },
  });
  for (const [index, panel] of panels.entries()) {
    const summary = panel.querySelector('summary');
    let openTimer;
    summary.addEventListener('pointerenter', event => {
      if (!hover.matches || event.pointerType !== 'mouse' || panel.open) return;
      openTimer = setTimeout(() => {
        hoverTimers.delete(openTimer);
        const focusedPanel = document.activeElement?.closest('.studio-screen');
        if (!focusedPanel || focusedPanel === panel) select(index);
      }, 350);
      hoverTimers.add(openTimer);
    });
    for (const type of ['pointerleave', 'pointerdown']) {
      summary.addEventListener(type, () => {
        clearTimeout(openTimer);
        hoverTimers.delete(openTimer);
      });
    }
    summary.addEventListener('click', () => {
      queueMicrotask(() => {
        state.index = panels.findIndex(item => item.open);
        state.pending = null;
        state.readyAt = performance.now() + (reducedMotion.matches ? 0 : 450);
      });
    });
    panel.addEventListener('keydown', event => {
      if (event.key !== 'Escape' || !panel.open) return;
      event.preventDefault();
      panel.open = false;
      state.index = -1;
      summary.focus();
    });
    if (panel.dataset.screen === previousScreen) {
      panel.open = true;
      panel.querySelector('.studio-screen__body').scrollTop = previousScroll;
    }
  }
  applyPending();
}
