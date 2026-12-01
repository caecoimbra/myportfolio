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
let requestedView = 'cards';
let coverTransition;
let wheelTurn;
let cardEntrance;

function clearProjectAnimations() {
  wheelTurn?.cancel();
  cardEntrance?.cancel();
  projectsSection.classList.remove('projects--presenting');
}

function updateProjectsView(view) {
  const wheelActive = view === 'wheel';
  projectsSection.dataset.view = view;
  projectWheel.hidden = !wheelActive;
  for (const button of viewButtons) button.setAttribute('aria-pressed', String(button.dataset.projectView === view));
  for (const card of projectCards) {
    const selected = card.dataset.project === selectedProject;
    card.dataset.selected = String(selected);
    card.hidden = wheelActive && !selected;
  }
}

function switchProjectsView(view) {
  if (view === requestedView) return;
  projectsSection.classList.remove('projects--presenting');
  requestedView = view;
  coverTransition?.skipTransition();
  if (!document.startViewTransition || reducedMotion?.matches || projectsSection.dataset.view === view) {
    updateProjectsView(view);
    return;
  }

  document.documentElement.classList.add('project-cover-transition');
  // A skipped transition still runs its update callback. Always use the latest choice.
  const transition = document.startViewTransition(() => updateProjectsView(requestedView));
  coverTransition = transition;
  transition.finished.finally(() => {
    if (coverTransition !== transition) return;
    coverTransition = undefined;
    document.documentElement.classList.remove('project-cover-transition');
  });
}

function selectProject(project) {
  if (project === selectedProject) return;
  coverTransition?.skipTransition();
  selectedProject = project;
  for (const button of projectButtons) {
    const selected = button.dataset.projectChoice === project;
    button.setAttribute('aria-pressed', String(selected));
    if (selected) projectSelectionStatus.textContent = button.textContent.trim();
  }
  clearProjectAnimations();
  updateProjectsView(requestedView);
}

for (const button of viewButtons) {
  button.addEventListener('click', () => switchProjectsView(button.dataset.projectView));
}
for (const card of projectCards) {
  const chooseCard = () => selectProject(card.dataset.project);
  card.addEventListener('click', chooseCard);
  card.addEventListener('input', chooseCard);
  card.addEventListener('focusin', event => {
    if (event.target.matches(':focus-visible')) chooseCard();
  });
}
for (const button of projectButtons) {
  button.addEventListener('click', () => {
    if (selectedProject === button.dataset.projectChoice) return;
    requestedView = 'wheel';
    selectProject(button.dataset.projectChoice);
    globalThis.playPortfolioCue?.('wheel');
    if (!reducedMotion?.matches) {
      const activeCard = projectCards.find(card => card.dataset.project === selectedProject);
      wheelTurn = wheelFace.animate?.([{ transform: 'rotate(0deg)' }, { transform: 'rotate(360deg)' }], {
        duration: 650, easing: 'ease-in-out',
      });
      cardEntrance = activeCard.animate?.([
        { opacity: 0, transform: 'translateY(12px)' },
        { opacity: 1, transform: 'translateY(0)' },
      ], { duration: 400, easing: 'ease-out' });
    }
  });
}
reducedMotion?.addEventListener('change', () => {
  clearProjectAnimations();
  if (reducedMotion.matches) coverTransition?.skipTransition();
});
updateProjectsView(requestedView);
viewSwitch.hidden = false;

globalThis.observeSectionArrival?.(projectsSection, () => {
  if (reducedMotion?.matches) return;
  projectsSection.classList.add('projects--presenting');
  globalThis.playPortfolioCue?.('gallery', {maxDelay: 160, queueWhileBlocked: false});
}, () => projectsSection.classList.remove('projects--presenting'));
