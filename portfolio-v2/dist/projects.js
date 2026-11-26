const projectsSection = document.querySelector('#projetos');
const viewSwitch = document.querySelector('#projects-view-switch');
const projectWheel = document.querySelector('#project-wheel');
const projectSelectionStatus = document.querySelector('#project-selection-status');
const wheelFace = projectWheel.querySelector('.project-wheel__face');
const viewButtons = [...viewSwitch.querySelectorAll('[data-project-view]')];
const projectButtons = [...projectWheel.querySelectorAll('[data-project-choice]')];
const projectCards = [...projectsSection.querySelectorAll('[data-project]')];
const reducedMotion = globalThis.matchMedia?.('(prefers-reduced-motion: reduce)');
let selectedProject = projectButtons[0].dataset.projectChoice;

function clearProjectAnimations() {
  wheelFace.classList.remove('is-turning');
  for (const card of projectCards) card.classList.remove('is-entering');
}

function updateProjectsView(view) {
  const wheelActive = view === 'wheel';
  projectsSection.dataset.view = view;
  projectWheel.hidden = !wheelActive;
  for (const button of viewButtons) button.setAttribute('aria-pressed', String(button.dataset.projectView === view));
  for (const card of projectCards) card.hidden = wheelActive && card.dataset.project !== selectedProject;
}

for (const button of viewButtons) {
  button.addEventListener('click', () => updateProjectsView(button.dataset.projectView));
}
for (const button of projectButtons) {
  button.addEventListener('click', () => {
    if (selectedProject === button.dataset.projectChoice) return;
    selectedProject = button.dataset.projectChoice;
    for (const choice of projectButtons) choice.setAttribute('aria-pressed', String(choice === button));
    projectSelectionStatus.textContent = button.textContent.trim();
    clearProjectAnimations();
    updateProjectsView('wheel');
    if (!reducedMotion?.matches) {
      const activeCard = projectCards.find(card => card.dataset.project === selectedProject);
      void wheelFace.offsetWidth;
      void activeCard.offsetWidth;
      wheelFace.classList.add('is-turning');
      activeCard.classList.add('is-entering');
    }
  });
}
wheelFace.addEventListener('animationend', () => wheelFace.classList.remove('is-turning'));
wheelFace.addEventListener('animationcancel', () => wheelFace.classList.remove('is-turning'));
for (const card of projectCards) card.addEventListener('animationend', () => card.classList.remove('is-entering'));
reducedMotion?.addEventListener('change', clearProjectAnimations);
viewSwitch.hidden = false;
