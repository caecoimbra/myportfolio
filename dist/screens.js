// General skills and course subjects are displayed separately so that a course
// listing never reads as a claim of professional experience.
const studioScreenText = {
  pt: {
    background: 'Minha bagagem',
    services: 'Como posso ajudar',
    softSkills: [
      ['Comunicação e escuta ativa', 'No atendimento, fazia perguntas para entender o que cada pessoa precisava.'],
      ['Trabalho em equipe', 'Colaborei nas entregas de interfaces e nas rotinas de atendimento.'],
      ['Liderança e feedback', 'Supervisionei equipes de CX e dei feedback sobre os atendimentos.'],
      ['Didática', 'Criei treinamentos e adaptei as explicações para quem estava começando.'],
      ['Pensamento analítico', 'Acompanhei indicadores de atendimento e montei planos de ação com a equipe.'],
      ['Aprendizado contínuo', 'Comecei com tutoriais, segui na Trybe e estudei automação com n8n.'],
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
      ['Communication and active listening', 'I asked questions to understand what each customer needed.'],
      ['Teamwork', 'I worked with others on web interfaces and day-to-day customer service.'],
      ['Leadership and feedback', 'I supervised CX teams and gave feedback on customer calls.'],
      ['Teaching and training', 'I created training sessions and adapted my explanations for new colleagues.'],
      ['Analytical thinking', 'I tracked service metrics and built action plans with the team.'],
      ['Continuous learning', 'I started with tutorials, studied at Trybe and took courses in n8n automation.'],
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
  const previous = new Map(
    [...container.querySelectorAll('.studio-screen[open][data-screen]')].map(panel => [
      panel.dataset.screen, panel.querySelector('.studio-screen__body').scrollTop,
    ]),
  );
  const previousController = studioScreenControllers.get(container);
  const initialStep = previousController?.step;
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
    <a class="text-link" href="${pageText.cvUrl}" hreflang="${language === 'pt' ? 'pt-BR' : 'en'}" download data-resume-link>${pageText.downloadCv} <span aria-hidden="true">↓</span></a>`;
  const offer = `
    <p>${pageText.servicesIntro}</p>
    <dl class="studio-screen__list">${services}</dl>
    <h3>Hard skills</h3>${groups}
    <a class="text-link" href="#simulador">${pageText.scopeTitle} <span aria-hidden="true">↗</span></a>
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
  const compact = window.matchMedia('(max-height: 32rem), (min-width: 850px) and (max-height: 589px)');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const panels = [...container.querySelectorAll('.studio-screen')];
  const hero = container.closest('.genesis');
  const chapter = container.closest('.studio-chapter');
  const avatar = hero?.querySelector('[data-studio-avatar]');
  const events = new AbortController();
  const hoverTimers = new Set();
  let pending = previousController?.pending;
  const bodies = panels.map(panel => panel.querySelector('.studio-screen__body'));
  let readingManually = previousController?.readingManually ?? false;
  let chapterProgress = previousController?.progress ?? 0;
  const firstPanelEnd = .32;
  let scene;

  function followPanel(progress, index) {
    chapterProgress = progress;
    const body = bodies[index];
    if (readingManually || !body || !panels[index].open) return;
    const start = index ? firstPanelEnd : 0;
    const end = index ? 1 : firstPanelEnd;
    // Leave room to read the opening and closing lines before changing cards.
    const local = (progress - start) / (end - start);
    const reading = Math.max(0, Math.min(1, (local - .17) / .67));
    body.scrollTop = reading * (body.scrollHeight - body.clientHeight);
  }

  function prepareOpening(index) {
    const incoming = panels[index];
    // Only the lower header has to travel when the drawer above it closes.
    if (incoming && !incoming.open) incoming.toggleAttribute('data-after-collapse', index > 0 && panels[0].open);
  }

  function select(index) {
    pending = null;
    prepareOpening(index);
    panels.forEach((panel, position) => { panel.open = position === index; });
  }

  function render(index) {
    readingManually = false;
    if (index >= 0 && Number(avatar?.dataset.studioPullback || 0) < .995) {
      pending = index;
      return;
    }
    select(index);
  }

  if (window.createScrollScene && chapter) {
    scene = window.createScrollScene({
      element: chapter,
      top: () => parseFloat(hero.style.getPropertyValue('--pin-top')) || 0,
      enabled: () => hero.dataset.play === 'scroll' && !compact.matches,
      stepAt: progress => progress < firstPanelEnd ? 0 : 1,
      before: -1,
      length: () => innerWidth < 850 ? 2.85 : 2.05,
      initialStep,
      render,
      renderProgress: followPanel,
    });
    document.addEventListener('portfolio:studio-ready', () => {
      if (pending === null || pending === undefined) return;
      const index = pending;
      select(index);
      requestAnimationFrame(() => followPanel(chapterProgress, index));
    }, { signal: events.signal });
  }
  studioScreenControllers.set(container, {
    get step() { return scene?.step; },
    get pending() { return pending; },
    get progress() { return chapterProgress; },
    get readingManually() { return readingManually; },
    dispose() {
      events.abort();
      scene?.destroy();
      hoverTimers.forEach(clearTimeout);
    },
  });
  function configureLayout() {
    chapter?.toggleAttribute('data-studio-flow', compact.matches || reducedMotion.matches);
    scene?.refresh();
  }
  compact.addEventListener('change', configureLayout, { signal: events.signal });
  reducedMotion.addEventListener('change', configureLayout, { signal: events.signal });
  configureLayout();
  for (const [index, panel] of panels.entries()) {
    const summary = panel.querySelector('summary');
    let openTimer;
    summary.addEventListener('pointerenter', event => {
      if (chapter?.hasAttribute('data-scroll-scene') || !hover.matches || event.pointerType !== 'mouse' || panel.open) return;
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
    const readManually = () => { readingManually = true; pending = null; };
    summary.addEventListener('click', () => {
      readManually();
      prepareOpening(index);
    });
    for (const event of ['wheel', 'touchstart', 'focusin']) {
      bodies[index].addEventListener(event, readManually, { passive: true });
    }
    panel.addEventListener('keydown', event => {
      if (event.key !== 'Escape' || !panel.open) return;
      event.preventDefault();
      panel.open = false;
      readManually();
      summary.focus();
    });
    if (previous.has(panel.dataset.screen)) {
      panel.open = true;
      bodies[index].scrollTop = previous.get(panel.dataset.screen);
    }
    // Language changes rebuild the details elements with their open state restored.
    let wasOpen = panel.open;
    panel.addEventListener('toggle', () => {
      if (panel.open && !wasOpen) {
        const bounds = panel.getBoundingClientRect();
        if (bounds.bottom > 0 && bounds.top < innerHeight) globalThis.playPortfolioCue?.('popup');
      }
      wasOpen = panel.open;
    }, { signal: events.signal });
  }
}
