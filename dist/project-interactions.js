// Each card keeps its native disclosure for touch, keyboard activation and the no-script page.
function enhanceProjectCard(card) {
  const details = card.querySelector('.project-card__details');
  const summary = details.querySelector('summary');
  let hovered = false;
  let keyboardFocus = false;
  let pinned = details.open;
  let dismissed = false;

  function update() {
    details.open = pinned || (!dismissed && (hovered || keyboardFocus));
  }

  function dismiss() {
    if (!details.open || card.hidden) return;
    pinned = false;
    dismissed = true;
    if (details.contains(document.activeElement) && document.activeElement !== summary) {
      summary.focus({ preventScroll: true });
    }
    update();
  }

  card.addEventListener('pointerenter', event => {
    if (event.pointerType !== 'mouse') return;
    hovered = true;
    dismissed = false;
    update();
  });
  card.addEventListener('pointerleave', () => {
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
  return dismiss;
}

const dismissCards = Array.from(document.querySelectorAll('.project-card'), enhanceProjectCard);
document.addEventListener('keydown', event => {
  if (event.key === 'Escape') dismissCards.forEach(dismiss => dismiss());
});
