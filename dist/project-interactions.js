const hoverAvailable = matchMedia('(any-hover: hover)');

// Each card keeps its native disclosure for touch, keyboard activation and the no-script page.
function enhanceProjectCard(card) {
  const details = card.querySelector('.project-card__details');
  const summary = details.querySelector('summary');
  const reveal = document.createElement('div');
  reveal.className = 'project-card__reveal';
  const notes = document.createElement('div');
  notes.className = 'project-card__notes';
  notes.append(...Array.from(details.children).filter(child => child !== summary));
  reveal.append(notes);
  details.append(reveal);

  let hovered = false;
  let keyboardFocus = false;
  let pinned = details.open;
  let dismissed = false;

  function update() {
    const open = pinned || (!dismissed && (hovered || keyboardFocus));
    if (!open && reveal.contains(document.activeElement)) summary.focus({ preventScroll: true });
    reveal.inert = !open;
    details.open = open;
  }

  function dismiss() {
    if (!details.open || card.hidden) return;
    pinned = false;
    dismissed = true;
    update();
  }

  card.addEventListener('pointerenter', event => {
    if (event.pointerType !== 'mouse' || !hoverAvailable.matches) return;
    hovered = true;
    dismissed = false;
    update();
  });
  card.addEventListener('pointerleave', event => {
    if (event.pointerType !== 'mouse') return;
    hovered = false;
    update();
  });
  card.addEventListener('focusin', event => {
    if (card.contains(event.relatedTarget) || !event.target.matches(':focus-visible')) return;
    keyboardFocus = true;
    dismissed = false;
    update();
  });
  card.addEventListener('focusout', event => {
    if (card.contains(event.relatedTarget)) return;
    keyboardFocus = false;
    update();
  });
  summary.addEventListener('click', event => {
    event.preventDefault();
    pinned = !details.open;
    dismissed = !pinned;
    update();
  });
  card.classList.add('project-card--interactive');
  update();
  return dismiss;
}

const dismissCards = Array.from(document.querySelectorAll('.project-card'), enhanceProjectCard);
document.addEventListener('keydown', event => {
  if (event.key === 'Escape') dismissCards.forEach(dismiss => dismiss());
});
