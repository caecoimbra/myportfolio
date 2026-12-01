const sections = [
  ['inicio', 'Início', 'Home'],
  ['servicos', 'Estúdio', 'Studio'],
  ['projetos', 'Projetos', 'Projects'],
  ['simulador', 'Simulador de escopo', 'Project scope planner'],
  ['trajetoria', 'Trajetória', 'Journey'],
  ['contato', 'Contato', 'Contact'],
];
const themes = [
  ['cobre', 'Cobre', 'Copper'],
  ['neblina', 'Neblina', 'Mist'],
  ['iris', 'Íris', 'Iris'],
];

function normalize(text) {
  return text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
}

export function mountCommands(dialog, {setTheme, setLanguage, copyContactEmail, openXray}) {
  const input = dialog.querySelector('#command-search');
  const list = dialog.querySelector('#command-results');
  const status = dialog.querySelector('#command-status');
  let matches = [], selected = 0, revision = 0;
  const english = () => document.documentElement.lang === 'en';

  function navigate(id) {
    dialog.close();
    const section = document.getElementById(id);
    section.tabIndex = -1;
    if (location.hash !== '#' + id) location.hash = id;
    else section.scrollIntoView();
    section.focus({preventScroll:true});
  }

  function downloadResume() {
    const link = document.querySelector('a[download]').cloneNode(false);
    dialog.append(link);
    link.click();
    link.remove();
    dialog.close();
  }

  function apply(action) {
    dialog.close();
    action();
  }

  async function copyEmail() {
    const current = revision;
    const message = await copyContactEmail();
    if (dialog.open && current === revision) status.textContent = message;
  }

  const commands = [];
  function add(group, pt, en, keywords, run) {
    commands.push({group, pt, en, search:normalize([pt, en, keywords, ...group].join(' ')), run});
  }
  for (const [id, pt, en] of sections) {
    add(['Navegar', 'Navigate'], pt, en, 'ir seção go section ' + id, () => navigate(id));
  }
  for (const [id, pt, en] of themes) {
    add(['Tema', 'Theme'], pt, en, 'paleta palette aparência appearance cor color', () => apply(() => setTheme(id)));
  }
  add(['Idioma','Language'], 'Português', 'Português', 'portuguese pt brasil', () => apply(() => setLanguage('pt')));
  add(['Idioma','Language'], 'Inglês', 'English', 'en inglês english', () => apply(() => setLanguage('en')));
  add(['Contato','Contact'], 'Copiar e-mail', 'Copy email', 'email mail clipboard endereço', copyEmail);
  add(['Arquivo','File'], 'Baixar currículo', 'Download résumé', 'cv resume pdf download currículo', downloadResume);
  add(['Estúdio','Studio'], 'Modo Raio-X', 'X-ray mode', 'raio x xray fps webgl shader inspecionar inspect', () => apply(openXray));

  function select(index, scroll) {
    list.children[selected]?.setAttribute('aria-selected', 'false');
    selected = index;
    const row = list.children[index];
    if (!row) { input.removeAttribute('aria-activedescendant'); return; }
    row.setAttribute('aria-selected', 'true');
    input.setAttribute('aria-activedescendant', row.id);
    if (scroll) row.scrollIntoView({block:'nearest'});
  }

  function refresh() {
    revision++;
    const words = normalize(input.value.trim()).split(/\s+/);
    matches = commands.filter(command => words.every(word => command.search.includes(word)));
    const en = english();
    list.replaceChildren(...matches.map((command, i) => {
      const row = document.createElement('li');
      row.id = 'command-option-' + i;
      row.setAttribute('role', 'option');
      row.setAttribute('aria-selected', 'false');
      const category = document.createElement('small');
      category.textContent = command.group[Number(en)];
      row.append(en ? command.en : command.pt, category);
      return row;
    }));
    status.textContent = matches.length ? '' : en ? 'No commands found.' : 'Nenhum comando encontrado.';
    list.scrollTop = 0;
    select(0, false);
  }

  input.addEventListener('input', refresh);
  input.addEventListener('keydown', event => {
    if (event.isComposing || !matches.length) return;
    if (event.key === 'Enter') {
      event.preventDefault();
      if (!event.repeat) matches[selected].run();
    }
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      const step = event.key === 'ArrowDown' ? 1 : -1;
      select((selected + step + matches.length) % matches.length, true);
    }
  });
  list.addEventListener('click', event => {
    const row = event.target.closest('[role=option]');
    if (row) matches[Array.prototype.indexOf.call(list.children, row)].run();
  });
  return {refresh, runSelected: () => matches[selected]?.run()};
}
