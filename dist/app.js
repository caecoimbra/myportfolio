// Os textos e o estado de apresentação ficam separados da estrutura HTML e do CSS.
const translations = {
  pt: {
    pulseTitle: 'Pulse do GitHub', pulseIntro: 'Contribuições no meu perfil do GitHub nos últimos seis meses.',
    pulseRepos: 'Repositórios dos projetos',
    pulseLess: 'Menos', pulseMore: 'Mais', pulseHelp: 'Toque em um dia ou use as setas para explorar o calendário.',
    pulseLoad: 'Carregar calendário', pulseLoading: 'Carregando calendário…', pulseError: 'Calendário indisponível. Você também pode consultar o perfil @caecoimbra.',
    scopeTitle: 'Simulador de escopo', scopeIntro: 'Você quer atrair visitas pelo Google, receber pedidos pelo site ou responder clientes nas redes? Combine os serviços e leve um resumo do projeto para a nossa conversa.',
    scopeChoose: 'De quais serviços você precisa?', scopeWeb: 'Sites e aplicações', scopeSite: 'Landing page e SEO local', scopeChat: 'Automação de redes sociais com IA', scopeAds: 'Gestão de tráfego pago',
    scopeGoal: 'O que você quer facilitar? (opcional)', scopeGoalHint: 'Por exemplo, permitir que alguém consulte seu catálogo ou agende uma visita.',
    scopeResult: 'Seu escopo', scopeEmpty: 'Selecione um serviço para ver o percurso e as entregas.', scopeFlow: 'Percurso do cliente', scopeDeliveries: 'Entregas e materiais', scopeTiming: 'Prazo de implantação', scopeReview: 'Revisar no formulário', scopeDirect: 'Ir direto ao contato',
    scopeLoadError: 'O simulador não carregou. Selecione um serviço para tentar novamente ou vá direto ao contato.',
    commandTitle: 'Comandos', commandSearch: 'Buscar um comando', commandClose: 'Fechar comandos', commandLoading: 'Carregando comandos…', commandFailed: 'Não foi possível carregar os comandos. Feche e abra novamente para tentar.',
    compareTitle: 'Da foto ao avatar', comparePhoto: 'Foto', compareAvatar: 'Avatar', compareHint: 'Arraste a divisória ou escolha um retrato.',
    skip: 'Pular para o conteúdo', navStory: 'Trajetória', navProjects: 'Projetos', studioNav: 'Estúdio', studioMore: 'Saiba mais', studioDescription: 'Caê surge da moeda, vira o rosto e aparece sentado ao computador.', navContact: 'Contato',
    themeTitle: 'Escolha a paleta', themeCopper: 'Cobre', themeCopperNote: 'Carvão, cobre e marfim', themeMist: 'Neblina', themeMistNote: 'Azul-petróleo e prata', themeIris: 'Íris', themeIrisNote: 'Tinta, violeta e ciano',
    heroDescription: 'Minha trajetória passou por interfaces, atendimento, treinamento e liderança operacional. Essa combinação me ensinou a olhar para as necessidades de quem usa um serviço e para o contexto de quem o oferece. Hoje levo esse olhar para pensar e desenvolver soluções digitais com clareza e propósito, além de automações sob a ótica de um <strong>Software Engineer</strong> com atuação <strong>Full Stack</strong>.',
    focusSoftware: 'Sites e aplicações', focusSeo: 'SEO e presença digital', focusChat: 'Automação com chatbots', focusAds: 'Campanhas em tráfego pago', scrollCue: 'Role para explorar',
    heroProjects: 'Ver projetos', heroRole: 'Engenharia de software · Full stack',
    coinRimLabel: 'ENGENHARIA DE SOFTWARE',
    perspectiveTitle: 'Quem usa uma interface<br><em>tem um contexto.</em>',
    perspectiveDescription: 'Quando uma informação é difícil de encontrar ou uma tarefa tem etapas confusas, quem usa e quem presta o serviço sentem a diferença. Minha experiência com atendimento e equipes me ajuda a olhar para esses obstáculos e buscar caminhos mais claros.',
    downloadCv: 'Baixar currículo (PT)', cvUrl: '/assets/Caetano-Coimbra-Curriculo.pdf',
    servicesTitle: 'Da ideia ao encontro<br><em>com as pessoas certas.</em>', servicesIntro: 'Cada negócio tem desafios próprios. Podemos encontrar o caminho que faz sentido para o seu momento, da presença digital ao atendimento.',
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
    journeyEyebrow: '02 / TRAJETÓRIA', journeyTitle: 'O caminho também<br><em>faz parte do trabalho.</em>', journeyIntro: 'Em 2023, eu atendia clientes na Concilig e, em paralelo, desenvolvia interfaces para a web. As datas abaixo mostram onde aprendi a programar, como cheguei à supervisão de equipes e o que estou construindo hoje.',
    earlyTitle: 'Do Tumblr às primeiras encomendas', earlyDescription: 'Aprendi HTML, CSS e JavaScript para personalizar páginas das comunidades de Tumblr e RPG por texto de que eu participava. Seguia tutoriais, inclusive em inglês, e experimentava no próprio código. As páginas para blogs, fã-clubes e jogos renderam minhas primeiras encomendas, de pessoas do Brasil e do exterior.',
    educationTitle: 'Minha base técnica na Trybe', educationDescription: 'A Trybe foi minha principal base técnica inicial. Concluí a formação Full Stack, dos fundamentos com JavaScript, HTML, CSS e Git ao front-end com React e ao back-end com Node.js, TypeScript e SQL. Também estudei Docker, testes automatizados, orientação a objetos e SOLID. Em Ciência da Computação, trabalhei com Python, algoritmos e estruturas de dados. A formação incluiu colaboração em equipe e metodologias ágeis.',
    developmentTitle: 'Front-end na Wexark e na Penumbra Digital', developmentDescription: 'Na Wexark, contribuí como voluntário em interfaces web e organizava as tarefas com a equipe usando Scrum e Kanban. Na Penumbra Digital, atuei como desenvolvedor front-end freelancer, participando da construção de 4 landing pages comerciais e 6 telas para produtos SaaS. Contribuí para melhorias de interface, responsividade e SEO que elevaram em 20% a conversão dos formulários, reduziram em 30% o tempo de carregamento e ampliaram em 15% os acessos orgânicos. Trabalhei com HTML, CSS, JavaScript e React, utilizando Git para versionamento e colaboração nas entregas.',
    cxTitle: 'Do atendimento à supervisão na Concilig', cxDescription: 'Como operador, tive destaque por seis meses seguidos nas avaliações positivas dos clientes. Depois, criei materiais e conduzi treinamentos para atendimento, help desk e vendas. Já na supervisão, ouvia atendimentos e usava os indicadores para orientar feedbacks e planos de ação. Depois da Concilig, trabalhei com vendas consultivas na Porto Vale Consórcios até maio de 2026.',
    timelineInstruction: 'Role para avançar ou voltar. Se preferir, escolha uma data.', timelineManual: 'Escolha uma data ou use o controle deslizante.', timelineRange: 'Escolher período da trajetória', timelinePeriods: 'Períodos da trajetória', timelinePause: 'Pausar brilho', timelineResume: 'Retomar brilho',
    today: 'HOJE', nowTitle: 'Engenharia de Software e um jogo publicado', nowDescription: 'Curso Engenharia de Software na UNIASSELVI. Na Alura, concluí trilhas de tráfego pago, automação com n8n e IA para marketing e negócios. Estudei planejamento e segmentação de campanhas, Google Ads, Meta Ads e mensuração com GA4 e Google Tag Manager. No PokéSlot, jogo que idealizei e desenvolvi com apoio de IA, cuidei para que uma queda de conexão não custasse fichas ao jogador. Cada giro fica salvo no PostgreSQL e pode ser recuperado quando ele volta.',
    backTop: 'Voltar ao início',
    xrayTitle: 'Modo Raio-X',
    appearanceLabel: 'Escolher aparência', menuOpen: 'Abrir navegação', menuClose: 'Fechar navegação', copyLabel: 'Copiar endereço de e-mail', emailLabel: 'Enviar e-mail para Caetano', copied: 'E-mail copiado.', copyFallback: 'Copie:', pageTitle: 'Caetano Coimbra — Engenharia de software', description: 'Portfólio de Caetano Coimbra. Explore projetos full stack, leia o estudo de caso do PokéSlot e conheça minha trajetória em interfaces, atendimento e liderança.',
  },
  en: {
    pulseTitle: 'GitHub Pulse', pulseIntro: 'Contributions on my GitHub profile in the last six months.',
    pulseRepos: 'Project repositories',
    pulseLess: 'Less', pulseMore: 'More', pulseHelp: 'Tap a day or use the arrow keys to explore the calendar.',
    pulseLoad: 'Load calendar', pulseLoading: 'Loading calendar…', pulseError: 'Calendar unavailable. You can also visit the @caecoimbra profile.',
    scopeTitle: 'Project scope planner', scopeIntro: 'Want customers to find you on Google, place orders on your site or get answers on social media? Choose the services you need and bring the project outline to our conversation.',
    scopeChoose: 'Which services do you need?', scopeWeb: 'Websites and applications', scopeSite: 'Landing page and local SEO', scopeChat: 'AI-assisted social media automation', scopeAds: 'Paid campaign management',
    scopeGoal: 'What would you like to make easier? (optional)', scopeGoalHint: 'For example, letting someone browse your catalogue or book a visit.',
    scopeResult: 'Your project scope', scopeEmpty: 'Choose a service to see the customer journey and deliverables.', scopeFlow: 'Customer journey', scopeDeliveries: 'Deliverables and materials', scopeTiming: 'Setup timeline', scopeReview: 'Review in contact form', scopeDirect: 'Go straight to contact',
    scopeLoadError: 'The planner could not load. Select a service to try again or go straight to contact.',
    commandTitle: 'Commands', commandSearch: 'Search commands', commandClose: 'Close commands', commandLoading: 'Loading commands…', commandFailed: 'Could not load commands. Close and reopen to try again.',
    compareTitle: 'From photo to avatar', comparePhoto: 'Photo', compareAvatar: 'Avatar', compareHint: 'Drag the divider or choose a portrait.',
    skip: 'Skip to content', navStory: 'Background', navProjects: 'Projects', studioNav: 'Studio', studioMore: 'About me', studioDescription: 'Caê emerges from the coin, turns his head and is revealed sitting at his computer.', navContact: 'Contact',
    themeTitle: 'Choose a palette', themeCopper: 'Copper', themeCopperNote: 'Charcoal, copper and ivory', themeMist: 'Mist', themeMistNote: 'Deep teal and silver', themeIris: 'Iris', themeIrisNote: 'Ink, violet and cyan',
    heroDescription: 'My path has taken me through interfaces, customer service, training and operations leadership. That mix taught me to look at what people need from a service and what it takes to provide it. Today I bring that perspective to the digital solutions and automations I build as a <strong>Software Engineer</strong> working across the <strong>Full Stack</strong>.',
    focusSoftware: 'Websites and applications', focusSeo: 'SEO and digital presence', focusChat: 'Chatbot automation', focusAds: 'Paid traffic campaigns', scrollCue: 'Scroll to explore',
    heroProjects: 'View projects', heroRole: 'Software engineering · Full stack',
    coinRimLabel: 'SOFTWARE ENGINEERING',
    perspectiveTitle: 'Every interface user<br><em>has a context.</em>',
    perspectiveDescription: 'When information is hard to find or a task has confusing steps, both the people using a service and those providing it feel the difference. My experience in customer service and with teams helps me look at these obstacles and find clearer paths.',
    downloadCv: 'Download résumé (EN)', cvUrl: '/assets/Caetano-Coimbra-Resume-EN.pdf',
    servicesTitle: 'From an idea to connecting<br><em>with the right people.</em>', servicesIntro: 'Every business has its own challenges. Together, we can find an approach that fits your needs, from digital presence to customer service.',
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
    journeyEyebrow: '02 / BACKGROUND', journeyTitle: 'The journey is<br><em>part of the work.</em>', journeyIntro: 'In 2023, I was handling customer calls at Concilig while building web interfaces on the side. These milestones trace where I learned to code, how I came to lead a team, and what I’m building today.',
    earlyTitle: 'From Tumblr to my first commissions', earlyDescription: 'I learned HTML, CSS and JavaScript to customize pages for the Tumblr and text-based role-playing communities I belonged to. I followed tutorials, including ones in English, and tried things out in the code. Pages for blogs, fan clubs and games led to my first paid commissions from people in Brazil and abroad.',
    educationTitle: 'My technical foundation at Trybe', educationDescription: 'Trybe gave me my initial technical foundation. I completed the Full Stack program, from JavaScript, HTML, CSS and Git fundamentals to React front-end development and back-end development with Node.js, TypeScript and SQL. I also studied Docker, automated testing, object-oriented programming and SOLID. The Computer Science module covered Python, algorithms and data structures. The program also included teamwork and agile methods.',
    developmentTitle: 'Front-end work at Wexark and Penumbra Digital', developmentDescription: 'At Wexark, I volunteered on web interfaces and used Scrum and Kanban with the team to organize our work. At Penumbra Digital, I worked as a freelance front-end developer, contributing to 4 business landing pages and 6 screens for SaaS products. I contributed to interface, responsive design and SEO improvements that increased form conversion rates by 20%, reduced loading times by 30% and increased organic traffic by 15%. I worked with HTML, CSS, JavaScript and React, using Git for version control and collaboration.',
    cxTitle: 'From customer support to team supervision at Concilig', cxDescription: 'As a support agent, I earned recognition for positive customer ratings six months in a row. I went on to create materials and train customer service, help desk and sales teams. As a supervisor, I reviewed calls alongside performance data to give feedback and plan follow-up actions. After Concilig, I worked in consultative sales at Porto Vale Consórcios until May 2026.',
    timelineInstruction: 'Scroll to move forward or back, or choose a date.', timelineManual: 'Choose a date or use the slider.', timelineRange: 'Choose a period of the journey', timelinePeriods: 'Periods of the journey', timelinePause: 'Pause glow', timelineResume: 'Resume glow',
    today: 'TODAY', nowTitle: 'Software engineering and a game I shipped', nowDescription: 'I’m studying Software Engineering at UNIASSELVI. At Alura, I completed learning paths in paid advertising, n8n automation and AI for marketing and business. I studied campaign planning and audience targeting, Google Ads, Meta Ads, and measurement with GA4 and Google Tag Manager. While building PokéSlot, a game I designed and developed with AI assistance, I had to account for dropped connections. Each spin is saved in PostgreSQL so players can recover their round without spending their tokens twice.',
    backTop: 'Back to top',
    xrayTitle: 'X-ray mode',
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
const copyButton = document.querySelector('#copy-email');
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
  for (const link of document.querySelectorAll('[data-resume-link]')) {
    link.href = copy.cvUrl;
    link.hreflang = language === 'pt' ? 'pt-BR' : 'en';
  }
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
  copyButton.setAttribute('aria-label', copy.copyLabel);
  copyButton.title = copy.copyLabel;
  delete copyButton.dataset.copied;
  document.querySelector('.contact__arrow').setAttribute('aria-label', copy.emailLabel);
  document.querySelector('#copy-feedback').textContent = '';
  savePreference('cc-language', language);
  document.dispatchEvent(new Event('portfolio:languagechange'));
}

function setTheme(theme) {
  if (!['cobre', 'neblina', 'iris'].includes(theme)) return;
  const changed = root.dataset.theme !== theme;
  root.dataset.theme = theme;
  document.querySelector(`input[name="theme"][value="${theme}"]`).checked = true;
  document.querySelector('meta[name="theme-color"]').content = { cobre: '#100f11', neblina: '#0b1419', iris: '#100e1b' }[theme];
  savePreference('cc-theme', theme);
  if (changed) globalThis.playPortfolioCue?.('pop');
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


async function copyContactEmail() {
  const feedback = document.querySelector('#copy-feedback');
  try {
    if (!navigator.clipboard) throw new Error('Clipboard unavailable');
    await navigator.clipboard.writeText(emailAddress);
    copyButton.dataset.copied = '';
    feedback.textContent = translations[language].copied;
  } catch {
    delete copyButton.dataset.copied;
    feedback.textContent = `${translations[language].copyFallback} ${emailAddress}`;
  }
  return feedback.textContent;
}
copyButton.addEventListener('click', copyContactEmail);

const xrayToggle = document.querySelector('#xray-toggle');
let xrayAttempts = 0, xrayModule;
async function openXray(source) {
  const error = document.querySelector('#xray-error');
  error.textContent = '';
  try {
    xrayModule ??= import(xrayAttempts++ ? './xray.js?retry=' + xrayAttempts : './xray.js');
    (await xrayModule).openInspector(source);
  } catch {
    xrayModule = null;
    error.textContent = language === 'en' ? 'X-ray could not load. Open it again to retry.' : 'O Raio-X não carregou. Abra novamente para tentar.';
  }
}
if ('IntersectionObserver' in window) {
  const visible = new Set();
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      const inView = entry.intersectionRatio >= .25;
      if (inView) visible.add(entry.target);
      else visible.delete(entry.target);
      entry.target.toggleAttribute('data-glint', inView && !document.hidden);
    }
  }, {threshold: .25});
  document.querySelectorAll('#xray-toggle, .studio-contact__submit').forEach(button => observer.observe(button));
  document.addEventListener('visibilitychange', () => {
    for (const button of visible) button.toggleAttribute('data-glint', !document.hidden);
  });
}
if (xrayToggle) {
  xrayToggle.hidden = false;
  xrayToggle.addEventListener('click', () => {
    if (xrayToggle.getAttribute('aria-expanded') === 'true') document.querySelector('#xray-panel button').click();
    else openXray(xrayToggle);
  });
}

function enableCommandPalette() {
  const dialog = document.querySelector('#command-palette');
  if (!dialog?.showModal) return;
  const trigger = document.querySelector('#command-toggle');
  const search = dialog.querySelector('input');
  const status = dialog.querySelector('[role=status]');
  let controller, pending, opener, queuedQuery, attempts = 0;
  function localizeDialog() {
    const copy = translations[language];
    trigger.title = copy.commandTitle + (/Mac|iPhone|iPad/.test(navigator.platform) ? ' (⌘K)' : ' (Ctrl+K)');
    search.placeholder = copy.commandSearch;
    dialog.querySelector('#command-close').setAttribute('aria-label', copy.commandClose);
  }
  async function open(source) {
    if (dialog.open) return;
    opener = source;
    queuedQuery = null;
    closeNavigation();
    closeAppearance();
    search.value = '';
    dialog.showModal();
    globalThis.playPortfolioCue?.('pop');
    search.focus();
    if (controller) { controller.refresh(); return; }
    status.textContent = translations[language].commandLoading;
    try {
      if (!pending) {
        const url = attempts++ ? './command-palette.js?retry=' + attempts : './command-palette.js';
        pending = import(url).then(module => module.mountCommands(dialog, {
          setTheme, setLanguage, copyContactEmail, openXray: () => openXray(opener || trigger),
          resumeLabels: [translations.pt.downloadCv, translations.en.downloadCv],
        }));
      }
      controller = await pending;
      if (dialog.open) {
        controller.refresh();
        if (queuedQuery === search.value) controller.runSelected();
        queuedQuery = null;
      }
    } catch {
      pending = null;
      status.textContent = translations[language].commandFailed;
    }
  }
  trigger.hidden = false;
  localizeDialog();
  trigger.addEventListener('click', () => open(trigger));
  search.addEventListener('keydown', event => {
    if (!controller && event.key === 'Enter' && !event.repeat && !event.isComposing) {
      event.preventDefault();
      queuedQuery = search.value;
    }
  });
  document.addEventListener('portfolio:languagechange', localizeDialog);
  document.addEventListener('keydown', event => {
    if (event.defaultPrevented || event.repeat || event.isComposing || event.altKey || event.shiftKey) return;
    if (!(event.metaKey || event.ctrlKey) || event.key.toLowerCase() !== 'k') return;
    event.preventDefault();
    if (dialog.open) dialog.close();
    else open(document.activeElement === document.body ? trigger : document.activeElement);
  });
  dialog.addEventListener('close', () => {
    if (!dialog.open && (document.activeElement === document.body || dialog.contains(document.activeElement))) opener?.focus({preventScroll:true});
  });
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const bounds = dialog.getBoundingClientRect();
    if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) dialog.close();
  });
}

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
enableCommandPalette();
enableInterfaceSound();

function enableInterfaceSound() {
  const button = document.querySelector('#sound-toggle');
  const Context = window.AudioContext || window.webkitAudioContext;
  if (!button || !Context) return;
  const hint = button.querySelector('#sound-hint');
  let enabled = readPreference('cc-sound', 'on') !== 'off';
  let context, synth, loading, queued, attempts = 0, revision = 0;

  function updateControl() {
    const en = language === 'en';
    const state = !enabled ? 'off' : context?.state === 'running' ? 'on' : 'waiting';
    button.dataset.soundState = state;
    button.setAttribute('aria-pressed', state === 'waiting' ? 'mixed' : String(enabled));
    button.setAttribute('aria-label', en ? 'Interface sounds' : 'Sons da interface');
    const prompt = state === 'waiting' ? (en ? 'Tap to allow sound' : 'Toque para liberar o som')
      : state === 'on' ? (en ? 'Mute sounds' : 'Desativar sons') : (en ? 'Enable sounds' : 'Ativar sons');
    button.title = prompt;
    hint.textContent = prompt;
    if (state !== 'waiting') delete button.dataset.prompt;
  }

  function unlock(force = false) {
    if (!enabled || document.hidden) return;
    try {
      if (!context) {
        context = new Context();
        context.addEventListener('statechange', () => {
          updateControl();
          if (context.state !== 'running' || !queued) return;
          const {cue, start, options} = queued;
          queued = null;
          if (performance.now() - start < 350) play(cue, options, start);
        });
      }
      if (force || context.state !== 'running') context.resume().catch(() => {});
    } catch { /* Audio may be restricted by the browser. */ }
  }

  function silence() {
    revision++;
    queued = null;
    synth?.silence();
    context?.suspend().catch(() => {});
  }

  function prepareSounds() {
    loading ??= import(attempts++ ? './sound.js?retry=' + attempts : './sound.js').catch(() => {
      loading = undefined;
      return null;
    });
    return loading;
  }

  async function play(cue, options = {}, start = performance.now()) {
    if (!enabled || document.hidden) return;
    // A returning visitor's browser may already allow audio on the first wheel turn.
    if (!context) unlock();
    if (!context) return;
    if (context.state !== 'running') {
      if (options.queueWhileBlocked !== false) queued = {cue, start, options};
      button.dataset.prompt = '';
      return;
    }
    const request = revision;
    try {
      const module = await prepareSounds();
      if (!module || request !== revision || performance.now() - start > (options.maxDelay ?? 750) || document.hidden || context.state !== 'running') return;
      synth ??= module.createSounds(context);
      synth.play(cue);
    } catch { loading = undefined; }
  }

  function onGesture(event) {
    if (!enabled || document.hidden || !event.isTrusted || button.contains(event.target) || event.repeat) return;
    if (context?.state !== 'running') unlock();
    if (context && !loading) prepareSounds();
  }
  for (const type of ['pointerdown', 'pointerup', 'click', 'touchend', 'keydown']) {
    document.addEventListener(type, onGesture, {capture: true, passive: true});
  }
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) silence();
    else unlock(true);
  });
  button.addEventListener('click', () => {
    // If autoplay was blocked, the first click releases audio in this gesture.
    enabled = button.dataset.soundState !== 'on';
    savePreference('cc-sound', enabled ? 'on' : 'off');
    updateControl();
    if (enabled) { unlock(true); play('pop'); }
    else silence();
  });
  document.addEventListener('portfolio:languagechange', updateControl);
  globalThis.playPortfolioCue = play;
  unlock();
  updateControl();
  button.hidden = false;
}

const scopeSection = document.querySelector('#simulador');
if (scopeSection) {
  let loading;
  const loadScope = () => {
    loading ??= import('./scope-simulator.js').then(module => {
      module.mountScope(scopeSection);
      scopeSection.removeEventListener('focusin', loadScope);
      scopeSection.removeEventListener('click', loadScope);
    }).catch(() => {
      loading = null;
      scopeSection.querySelector('#scope-notice').textContent = translations[language].scopeLoadError;
    });
  };
  scopeSection.addEventListener('focusin', loadScope);
  scopeSection.addEventListener('click', loadScope);
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => {
      if (entries.some(entry => entry.isIntersecting)) { observer.disconnect(); loadScope(); }
    }, {rootMargin: '350px'});
    observer.observe(scopeSection);
  }
}

const pulseSection = document.querySelector('#github-pulse');
if (pulseSection) {
  const repos = pulseSection.querySelector('.github-pulse__repos');
  const list = repos.querySelector('ul');
  for (const card of document.querySelectorAll('#projetos [data-project]')) {
    const source = card.querySelector('a[data-project-repo][href]:not([hidden], [aria-disabled="true"])');
    const title = card.querySelector('h3');
    if (!source || !title) continue;
    const link = document.createElement('a');
    link.href = source.href;
    link.target = source.target;
    link.rel = source.rel;
    const label = document.createElement('span');
    label.textContent = title.textContent;
    if (title.dataset.i18n) label.dataset.i18n = title.dataset.i18n;
    const arrow = document.createElement('span');
    arrow.setAttribute('aria-hidden', 'true');
    arrow.textContent = '↗';
    link.append(label, arrow);
    const item = document.createElement('li');
    item.append(link);
    list.append(item);
  }
  repos.hidden = !list.childElementCount;
  const button = pulseSection.querySelector('[data-pulse-load]');
  const notice = pulseSection.querySelector('[data-pulse-status]');
  let pending = false;
  let moduleAttempts = 0;
  let pulseModule;
  let observer;
  async function loadPulse(event) {
    if (event?.type === 'focusin' && event.target === button) return;
    if (pending) return;
    pending = true;
    const manual = event?.currentTarget === button;
    observer?.disconnect();
    button.hidden = true;
    notice.dataset.i18n = 'pulseLoading';
    notice.textContent = translations[language].pulseLoading;
    try {
      pulseModule ??= await import(moduleAttempts++ ? './github-pulse.js?retry=' + moduleAttempts : './github-pulse.js');
      await pulseModule.mountPulse(pulseSection);
      delete notice.dataset.i18n;
      notice.textContent = '';
      pulseSection.removeEventListener('focusin', loadPulse);
      if (manual && document.activeElement === document.body) pulseSection.focus({preventScroll: true});
    } catch {
      notice.dataset.i18n = 'pulseError';
      notice.textContent = translations[language].pulseError;
      pulseSection.removeEventListener('focusin', loadPulse);
      button.hidden = false;
      if (manual && document.activeElement === document.body) button.focus({preventScroll: true});
      pending = false;
    }
  }
  button.addEventListener('click', loadPulse);
  pulseSection.addEventListener('focusin', loadPulse);
  if ('IntersectionObserver' in window) {
    observer = new IntersectionObserver(entries => {
      if (entries.some(entry => entry.isIntersecting)) loadPulse();
    }, { rootMargin: '280px' });
    observer.observe(pulseSection);
  } else {
    button.hidden = false;
  }
}
