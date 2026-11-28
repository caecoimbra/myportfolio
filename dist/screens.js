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

function mountStudioScreens(container, language, pageText = translations[language]) {
  if (!container || container.dataset.screenLanguage === language) return;
  const text = studioScreenText[language];
  const previous = container.querySelector('.studio-screen[open]');
  const previousScreen = previous?.dataset.screen;
  const previousScroll = previous?.querySelector('.studio-screen__body').scrollTop || 0;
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
      <div class="studio-screen__body" role="region" aria-label="${title}" tabindex="0">${body}</div>
    </details>`;
  }
  container.classList.add('studio-screens');
  container.innerHTML = screen('background', text.background, pageText.perspectiveTitle, background)
    + screen('services', text.services, pageText.servicesTitle, offer);
  container.dataset.screenLanguage = language;
  const hover = window.matchMedia('(hover: hover) and (pointer: fine)');
  for (const panel of container.querySelectorAll('.studio-screen')) {
    const summary = panel.querySelector('summary');
    let openTimer;
    summary.addEventListener('pointerenter', event => {
      if (!hover.matches || event.pointerType !== 'mouse' || panel.open) return;
      openTimer = setTimeout(() => {
        const focusedPanel = document.activeElement?.closest('.studio-screen');
        if (!focusedPanel || focusedPanel === panel) panel.open = true;
      }, 350);
    });
    for (const type of ['pointerleave', 'pointerdown']) {
      summary.addEventListener(type, () => clearTimeout(openTimer));
    }
    panel.addEventListener('keydown', event => {
      if (event.key !== 'Escape' || !panel.open) return;
      event.preventDefault();
      panel.open = false;
      summary.focus();
    });
    if (panel.dataset.screen === previousScreen) {
      panel.open = true;
      panel.querySelector('.studio-screen__body').scrollTop = previousScroll;
    }
  }
}
