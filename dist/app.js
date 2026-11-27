// Os textos e o estado de apresentação ficam separados da estrutura HTML e do CSS.
const translations = {
  pt: {
    skip: 'Pular para o conteúdo', navStory: 'Trajetória', navProjects: 'Projetos', navAbout: 'Sobre', navContact: 'Contato',
    themeTitle: 'Escolha a paleta', themeCopper: 'Cobre', themeCopperNote: 'Grafite, marfim e calor', themeMist: 'Neblina', themeMistNote: 'Papel, azul e terracota', themeIris: 'Íris', themeIrisNote: 'Tinta, violeta e ciano',
    heroEyebrow: 'DESENVOLVIMENTO DE SOFTWARE · BRASIL', heroPosition: 'Desenvolvimento de software.<br>Atenção às pessoas e aos problemas que precisam ser resolvidos.',
    heroDescription: 'Minha trajetória passou por interfaces, atendimento, treinamento e liderança operacional. Essa combinação me ensinou a olhar para as necessidades de quem usa um serviço e para o contexto de quem o oferece. Hoje, levo esse olhar para pensar e desenvolver soluções digitais com clareza e propósito.',
    heroProjects: 'Ver projetos', heroJourney: 'Conheça minha trajetória', heroNote: 'Da ideia às pessoas que vão usá-la.',
    coinHint: 'Passe o mouse, clique, toque ou arraste para girar.', coinPhotoEyebrow: 'OUTRO LADO', coinPhotoTitle: 'Foto em breve', coinPhotoNote: 'ESPAÇO RESERVADO',
    coinRimLabel: 'DESENVOLVIMENTO DE SOFTWARE',
    coinShowPhoto: 'Virar moeda para ver o espaço da foto', coinShowArt: 'Virar moeda para ver a arte', coinStatusArt: 'Frente da moeda: arte do portfólio.', coinStatusPhoto: 'Verso da moeda: espaço reservado para foto.', coinPause: 'Pausar flutuação', coinResume: 'Retomar flutuação',
    perspectiveEyebrow: 'A MINHA BAGAGEM?', perspectiveTitle: 'Quem usa uma interface<br><em>tem um contexto.</em>',
    perspectiveDescription: 'Quando uma informação é difícil de encontrar ou uma tarefa tem etapas confusas, quem usa e quem presta o serviço sentem a diferença. Minha experiência com atendimento e equipes me ajuda a olhar para esses obstáculos e buscar caminhos mais claros.',
    downloadCv: 'Baixar currículo',
    servicesEyebrow: 'COMO POSSO AJUDAR', servicesTitle: 'Da ideia ao encontro<br><em>com as pessoas certas.</em>', servicesIntro: 'Cada negócio tem desafios próprios. Podemos encontrar o caminho que faz sentido para o seu momento, da presença digital ao atendimento.',
    serviceSoftwareTitle: 'Sites e aplicações', serviceSoftwareDescription: 'Experiências digitais para apresentar seu trabalho, facilitar tarefas e aproximar seu negócio das pessoas.',
    serviceSeoTitle: 'SEO e presença nas buscas', serviceSeoDescription: 'Estrutura e conteúdo pensados para ajudar seu negócio a ser encontrado nos mecanismos de busca.',
    serviceAdsTitle: 'Campanhas de tráfego pago', serviceAdsDescription: 'Campanhas para conectar seus serviços a pessoas que possam se interessar pelo que você oferece.',
    serviceChatTitle: 'Automação com chatbots', serviceChatDescription: 'Fluxos de conversa para responder dúvidas frequentes e tornar o primeiro contato mais ágil.', servicesContact: 'Converse sobre seu projeto',
    projectsEyebrow: '01 / PROJETOS', projectsTitle: 'Projetos',
    projectsDescription: 'Ideias que ganharam forma, do primeiro esboço à experiência de quem usa.',
    projectsViewLabel: 'Visualizar projetos', projectsCardsView: 'Visualização em cards', projectsWheelView: 'Visualização em roleta', projectsWheelHint: 'Escolha um projeto na roda',
    projectHow: 'Como foi feito', projectTech: 'Tecnologias',
    pokeType: 'JOGO · PROJETO DE APRENDIZAGEM', pokeDescription: 'Uma máquina de giros e uma Pokédex para completar Kanto. Um projeto sobre regras de jogo, escolhas e progresso de cada jogador.', pokePlay: 'Jogar PokéSlot', pokeCase: 'Ler estudo de caso',
    pokeHow: 'Se a conexão cair depois de um giro, o jogador consegue recuperar a mesma rodada. O resultado fica registrado no PostgreSQL, então a retomada preserva o prêmio e evita cobrar o giro de novo.',
    opticaType: 'SITE INSTITUCIONAL · DEMONSTRAÇÃO', opticaDescription: 'Uma proposta de site para apresentar a história, as lojas e os produtos da Óptica Cidade. Desenvolvida como demonstração.', opticaVisit: 'Ver demonstração',
    opticaHow: 'Reuni as três lojas em uma seção, com fotos das fachadas e as informações de cada unidade. A ideia era facilitar a comparação e ajudar a pessoa a decidir qual loja visitar.',
    portfolioWheelName: 'Portfólio', portfolioType: 'SITE PESSOAL · VOCÊ ESTÁ AQUI', portfolioTitle: 'Meu portfólio', portfolioDescription: 'Um espaço para reunir meus projetos e contar minha trajetória, com versões em português e inglês e diferentes paletas. Idealizado e desenvolvido com apoio de IA.', portfolioVisit: 'Voltar ao início',
    portfolioHow: 'A grade e a roleta usam os mesmos cards. O JavaScript muda quais ficam visíveis, e a grade continua disponível se o script não carregar.',
    journeyEyebrow: '02 / TRAJETÓRIA', journeyTitle: 'O caminho também<br><em>faz parte do trabalho.</em>', journeyIntro: 'Entre o primeiro contato com código, as experiências profissionais e a retomada dos estudos, estes são alguns momentos que marcaram meu caminho.',
    earlyTitle: 'Primeiras descobertas', earlyDescription: 'Comecei a mexer com HTML, CSS e JavaScript por curiosidade, enquanto participava de comunidades no Tumblr e de RPG por texto. Pesquisava tutoriais, inclusive em inglês, e fui criando páginas para blogs, fã-clubes e jogos. Algumas dessas páginas se tornaram meus primeiros trabalhos pagos, para pessoas do Brasil e de fora.',
    educationTitle: 'Formação e fundamentos', educationDescription: 'Depois de aprender muita coisa por curiosidade, busquei entender melhor o que havia por trás das páginas que criava. Na formação de Desenvolvimento Web Full Stack da Trybe, hoje concluída, estudei front-end e back-end, passando por React, Node.js, bancos de dados SQL e NoSQL e testes.',
    developmentTitle: 'Interfaces em prática', developmentDescription: 'Em 2023, desenvolvi interfaces web como voluntário na Wexark e trabalhei como freelancer na Penumbra Digital, com entregas remuneradas. Criei interfaces e landing pages usando HTML, CSS, JavaScript e React, com Git para versionamento. Naquele período, o desenvolvimento acontecia em paralelo ao meu trabalho com atendimento.',
    cxTitle: 'Pessoas e operações', cxDescription: 'Na Concilig, comecei atendendo clientes, depois passei a criar e conduzir treinamentos e cheguei à supervisão de equipes. Entre escutas, feedbacks e acompanhamento de indicadores, aprendi a observar onde as pessoas encontravam dificuldades e a pensar em maneiras de ajudá-las.',
    timelineInstruction: 'Deslize para viajar no tempo ou escolha uma data.', timelineRange: 'Escolher período da trajetória', timelinePeriods: 'Períodos da trajetória', timelinePause: 'Pausar brilho', timelineResume: 'Retomar brilho',
    today: 'HOJE', nowTitle: 'Novos caminhos', nowDescription: 'Decidi fazer do desenvolvimento de software minha carreira e comecei a graduação em Engenharia de Software. Nessa retomada, venho me aprofundando em back-end, bancos de dados SQL e integração de APIs, além de concluir cursos de automação com n8n. Uso IA como apoio para pesquisar, desenvolver e revisar o que construo.',
    aboutEyebrow: '03 / UM POUCO ALÉM', aboutArtCaption: 'FORA DO EDITOR', aboutTitle: 'Histórias, caminhos<br><em>e diferentes repertórios.</em>',
    aboutDescription: 'Gosto de artes e literatura, filosófica e romântica em especial. Ocasionalmente, escrevo histórias, narro ou jogo RPG. Linguagem, harmonia e imaginação estão bastante presentes no meu repertório e influenciam a forma como observo e crio.', aboutDescriptionTwo: 'Meu objetivo é que meu trabalho em desenvolvimento sempre traga consigo essa curiosidade, aliada a uma base técnica pensada com praticidade e cuidado.', languagesNote: 'Português e inglês para conversar e construir.',
    contactEyebrow: '04 / CONTATO', contactTitle: 'Uma boa conversa<br><em>pode ser o começo.</em>', backTop: 'Voltar ao início ↑',
    appearanceLabel: 'Escolher aparência', menuOpen: 'Abrir navegação', menuClose: 'Fechar navegação', copyLabel: 'Copiar endereço de e-mail', emailLabel: 'Enviar e-mail para Caetano', copied: 'E-mail copiado.', copyFallback: 'Copie:', pageTitle: 'Caetano Coimbra — Desenvolvimento de software', description: 'Caetano Coimbra. Desenvolvimento de software, experiência anterior em front-end e uma trajetória em Customer Experience. Um novo portfólio em construção.',
  },
  en: {
    skip: 'Skip to content', navStory: 'Background', navProjects: 'Projects', navAbout: 'About', navContact: 'Contact',
    themeTitle: 'Choose a palette', themeCopper: 'Copper', themeCopperNote: 'Graphite, ivory and warmth', themeMist: 'Mist', themeMistNote: 'Paper, blue and terracotta', themeIris: 'Iris', themeIrisNote: 'Ink, violet and cyan',
    heroEyebrow: 'SOFTWARE DEVELOPMENT · BRAZIL', heroPosition: 'Software development.<br>Attention to people and the problems that need solving.',
    heroDescription: 'My background includes interfaces, customer service, training and operational leadership. Together, these experiences taught me to consider the needs of people using a service and the context of those providing it. Today, I bring that perspective to thinking through and developing digital solutions with clarity and purpose.',
    heroProjects: 'View projects', heroJourney: 'Explore my background', heroNote: 'From an idea to the people who will use it.',
    coinHint: 'Hover, click, tap or drag to turn.', coinPhotoEyebrow: 'OTHER SIDE', coinPhotoTitle: 'Photo coming soon', coinPhotoNote: 'SPACE RESERVED',
    coinRimLabel: 'SOFTWARE DEVELOPMENT',
    coinShowPhoto: 'Turn the coin to see the photo space', coinShowArt: 'Turn the coin to see the artwork', coinStatusArt: 'Front of the coin: portfolio artwork.', coinStatusPhoto: 'Back of the coin: space reserved for a photo.', coinPause: 'Pause floating', coinResume: 'Resume floating',
    perspectiveEyebrow: 'MY BACKGROUND?', perspectiveTitle: 'Every interface user<br><em>has a context.</em>',
    perspectiveDescription: 'When information is hard to find or a task has confusing steps, both the people using a service and those providing it feel the difference. My experience in customer service and with teams helps me look at these obstacles and find clearer paths.',
    downloadCv: 'Download résumé (PT)',
    servicesEyebrow: 'HOW I CAN HELP', servicesTitle: 'From an idea to connecting<br><em>with the right people.</em>', servicesIntro: 'Every business has its own challenges. Together, we can find an approach that fits your needs, from digital presence to customer service.',
    serviceSoftwareTitle: 'Websites and applications', serviceSoftwareDescription: 'Digital experiences that showcase your work, make tasks easier and connect your business with people.',
    serviceSeoTitle: 'SEO and search presence', serviceSeoDescription: 'Structure and content designed to help people find your business through search engines.',
    serviceAdsTitle: 'Paid advertising campaigns', serviceAdsDescription: 'Campaigns that connect your services with people who may be interested in what you offer.',
    serviceChatTitle: 'Chatbot automation', serviceChatDescription: 'Conversation flows that answer common questions and make the first point of contact more efficient.', servicesContact: 'Let’s discuss your project',
    projectsEyebrow: '01 / PROJECTS', projectsTitle: 'Projects',
    projectsDescription: 'Ideas brought to life, from the first sketch to the experience of the people using them.',
    projectsViewLabel: 'View projects', projectsCardsView: 'Card view', projectsWheelView: 'Wheel view', projectsWheelHint: 'Choose a project on the wheel',
    projectHow: 'How it was built', projectTech: 'Technologies',
    pokeType: 'GAME · LEARNING PROJECT', pokeDescription: 'A slot machine and a Pokédex to complete Kanto. A project about game rules, player choices and progress.', pokePlay: 'Play PokéSlot', pokeCase: 'Read the case study',
    pokeHow: 'If the connection drops after a spin, the player can recover the same round. PostgreSQL records the result, so the player keeps the reward without paying for the spin twice.',
    opticaType: 'BUSINESS WEBSITE · DEMO', opticaDescription: 'A proposed website presenting Óptica Cidade’s story, stores and products. Created as a demonstration.', opticaVisit: 'View demo',
    opticaHow: 'I brought all three stores into one section, with a storefront photo and information for each location. The idea was to make it easier to compare them and decide which store to visit.',
    portfolioWheelName: 'Portfolio', portfolioType: 'PERSONAL WEBSITE · YOU ARE HERE', portfolioTitle: 'My portfolio', portfolioDescription: 'A place to share my projects and background, with Portuguese and English versions and different color palettes. Conceived and developed with AI assistance.', portfolioVisit: 'Back to the beginning',
    portfolioHow: 'The grid and the wheel share the same cards. JavaScript controls which ones are visible, and the grid remains available if the script fails to load.',
    journeyEyebrow: '02 / BACKGROUND', journeyTitle: 'The journey is<br><em>part of the work.</em>', journeyIntro: 'From my first encounter with code to my professional experience and return to learning, these are some of the moments that shaped my path so far.',
    earlyTitle: 'Early discoveries', earlyDescription: 'I started exploring HTML, CSS and JavaScript out of curiosity while taking part in Tumblr and text-based RPG communities. I looked up tutorials, including in English, and began making pages for blogs, fan clubs and games. Some became my first paid work, for people in Brazil and abroad.',
    educationTitle: 'Training and foundations', educationDescription: 'After learning so much out of curiosity, I wanted to understand more of what went into the pages I made. In Trybe’s Full Stack Web Development program, which I have since completed, I studied front-end and back-end development, including React, Node.js, SQL and NoSQL databases, and testing.',
    developmentTitle: 'Interfaces in practice', developmentDescription: 'In 2023, I worked on web interfaces as a volunteer at Wexark and took on paid freelance work at Penumbra Digital. I built interfaces and landing pages using HTML, CSS, JavaScript and React, with Git for version control. At the time, I was doing development work alongside my customer service job.',
    cxTitle: 'People and operations', cxDescription: 'At Concilig, I started in customer service, then began creating and delivering training, and later supervised teams. Listening to calls, giving feedback and tracking performance taught me to notice where people were having trouble and think about ways to help.',
    timelineInstruction: 'Slide to travel through time or choose a date.', timelineRange: 'Choose a period of the journey', timelinePeriods: 'Periods of the journey', timelinePause: 'Pause glow', timelineResume: 'Resume glow',
    today: 'TODAY', nowTitle: 'New directions', nowDescription: 'I decided to make software development my career and started a degree in Software Engineering. As I return to development, I am deepening my knowledge of back-end development, SQL databases and API integration. I have also completed courses in automation with n8n. I use AI to support my research, development and review.',
    aboutEyebrow: '03 / BEYOND THE EDITOR', aboutArtCaption: 'OUTSIDE THE EDITOR', aboutTitle: 'Stories, paths<br><em>and different perspectives.</em>',
    aboutDescription: 'I enjoy the arts and literature, especially philosophy and romance. I occasionally write stories, run or play tabletop RPGs. Language, harmony and imagination are central to my interests and influence how I observe and create.', aboutDescriptionTwo: 'I want my development work to carry that curiosity, supported by technical foundations built with practicality and care.', languagesNote: 'Portuguese and English to talk and build.',
    contactEyebrow: '04 / CONTACT', contactTitle: 'A good conversation<br><em>can be the beginning.</em>', backTop: 'Back to top ↑',
    appearanceLabel: 'Choose appearance', menuOpen: 'Open navigation', menuClose: 'Close navigation', copyLabel: 'Copy email address', emailLabel: 'Send Caetano an email', copied: 'Email copied.', copyFallback: 'Copy:', pageTitle: 'Caetano Coimbra — Software development', description: 'Caetano Coimbra. Software development, previous front-end experience, and a background in Customer Experience. A new portfolio in progress.',
  },
};

const root = document.documentElement;
const appearanceButton = document.querySelector('#appearance-toggle');
const appearancePanel = document.querySelector('#appearance-panel');
const menuButton = document.querySelector('#menu-toggle');
const navigation = document.querySelector('#navegacao');
const heroCoin = document.querySelector('#hero-coin');
const coinStatus = document.querySelector('#coin-status');
const coinMotion = document.querySelector('#coin-motion');
const emailAddress = document.querySelector('.contact__email > a').textContent.trim();
const coinTurnDuration = 1600;
heroCoin.style.setProperty('--coin-turn-duration', `${coinTurnDuration}ms`);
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
  root.lang = language === 'pt' ? 'pt-BR' : 'en';
  document.title = copy.pageTitle;
  document.querySelector('meta[name="description"]').content = copy.description;
  appearanceButton.setAttribute('aria-label', copy.appearanceLabel);
  appearanceButton.title = copy.appearanceLabel;
  menuButton.setAttribute('aria-label', navigation.classList.contains('is-open') ? copy.menuClose : copy.menuOpen);
  document.querySelector('#copy-email').setAttribute('aria-label', copy.copyLabel);
  document.querySelector('#copy-email').title = copy.copyLabel;
  document.querySelector('.contact__arrow').setAttribute('aria-label', copy.emailLabel);
  heroCoin.setAttribute('aria-label', heroCoin.dataset.face === 'art' ? copy.coinShowPhoto : copy.coinShowArt);
  updateCoinMotionControl();
  if (coinStatus.textContent) coinStatus.textContent = heroCoin.dataset.face === 'art' ? copy.coinStatusArt : copy.coinStatusPhoto;
  document.querySelector('#copy-feedback').textContent = '';
  savePreference('cc-language', language);
  document.dispatchEvent(new Event('portfolio:languagechange'));
}

function setTheme(theme) {
  if (!['cobre', 'neblina', 'iris'].includes(theme)) return;
  root.dataset.theme = theme;
  document.querySelector(`input[name="theme"][value="${theme}"]`).checked = true;
  document.querySelector('meta[name="theme-color"]').content = { cobre: '#171b1b', neblina: '#f5f2e9', iris: '#141725' }[theme];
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

let coinVisited = false;
let coinPointer = null;
let suppressCoinClick = false;
let coinRotation = 0;
let coinSpinning = false;
let coinScrollReady = false;
let coinWheelBlocked = false;
let coinWheelTimer;
let coinTouchStart = null;
let coinTouchBlocked = false;
let coinScrollKey = null;
let coinKeyTimer;

function coinIsVisible() {
  const rect = heroCoin.getBoundingClientRect();
  return rect.bottom > 0 && rect.top < window.innerHeight && rect.right > 0 && rect.left < window.innerWidth;
}

function turnCoin() {
  if (coinSpinning) return;
  coinVisited = true;
  releaseCoinScrollListeners();
  const showingPhoto = heroCoin.dataset.face === 'art';
  heroCoin.dataset.face = showingPhoto ? 'photo' : 'art';
  coinRotation += 900;
  heroCoin.style.setProperty('--coin-rotation', `${coinRotation}deg`);
  const copy = translations[language];
  heroCoin.setAttribute('aria-label', showingPhoto ? copy.coinShowArt : copy.coinShowPhoto);
  coinStatus.textContent = showingPhoto ? copy.coinStatusPhoto : copy.coinStatusArt;
  if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    coinSpinning = true;
    setTimeout(() => { coinSpinning = false; }, coinTurnDuration);
  }
}

function canTriggerCoinFromScroll(event) {
  if (coinVisited || event.defaultPrevented || !event.cancelable || !coinIsVisible()) return false;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
  return !event.target.closest?.('input, select, textarea, [contenteditable="true"]');
}

function releaseCoinScrollListeners() {
  if (!coinVisited || coinWheelBlocked || coinTouchBlocked || coinScrollKey) return;
  window.removeEventListener('wheel', handleCoinWheel);
  window.removeEventListener('touchstart', handleCoinTouchStart);
  window.removeEventListener('touchmove', handleCoinTouchMove);
  window.removeEventListener('touchend', handleCoinTouchEnd);
  window.removeEventListener('touchcancel', handleCoinTouchEnd);
  window.removeEventListener('keydown', handleCoinScrollKeyDown);
  window.removeEventListener('keyup', handleCoinScrollKeyUp);
}

function finishCoinWheelGesture() {
  coinWheelBlocked = false;
  releaseCoinScrollListeners();
}

function handleCoinWheel(event) {
  if (event.ctrlKey || event.deltaY <= 0 || Math.abs(event.deltaY) < Math.abs(event.deltaX)) return;
  if (!coinWheelBlocked) {
    if (!canTriggerCoinFromScroll(event)) return;
    coinWheelBlocked = true;
    event.preventDefault();
    turnCoin();
  } else if (event.cancelable) {
    event.preventDefault();
  }
  clearTimeout(coinWheelTimer);
  coinWheelTimer = setTimeout(finishCoinWheelGesture, 180);
}

function handleCoinTouchStart(event) {
  coinTouchStart = event.touches.length === 1 ? { x: event.touches[0].clientX, y: event.touches[0].clientY } : null;
}

function handleCoinTouchMove(event) {
  if (event.touches.length !== 1) {
    coinTouchStart = null;
    coinTouchBlocked = false;
    releaseCoinScrollListeners();
    return;
  }
  if (coinTouchBlocked) {
    if (event.cancelable) event.preventDefault();
    return;
  }
  if (!coinTouchStart) return;
  const dx = event.touches[0].clientX - coinTouchStart.x;
  const dy = coinTouchStart.y - event.touches[0].clientY;
  if (dy <= 0 || dy <= Math.abs(dx) || !canTriggerCoinFromScroll(event)) return;
  coinTouchBlocked = true;
  event.preventDefault();
  turnCoin();
}

function handleCoinTouchEnd(event) {
  if (event.touches.length) return;
  coinTouchStart = null;
  coinTouchBlocked = false;
  releaseCoinScrollListeners();
}

function handleCoinScrollKeyDown(event) {
  if (coinScrollKey === event.key) {
    if (event.cancelable) event.preventDefault();
    return;
  }
  const isScrollKey = ['ArrowDown', 'PageDown', 'End', ' '].includes(event.key);
  if (!isScrollKey || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
  if (event.target !== document.body && event.target !== document.documentElement) return;
  if (!canTriggerCoinFromScroll(event)) return;
  coinScrollKey = event.key;
  event.preventDefault();
  turnCoin();
  coinKeyTimer = setTimeout(() => {
    coinScrollKey = null;
    releaseCoinScrollListeners();
  }, coinTurnDuration);
}

function handleCoinScrollKeyUp(event) {
  if (event.key !== coinScrollKey) return;
  clearTimeout(coinKeyTimer);
  coinScrollKey = null;
  releaseCoinScrollListeners();
}

window.addEventListener('wheel', handleCoinWheel, { passive: false });
window.addEventListener('touchstart', handleCoinTouchStart, { passive: true });
window.addEventListener('touchmove', handleCoinTouchMove, { passive: false });
window.addEventListener('touchend', handleCoinTouchEnd);
window.addEventListener('touchcancel', handleCoinTouchEnd);
window.addEventListener('keydown', handleCoinScrollKeyDown);
window.addEventListener('keyup', handleCoinScrollKeyUp);

heroCoin.addEventListener('pointerenter', event => {
  if (event.pointerType !== 'mouse' || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  turnCoin();
});

heroCoin.addEventListener('click', event => {
  if (suppressCoinClick) { event.preventDefault(); return; }
  turnCoin();
});

heroCoin.addEventListener('pointerdown', event => {
  if (!event.isPrimary || event.button !== 0) return;
  coinPointer = { id: event.pointerId, x: event.clientX, y: event.clientY };
  heroCoin.setPointerCapture(event.pointerId);
});

heroCoin.addEventListener('pointerup', event => {
  if (!coinPointer || coinPointer.id !== event.pointerId) return;
  const dx = event.clientX - coinPointer.x;
  const dy = event.clientY - coinPointer.y;
  coinPointer = null;
  if (Math.abs(dx) < 35 || Math.abs(dx) <= Math.abs(dy)) return;
  turnCoin();
  suppressCoinClick = true;
  setTimeout(() => { suppressCoinClick = false; }, 0);
});
heroCoin.addEventListener('pointercancel', () => { coinPointer = null; });

function updateCoinMotionControl() {
  const paused = heroCoin.dataset.motion === 'paused';
  const label = paused ? translations[language].coinResume : translations[language].coinPause;
  coinMotion.textContent = paused ? '▶' : 'Ⅱ';
  coinMotion.setAttribute('aria-label', label);
  coinMotion.title = label;
}

coinMotion.addEventListener('click', () => {
  coinVisited = true;
  releaseCoinScrollListeners();
  const paused = heroCoin.dataset.motion !== 'paused';
  heroCoin.dataset.motion = paused ? 'paused' : 'running';
  updateCoinMotionControl();
});

if (document.readyState === 'complete') coinScrollReady = true;
else window.addEventListener('load', () => { coinScrollReady = true; }, { once: true });
window.addEventListener('scroll', () => {
  if (!coinScrollReady || coinVisited || !coinIsVisible()) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  turnCoin();
}, { passive: true });

document.querySelectorAll('[data-language]').forEach(button => {
  button.addEventListener('click', () => setLanguage(button.dataset.language));
});

const languageSwitch = document.querySelector('.language-switch');
let dragStart = null;
let suppressLanguageClick = false;
languageSwitch.addEventListener('pointerdown', event => { dragStart = event.clientX; });
document.addEventListener('pointerup', event => {
  if (dragStart === null) return;
  const distance = event.clientX - dragStart;
  dragStart = null;
  if (Math.abs(distance) < 15) return;
  setLanguage(distance > 0 ? 'en' : 'pt');
  suppressLanguageClick = true;
  setTimeout(() => { suppressLanguageClick = false; }, 0);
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
});

navigation.querySelectorAll('a').forEach(link => link.addEventListener('click', closeNavigation));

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
  const sectionObserver = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      navigation.querySelectorAll('a').forEach(link => {
        if (link.getAttribute('href') === `#${entry.target.id}`) link.setAttribute('aria-current', 'location');
        else link.removeAttribute('aria-current');
      });
    }
  }, { rootMargin: '-15% 0px -65% 0px' });
  document.querySelectorAll('main section[id]').forEach(section => sectionObserver.observe(section));
}

if ('IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const textObserver = new IntersectionObserver((entries, observer) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add('text-reveal');
      observer.unobserve(entry.target);
    }
  }, { threshold: 0.1 });
  document.querySelectorAll('.perspective__grid h2, .perspective__copy > p, .journey__intro h2, .journey__intro > p:not(.eyebrow), .about__copy h2, .about__copy > p:not(.eyebrow), .contact h2').forEach(element => textObserver.observe(element));
}

document.querySelector('#year').textContent = String(new Date().getFullYear());
setTheme(readPreference('cc-theme', root.dataset.theme));
setLanguage(language);
