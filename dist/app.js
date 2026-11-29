// Os textos e o estado de apresentação ficam separados da estrutura HTML e do CSS.
const translations = {
  pt: {
    skip: 'Pular para o conteúdo', navStory: 'Trajetória', navProjects: 'Projetos', studioNav: 'Estúdio', studioMore: 'Saiba mais', studioDescription: 'Caê surge da moeda, vira o rosto e aparece sentado ao computador.', navContact: 'Contato',
    themeTitle: 'Escolha a paleta', themeCopper: 'Cobre', themeCopperNote: 'Carvão, cobre e marfim', themeMist: 'Neblina', themeMistNote: 'Azul-petróleo e prata', themeIris: 'Íris', themeIrisNote: 'Tinta, violeta e ciano',
    heroDescription: 'Minha trajetória passou por interfaces, atendimento, treinamento e liderança operacional. Essa combinação me ensinou a olhar para as necessidades de quem usa um serviço e para o contexto de quem o oferece. Hoje levo esse olhar para pensar e desenvolver soluções digitais com clareza e propósito, além de automações sob a ótica de um <strong>Software Engineer</strong> com atuação <strong>Full Stack</strong>.',
    focusSoftware: 'Sites e aplicações', focusSeo: 'SEO e presença digital', focusChat: 'Automação com chatbots', focusAds: 'Campanhas em tráfego pago', scrollCue: 'Role para explorar',
    heroProjects: 'Ver projetos', heroRole: 'Engenharia de software · Full stack',
    coinRimLabel: 'ENGENHARIA DE SOFTWARE',
    perspectiveEyebrow: 'A MINHA BAGAGEM?', perspectiveTitle: 'Quem usa uma interface<br><em>tem um contexto.</em>',
    perspectiveDescription: 'Quando uma informação é difícil de encontrar ou uma tarefa tem etapas confusas, quem usa e quem presta o serviço sentem a diferença. Minha experiência com atendimento e equipes me ajuda a olhar para esses obstáculos e buscar caminhos mais claros.',
    downloadCv: 'Baixar currículo',
    servicesEyebrow: 'COMO POSSO AJUDAR', servicesTitle: 'Da ideia ao encontro<br><em>com as pessoas certas.</em>', servicesIntro: 'Cada negócio tem desafios próprios. Podemos encontrar o caminho que faz sentido para o seu momento, da presença digital ao atendimento.',
    serviceSoftwareTitle: 'Sites e aplicações', serviceSoftwareDescription: 'Experiências digitais para apresentar seu trabalho, facilitar tarefas e aproximar seu negócio das pessoas.',
    serviceSeoTitle: 'SEO e presença nas buscas', serviceSeoDescription: 'Estrutura e conteúdo pensados para ajudar seu negócio a ser encontrado nos mecanismos de busca.',
    serviceAdsTitle: 'Campanhas de tráfego pago', serviceAdsDescription: 'Campanhas para conectar seus serviços a pessoas que possam se interessar pelo que você oferece.',
    serviceChatTitle: 'Automação com chatbots', serviceChatDescription: 'Fluxos de conversa para responder dúvidas frequentes e tornar o primeiro contato mais ágil.', servicesContact: 'Converse sobre seu projeto',
    projectsEyebrow: '01 / PROJETOS', projectsTitle: 'Projetos',
    projectsViewLabel: 'Visualizar projetos', projectsCardsView: 'Cards', projectsWheelView: 'Roleta', projectsWheelHint: 'Escolha um projeto na roda',
    projectTech: 'Tecnologias', githubSource: 'Código no GitHub',
    pokeType: 'JOGO · PROJETO DE APRENDIZAGEM', pokeDescription: 'Criei um jogo de giros para completar a Pokédex de Kanto. Cada rodada fica salva no PostgreSQL para que o jogador possa retomá-la se a conexão cair.', pokePlay: 'Jogar PokéSlot', pokeCase: 'Ler estudo de caso',
    opticaType: 'SITE INSTITUCIONAL · DEMONSTRAÇÃO', opticaDescription: 'Nesta demonstração para a Óptica Cidade, reuni as fotos, os endereços e os horários das três lojas para ajudar quem está escolhendo qual unidade visitar.', opticaVisit: 'Ver demonstração',
    portfolioWheelName: 'Portfólio', portfolioType: 'SITE PESSOAL · VOCÊ ESTÁ AQUI', portfolioTitle: 'Meu portfólio', portfolioDescription: 'Desenhei e desenvolvi este portfólio com apoio de IA. A moeda e o avatar em camadas acompanham a rolagem. Também dá para explorar os projetos e a trajetória por toque ou teclado.', portfolioVisit: 'Voltar ao início',
    journeyEyebrow: '02 / TRAJETÓRIA', journeyTitle: 'O caminho também<br><em>faz parte do trabalho.</em>', journeyIntro: 'Comecei criando páginas para comunidades online. Depois vieram as interfaces, os anos em atendimento e liderança e a graduação em Engenharia de Software.',
    earlyTitle: 'Primeiras descobertas', earlyDescription: 'Comecei com HTML, CSS e JavaScript nas comunidades de Tumblr e RPG por texto. Aprendia com tutoriais, inclusive em inglês, e criava páginas para blogs, fã-clubes e jogos. Algumas viraram trabalhos pagos para pessoas do Brasil e de fora.',
    educationTitle: 'Formação e fundamentos', educationDescription: 'Na Trybe, aprofundei o que havia aprendido por conta própria, estudando React, Node.js, bancos de dados SQL e NoSQL e testes. A formação em Desenvolvimento Web Full Stack está concluída.',
    developmentTitle: 'Interfaces em prática', developmentDescription: 'Em 2023, criei interfaces e landing pages na Wexark, como voluntário, e na Penumbra Digital, como freelancer remunerado por entrega. Usei HTML, CSS, JavaScript, React e Git, enquanto também trabalhava com atendimento.',
    cxTitle: 'Pessoas e operações', cxDescription: 'Na Concilig, comecei no atendimento, passei a criar e conduzir treinamentos e depois assumi a supervisão de equipes. Meu trabalho incluía ouvir atendimentos, acompanhar indicadores e dar feedback para a equipe.',
    timelineInstruction: 'Role para avançar ou voltar. Se preferir, escolha uma data.', timelineManual: 'Escolha uma data ou use o controle deslizante.', timelineRange: 'Escolher período da trajetória', timelinePeriods: 'Períodos da trajetória', timelinePause: 'Pausar brilho', timelineResume: 'Retomar brilho',
    today: 'HOJE', nowTitle: 'Novos caminhos', nowDescription: 'Hoje curso Engenharia de Software e aprofundo meus estudos em back-end, SQL e integração de APIs. Também concluí cursos de automação com n8n. Uso IA como apoio na pesquisa, no desenvolvimento e na revisão do código.',
    contactEyebrow: '04 / CONTATO', contactTitle: 'Uma boa conversa<br><em>pode ser o começo.</em>', backTop: 'Voltar ao início ↑',
    appearanceLabel: 'Escolher aparência', menuOpen: 'Abrir navegação', menuClose: 'Fechar navegação', copyLabel: 'Copiar endereço de e-mail', emailLabel: 'Enviar e-mail para Caetano', copied: 'E-mail copiado.', copyFallback: 'Copie:', pageTitle: 'Caetano Coimbra — Engenharia de software', description: 'Portfólio de Caetano Coimbra. Explore projetos full stack, leia o estudo de caso do PokéSlot e conheça minha trajetória em interfaces, atendimento e liderança.',
  },
  en: {
    skip: 'Skip to content', navStory: 'Background', navProjects: 'Projects', studioNav: 'Studio', studioMore: 'About me', studioDescription: 'Caê emerges from the coin, turns his head and is revealed sitting at his computer.', navContact: 'Contact',
    themeTitle: 'Choose a palette', themeCopper: 'Copper', themeCopperNote: 'Charcoal, copper and ivory', themeMist: 'Mist', themeMistNote: 'Deep teal and silver', themeIris: 'Iris', themeIrisNote: 'Ink, violet and cyan',
    heroDescription: 'My path has taken me through interfaces, customer service, training and operations leadership. That mix taught me to look at what people need from a service and what it takes to provide it. Today I bring that perspective to the digital solutions and automations I build as a <strong>Software Engineer</strong> working across the <strong>Full Stack</strong>.',
    focusSoftware: 'Websites and applications', focusSeo: 'SEO and digital presence', focusChat: 'Chatbot automation', focusAds: 'Paid traffic campaigns', scrollCue: 'Scroll to explore',
    heroProjects: 'View projects', heroRole: 'Software engineering · Full stack',
    coinRimLabel: 'SOFTWARE ENGINEERING',
    perspectiveEyebrow: 'MY BACKGROUND?', perspectiveTitle: 'Every interface user<br><em>has a context.</em>',
    perspectiveDescription: 'When information is hard to find or a task has confusing steps, both the people using a service and those providing it feel the difference. My experience in customer service and with teams helps me look at these obstacles and find clearer paths.',
    downloadCv: 'Download résumé (PT)',
    servicesEyebrow: 'HOW I CAN HELP', servicesTitle: 'From an idea to connecting<br><em>with the right people.</em>', servicesIntro: 'Every business has its own challenges. Together, we can find an approach that fits your needs, from digital presence to customer service.',
    serviceSoftwareTitle: 'Websites and applications', serviceSoftwareDescription: 'Digital experiences that showcase your work, make tasks easier and connect your business with people.',
    serviceSeoTitle: 'SEO and search presence', serviceSeoDescription: 'Structure and content designed to help people find your business through search engines.',
    serviceAdsTitle: 'Paid advertising campaigns', serviceAdsDescription: 'Campaigns that connect your services with people who may be interested in what you offer.',
    serviceChatTitle: 'Chatbot automation', serviceChatDescription: 'Conversation flows that answer common questions and make the first point of contact more efficient.', servicesContact: 'Let’s discuss your project',
    projectsEyebrow: '01 / PROJECTS', projectsTitle: 'Projects',
    projectsViewLabel: 'View projects', projectsCardsView: 'Cards', projectsWheelView: 'Wheel', projectsWheelHint: 'Choose a project on the wheel',
    projectTech: 'Technologies', githubSource: 'Code on GitHub',
    pokeType: 'GAME · LEARNING PROJECT', pokeDescription: 'I built a spin game about completing the Kanto Pokédex. Each round is saved in PostgreSQL so players can pick up where they left off if their connection drops.', pokePlay: 'Play PokéSlot', pokeCase: 'Read the case study',
    opticaType: 'BUSINESS WEBSITE · DEMO', opticaDescription: 'In this demo for Óptica Cidade, I brought photos, addresses and opening hours for all three stores into one place to help visitors choose a location.', opticaVisit: 'View demo',
    portfolioWheelName: 'Portfolio', portfolioType: 'PERSONAL WEBSITE · YOU ARE HERE', portfolioTitle: 'My portfolio', portfolioDescription: 'I designed and built this portfolio with AI assistance. The coin and the layered avatar respond to scrolling. You can also explore the projects and my background by touch or keyboard.', portfolioVisit: 'Back to the beginning',
    journeyEyebrow: '02 / BACKGROUND', journeyTitle: 'The journey is<br><em>part of the work.</em>', journeyIntro: 'I started by making pages for online communities. That led to interface work, years in customer service and team leadership, and a degree in Software Engineering that I’m pursuing today.',
    earlyTitle: 'Early discoveries', earlyDescription: 'I started with HTML, CSS and JavaScript in Tumblr and text-based RPG communities. I learned from tutorials, including ones in English, and made pages for blogs, fan clubs and games. Some became paid work for people in Brazil and abroad.',
    educationTitle: 'Training and foundations', educationDescription: 'At Trybe, I built on what I had learned on my own, studying React, Node.js, SQL and NoSQL databases, and testing. My Full Stack Web Development training is now complete.',
    developmentTitle: 'Interfaces in practice', developmentDescription: 'In 2023, I built interfaces and landing pages as a volunteer at Wexark and as a paid freelancer at Penumbra Digital. I used HTML, CSS, JavaScript, React and Git alongside my customer service job.',
    cxTitle: 'People and operations', cxDescription: 'At Concilig, I started in customer service, then created and delivered training before moving into team supervision. My work included listening to calls, tracking performance and giving the team feedback.',
    timelineInstruction: 'Scroll to move forward or back, or choose a date.', timelineManual: 'Choose a date or use the slider.', timelineRange: 'Choose a period of the journey', timelinePeriods: 'Periods of the journey', timelinePause: 'Pause glow', timelineResume: 'Resume glow',
    today: 'TODAY', nowTitle: 'New directions', nowDescription: 'I am now studying Software Engineering and building my knowledge of back-end development, SQL and API integration. I have also completed n8n automation courses. I use AI to support research, development and code review.',
    contactEyebrow: '04 / CONTACT', contactTitle: 'A good conversation<br><em>can be the beginning.</em>', backTop: 'Back to top ↑',
    appearanceLabel: 'Choose appearance', menuOpen: 'Open navigation', menuClose: 'Close navigation', copyLabel: 'Copy email address', emailLabel: 'Send Caetano an email', copied: 'Email copied.', copyFallback: 'Copy:', pageTitle: 'Caetano Coimbra — Software engineering', description: 'Caetano Coimbra’s portfolio. Explore full-stack projects, read the PokéSlot case study and trace my path through interface design, customer service and team leadership.',
  },
};

const root = document.documentElement;
const appearanceButton = document.querySelector('#appearance-toggle');
const appearancePanel = document.querySelector('#appearance-panel');
const menuButton = document.querySelector('#menu-toggle');
const navigation = document.querySelector('#navegacao');
const navigationLinks = navigation.querySelectorAll('a');
const emailAddress = document.querySelector('.contact__email > a').textContent.trim();
let language = readPreference('cc-language', 'pt');
if (!Object.hasOwn(translations, language)) language = 'pt';

function readPreference(key, fallback) {
  try { return localStorage.getItem(key) || fallback; }
  catch { return fallback; }
}

function savePreference(key, value) {
  try { localStorage.setItem(key, value); }
  catch { /* A apresentação continua funcionando sem armazenamento local. */ }
}

function setLanguage(nextLanguage) {
  if (!Object.hasOwn(translations, nextLanguage)) return;
  language = nextLanguage;
  const copy = translations[language];
  document.querySelector('.brand').setAttribute('aria-label', language === 'en' ? 'Caetano Coimbra, home' : 'Caetano Coimbra, início');
  navigation.setAttribute('aria-label', language === 'en' ? 'Main navigation' : 'Navegação principal');
  for (const element of document.querySelectorAll('[data-i18n]')) {
    const key = element.dataset.i18n;
    if (copy[key]) element.innerHTML = copy[key];
  }
  for (const link of document.querySelectorAll('[data-case-link]')) {
    link.href = language === 'en' ? 'https://pokeslot.pages.dev/case/en/' : 'https://pokeslot.pages.dev/case/';
  }
  document.querySelectorAll('[data-project-view-group]').forEach(group => group.setAttribute('aria-label', copy.projectsViewLabel));
  for (const button of document.querySelectorAll('[data-language]')) {
    button.setAttribute('aria-pressed', String(button.dataset.language === language));
  }
  document.querySelectorAll('.language-switch').forEach(control => control.dataset.active = language);
  if (typeof mountStudioScreens === 'function') mountStudioScreens(document.querySelector('#studio-screens'), language, copy);
  root.lang = language === 'pt' ? 'pt-BR' : 'en';
  document.title = copy.pageTitle;
  document.querySelector('meta[name="description"]').content = copy.description;
  appearanceButton.setAttribute('aria-label', copy.appearanceLabel);
  appearanceButton.title = copy.appearanceLabel;
  menuButton.setAttribute('aria-label', navigation.classList.contains('is-open') ? copy.menuClose : copy.menuOpen);
  document.querySelector('#copy-email').setAttribute('aria-label', copy.copyLabel);
  document.querySelector('#copy-email').title = copy.copyLabel;
  document.querySelector('.contact__arrow').setAttribute('aria-label', copy.emailLabel);
  document.querySelector('#copy-feedback').textContent = '';
  savePreference('cc-language', language);
  document.dispatchEvent(new Event('portfolio:languagechange'));
}

function setTheme(theme) {
  if (!['cobre', 'neblina', 'iris'].includes(theme)) return;
  root.dataset.theme = theme;
  document.querySelector(`input[name="theme"][value="${theme}"]`).checked = true;
  document.querySelector('meta[name="theme-color"]').content = { cobre: '#100f11', neblina: '#0b1419', iris: '#100e1b' }[theme];
  savePreference('cc-theme', theme);
}

function closeAppearance(returnFocus = false) {
  appearancePanel.hidden = true;
  appearanceButton.setAttribute('aria-expanded', 'false');
  if (returnFocus) appearanceButton.focus();
}

function closeNavigation() {
  navigation.classList.remove('is-open');
  menuButton.setAttribute('aria-expanded', 'false');
  menuButton.setAttribute('aria-label', translations[language].menuOpen);
}

document.querySelectorAll('[data-language]').forEach(button => {
  button.addEventListener('click', () => setLanguage(button.dataset.language));
});

const languageSwitch = document.querySelector('.language-switch');
let dragStart = null;
let suppressLanguageClick = false;
languageSwitch.addEventListener('pointerdown', event => {
  if (event.isPrimary !== false) dragStart = { id: event.pointerId, x: event.clientX, y: event.clientY };
});
document.addEventListener('pointerup', event => {
  if (!dragStart || dragStart.id !== event.pointerId) return;
  const distance = event.clientX - dragStart.x;
  const vertical = event.clientY - dragStart.y;
  dragStart = null;
  if (Math.abs(distance) < 15 || Math.abs(distance) <= Math.abs(vertical)) return;
  setLanguage(distance > 0 ? 'en' : 'pt');
  suppressLanguageClick = true;
  setTimeout(() => { suppressLanguageClick = false; }, 0);
});
document.addEventListener('pointercancel', event => {
  if (dragStart?.id === event.pointerId) dragStart = null;
});
languageSwitch.addEventListener('click', event => {
  if (suppressLanguageClick) { event.stopImmediatePropagation(); event.preventDefault(); }
}, true);
document.querySelectorAll('.timeline details').forEach(item => {
  let openedByHover = false;
  let pinned = false;

  item.addEventListener('pointerenter', event => {
    if (event.pointerType !== 'mouse' || item.open) return;
    item.open = true;
    openedByHover = true;
  });
  item.addEventListener('pointerleave', event => {
    if (event.pointerType !== 'mouse') return;
    if (openedByHover && !pinned && !item.matches(':focus-within')) item.open = false;
    openedByHover = false;
  });
  item.querySelector('summary').addEventListener('click', event => {
    if (event.detail > 0 && openedByHover) {
      event.preventDefault();
      openedByHover = false;
      pinned = true;
      return;
    }
    pinned = false;
  });
});

appearanceButton.addEventListener('click', () => {
  const opening = appearancePanel.hidden;
  appearancePanel.hidden = !opening;
  appearanceButton.setAttribute('aria-expanded', String(opening));
  if (opening) {
    closeNavigation();
    appearancePanel.querySelector('input:checked').focus();
  }
});

document.querySelectorAll('input[name="theme"]').forEach(input => {
  input.addEventListener('change', () => setTheme(input.value));
});

menuButton.addEventListener('click', () => {
  const opening = !navigation.classList.contains('is-open');
  closeAppearance();
  navigation.classList.toggle('is-open', opening);
  menuButton.setAttribute('aria-expanded', String(opening));
  menuButton.setAttribute('aria-label', opening ? translations[language].menuClose : translations[language].menuOpen);
  if (opening) navigationLinks[0].focus();
});

navigationLinks.forEach(link => link.addEventListener('click', closeNavigation));
navigation.addEventListener('focusout', event => {
  if (event.relatedTarget && event.relatedTarget !== menuButton && !navigation.contains(event.relatedTarget)) closeNavigation();
});

document.addEventListener('click', event => {
  if (!event.target.closest('.appearance')) closeAppearance();
  if (!event.target.closest('.header')) closeNavigation();
});

document.addEventListener('keydown', event => {
  if (event.key !== 'Escape') return;
  if (!appearancePanel.hidden) closeAppearance(true);
  if (navigation.classList.contains('is-open')) { closeNavigation(); menuButton.focus(); }
});


document.querySelector('#copy-email').addEventListener('click', async () => {
  const feedback = document.querySelector('#copy-feedback');
  try {
    if (!navigator.clipboard) throw new Error('Clipboard unavailable');
    await navigator.clipboard.writeText(emailAddress);
    feedback.textContent = translations[language].copied;
  } catch { feedback.textContent = `${translations[language].copyFallback} ${emailAddress}`; }
});

if ('IntersectionObserver' in window) {
  const sections = document.querySelectorAll('#servicos, #projetos, #trajetoria, #contato .studio-contact__surface');
  let sectionObserver;
  function observeSections() {
    sectionObserver?.disconnect();
    const edge = Math.round(window.innerHeight * .28);
    const visible = new Set();
    sectionObserver = new IntersectionObserver(entries => {
      entries.forEach(({ target, isIntersecting }) => {
        if (isIntersecting) visible.add(target);
        else visible.delete(target);
      });
      const section = [...visible].at(-1)?.closest('section, #servicos');
      navigation.querySelectorAll('a').forEach(link => {
        if (section && link.hash === '#' + section.id) link.setAttribute('aria-current', 'location');
        else link.removeAttribute('aria-current');
      });
    }, { rootMargin: `-${edge}px 0px -${window.innerHeight - edge - 2}px 0px` });
    sections.forEach(section => sectionObserver.observe(section));
  }
  observeSections();
  window.addEventListener('resize', observeSections, { passive: true });
}

document.querySelector('#year').textContent = String(new Date().getFullYear());
setTheme(readPreference('cc-theme', root.dataset.theme));
setLanguage(language);
