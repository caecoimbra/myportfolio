// Os textos e o estado de apresentação ficam separados da estrutura HTML e do CSS.
const translations = {
  pt: {
    skip: 'Pular para o conteúdo', navStory: 'Trajetória', navProjects: 'Projetos', navAbout: 'Sobre', navContact: 'Contato',
    themeTitle: 'Escolha a paleta', themeCopper: 'Cobre', themeCopperNote: 'Grafite, marfim e calor', themeMist: 'Neblina', themeMistNote: 'Papel, azul e terracota', themeIris: 'Íris', themeIrisNote: 'Tinta, violeta e ciano',
    heroEyebrow: 'DESENVOLVIMENTO WEB · BRASIL', heroPosition: 'Experiência em front-end.<br>Uma trajetória com pessoas.',
    heroDescription: 'Estou construindo minha carreira em desenvolvimento web, conectando minha experiência anterior com interfaces ao que aprendi trabalhando com clientes e equipes.',
    heroCta: 'Conheça minha trajetória', heroContact: 'Vamos conversar', heroNote: 'Uma nova fase. Um projeto de cada vez.', folioCaption: 'Espaço para criar.',
    perspectiveEyebrow: 'O QUE TRAGO COMIGO', perspectiveTitle: 'Quem usa uma interface<br><em>tem um contexto.</em>',
    perspectiveDescription: 'Minha trajetória reúne desenvolvimento de interfaces, atendimento, treinamento e liderança de equipes. É desse encontro que parte meu interesse em criar experiências digitais claras e úteis.', downloadCv: 'Baixar currículo',
    projectsEyebrow: '01 / NOVA COLEÇÃO', projectsTitle: 'Projetos novos.<br><em>Feitos do zero.</em>',
    projectsDescription: 'Estou começando uma nova coleção de projetos autorais. Cada entrega terá demonstração, código e uma explicação das decisões que a fizeram funcionar.',
    projectStatus: 'Em planejamento', projectTitle: 'A próxima entrega<br>começa por um problema.', projectDescription: 'Este espaço vai receber o primeiro projeto desta etapa quando ele estiver pronto para ser demonstrado e explicado.', projectCta: 'O que vai acompanhar cada projeto',
    journeyEyebrow: '02 / TRAJETÓRIA', journeyTitle: 'O caminho também<br><em>faz parte do trabalho.</em>', journeyIntro: 'Experiências diferentes me trouxeram até aqui. Hoje, desenvolvimento web é a carreira que estou construindo.', journeyCta: 'Entre em contato',
    educationTitle: 'Formação em desenvolvimento', educationDescription: 'Desenvolvimento Web Full Stack na Trybe, concluído em agosto de 2022.',
    developmentTitle: 'Interfaces e entregas', developmentDescription: 'Atuação anterior em desenvolvimento front-end, com interfaces web e landing pages.', developmentDetails: 'Ver experiências',
    wexark: '<strong>Wexark · jan–abr 2023</strong><br>Desenvolvedor front-end em atuação voluntária.', penumbra: '<strong>Penumbra Digital · abr–ago 2023</strong><br>Desenvolvedor front-end freelancer, remunerado por entrega.', pastStack: 'HTML, CSS, JavaScript e React utilizados em trabalhos anteriores.',
    cxTitle: 'Pessoas e operações', cxDescription: 'Na Concilig, passei de operador a multiplicador de treinamento e supervisor de Customer Experience.', cxDetails: 'O que essa experiência envolveu', cxDetailsDescription: 'Capacitação de equipes, análise de indicadores, feedbacks, monitoria de qualidade e construção de planos de ação.',
    today: 'HOJE', nowTitle: 'Desenvolvimento como carreira', nowDescription: 'Consolidação dos fundamentos e construção de novos projetos profissionais, com atenção à clareza e à qualidade de cada entrega.',
    aboutEyebrow: '03 / UM POUCO ALÉM', aboutTitle: 'Histórias, escolhas<br><em>e outros repertórios.</em>',
    aboutDescription: 'Gosto de artes, de criar histórias e de narrar RPG. Linguagem e imaginação fazem parte do meu repertório, assim como o interesse em entender pessoas e diferentes contextos.', aboutDescriptionTwo: 'Quero que meu trabalho em desenvolvimento tenha essa curiosidade, junto de uma base técnica construída com prática e cuidado.', languagesNote: 'Português e inglês para conversar e construir.',
    contactEyebrow: '04 / CONTATO', contactTitle: 'Uma boa conversa<br><em>pode ser o começo.</em>', backTop: 'Voltar ao início ↑',
    notesEyebrow: 'PROJETOS / CONTEXTO E EVIDÊNCIAS', notesTitle: 'Mais do que uma<br><em>tela bonita.</em>', notesIntro: 'Esta é a estrutura que vai acompanhar os novos projetos quando forem publicados.',
    noteOneTitle: 'O problema e a pessoa', noteOne: 'Para quem o projeto existe, qual necessidade atende e o que entra no escopo.', noteTwoTitle: 'Minha contribuição', noteTwo: 'O que desenvolvi, como usei apoio de IA e o que consigo explicar e modificar.', noteThreeTitle: 'Decisões e limites', noteThree: 'As escolhas técnicas, os testes e o que ainda precisa melhorar.', noteFourTitle: 'Demonstração e código', noteFour: 'Uma versão para experimentar e um repositório organizado, com instruções de execução.',
    appearanceLabel: 'Escolher aparência', menuOpen: 'Abrir navegação', menuClose: 'Fechar navegação', closeNotes: 'Fechar detalhes', copyLabel: 'Copiar endereço de e-mail', emailLabel: 'Enviar e-mail para Caetano', copied: 'E-mail copiado.', copyFallback: 'Copie: caetanocoimbra@gmail.com', pageTitle: 'Caetano Coimbra — Desenvolvimento web', description: 'Caetano Coimbra. Desenvolvimento web, experiência anterior em front-end e uma trajetória em Customer Experience. Um novo portfólio em construção.',
  },
  en: {
    skip: 'Skip to content', navStory: 'Background', navProjects: 'Projects', navAbout: 'About', navContact: 'Contact',
    themeTitle: 'Choose a palette', themeCopper: 'Copper', themeCopperNote: 'Graphite, ivory and warmth', themeMist: 'Mist', themeMistNote: 'Paper, blue and terracotta', themeIris: 'Iris', themeIrisNote: 'Ink, violet and cyan',
    heroEyebrow: 'WEB DEVELOPMENT · BRAZIL', heroPosition: 'Front-end experience.<br>A background working with people.',
    heroDescription: 'I’m building my career in web development, connecting my previous interface work with what I learned working with customers and teams.',
    heroCta: 'Explore my background', heroContact: 'Let’s talk', heroNote: 'A new chapter. One project at a time.', folioCaption: 'Room to create.',
    perspectiveEyebrow: 'WHAT I BRING WITH ME', perspectiveTitle: 'Every interface user<br><em>has a context.</em>',
    perspectiveDescription: 'My background combines interface development, customer service, training, and team leadership. That combination shapes my interest in creating clear, useful digital experiences.', downloadCv: 'Download résumé (PT)',
    projectsEyebrow: '01 / A NEW COLLECTION', projectsTitle: 'New projects.<br><em>Built from scratch.</em>',
    projectsDescription: 'I’m starting a new collection of original projects. Each release will include a demo, source code, and an explanation of the decisions behind it.',
    projectStatus: 'Planning', projectTitle: 'The next release<br>starts with a problem.', projectDescription: 'This space will feature the first project of this chapter when it is ready to be demonstrated and explained.', projectCta: 'What each project will include',
    journeyEyebrow: '02 / BACKGROUND', journeyTitle: 'The journey is<br><em>part of the work.</em>', journeyIntro: 'Different experiences brought me here. Today, web development is the career I’m building.', journeyCta: 'Get in touch',
    educationTitle: 'Web development training', educationDescription: 'Full-stack web development at Trybe, completed in August 2022.',
    developmentTitle: 'Interfaces and deliveries', developmentDescription: 'Previous front-end development experience with web interfaces and landing pages.', developmentDetails: 'Explore the experience',
    wexark: '<strong>Wexark · Jan–Apr 2023</strong><br>Volunteer front-end developer.', penumbra: '<strong>Penumbra Digital · Apr–Aug 2023</strong><br>Freelance front-end developer, paid per assignment.', pastStack: 'HTML, CSS, JavaScript, and React used in previous work.',
    cxTitle: 'People and operations', cxDescription: 'At Concilig, I progressed from customer service representative to trainer and Customer Experience supervisor.', cxDetails: 'What the work involved', cxDetailsDescription: 'Team training, operational indicators, feedback, quality monitoring, and action plans.',
    today: 'TODAY', nowTitle: 'Development as a career', nowDescription: 'Strengthening my foundations and building new professional projects, with attention to clarity and the quality of each delivery.',
    aboutEyebrow: '03 / BEYOND THE EDITOR', aboutTitle: 'Stories, choices<br><em>and other perspectives.</em>',
    aboutDescription: 'I enjoy arts, creating stories, and running tabletop RPG. Language and imagination are part of my interests, along with understanding people and different contexts.', aboutDescriptionTwo: 'I want to bring that curiosity to development, alongside technical foundations built through practice and care.', languagesNote: 'Portuguese and English to talk and build.',
    contactEyebrow: '04 / CONTACT', contactTitle: 'A good conversation<br><em>can be the beginning.</em>', backTop: 'Back to top ↑',
    notesEyebrow: 'PROJECTS / CONTEXT AND EVIDENCE', notesTitle: 'More than a<br><em>good-looking screen.</em>', notesIntro: 'This is the structure that will accompany new projects when they are published.',
    noteOneTitle: 'The problem and the person', noteOne: 'Who the project is for, what need it addresses, and what falls within its scope.', noteTwoTitle: 'My contribution', noteTwo: 'What I built, how I used AI assistance, and what I can explain and modify.', noteThreeTitle: 'Decisions and limitations', noteThree: 'The technical choices, tests, and what still needs improvement.', noteFourTitle: 'Demo and source code', noteFour: 'A version to try and an organized repository with setup instructions.',
    appearanceLabel: 'Choose appearance', menuOpen: 'Open navigation', menuClose: 'Close navigation', closeNotes: 'Close details', copyLabel: 'Copy email address', emailLabel: 'Send Caetano an email', copied: 'Email copied.', copyFallback: 'Copy: caetanocoimbra@gmail.com', pageTitle: 'Caetano Coimbra — Web development', description: 'Caetano Coimbra. Web development, previous front-end experience, and a background in Customer Experience. A new portfolio in progress.',
  },
};

const root = document.documentElement;
const appearanceButton = document.querySelector('#appearance-toggle');
const appearancePanel = document.querySelector('#appearance-panel');
const menuButton = document.querySelector('#menu-toggle');
const navigation = document.querySelector('#navegacao');
const notesDialog = document.querySelector('#project-notes');
let language = readPreference('cc-language', 'pt');
if (!translations[language]) language = 'pt';

function readPreference(key, fallback) {
  try { return localStorage.getItem(key) || fallback; }
  catch { return fallback; }
}

function savePreference(key, value) {
  try { localStorage.setItem(key, value); }
  catch { /* A apresentação continua funcionando sem armazenamento local. */ }
}

function setLanguage(nextLanguage) {
  if (!translations[nextLanguage]) return;
  language = nextLanguage;
  const copy = translations[language];
  document.querySelector('.brand').setAttribute('aria-label', language === 'en' ? 'Caetano Coimbra, home' : 'Caetano Coimbra, início');
  navigation.setAttribute('aria-label', language === 'en' ? 'Main navigation' : 'Navegação principal');
  for (const element of document.querySelectorAll('[data-i18n]')) {
    const key = element.dataset.i18n;
    if (copy[key]) element.innerHTML = copy[key];
  }
  for (const button of document.querySelectorAll('[data-language]')) {
    button.setAttribute('aria-pressed', String(button.dataset.language === language));
  }
  root.lang = language === 'pt' ? 'pt-BR' : 'en';
  document.title = copy.pageTitle;
  document.querySelector('meta[name="description"]').content = copy.description;
  appearanceButton.setAttribute('aria-label', copy.appearanceLabel);
  appearanceButton.title = copy.appearanceLabel;
  menuButton.setAttribute('aria-label', navigation.classList.contains('is-open') ? copy.menuClose : copy.menuOpen);
  document.querySelector('#close-notes').setAttribute('aria-label', copy.closeNotes);
  document.querySelector('#copy-email').setAttribute('aria-label', copy.copyLabel);
  document.querySelector('#copy-email').title = copy.copyLabel;
  document.querySelector('.contact__arrow').setAttribute('aria-label', copy.emailLabel);
  document.querySelector('#copy-feedback').textContent = '';
  savePreference('cc-language', language);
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

document.querySelectorAll('[data-language]').forEach(button => {
  button.addEventListener('click', () => setLanguage(button.dataset.language));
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

document.querySelector('#project-notes-button').addEventListener('click', () => notesDialog.showModal());
document.querySelector('#close-notes').addEventListener('click', () => notesDialog.close());
notesDialog.addEventListener('click', event => { if (event.target === notesDialog) notesDialog.close(); });

document.querySelector('#copy-email').addEventListener('click', async () => {
  const feedback = document.querySelector('#copy-feedback');
  try {
    if (!navigator.clipboard) throw new Error('Clipboard unavailable');
    await navigator.clipboard.writeText('caetanocoimbra@gmail.com');
    feedback.textContent = translations[language].copied;
  } catch { feedback.textContent = translations[language].copyFallback; }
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

document.querySelector('#year').textContent = String(new Date().getFullYear());
setTheme(readPreference('cc-theme', root.dataset.theme));
setLanguage(language);
