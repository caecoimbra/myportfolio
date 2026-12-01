const comparison = document.querySelector('.portrait-compare');
const details = comparison.closest('details');
const range = comparison.querySelector('input');
const choices = [...comparison.querySelectorAll('[data-compare-value]')];

function render() {
  const share = range.valueAsNumber;
  const [photo, avatar] = choices.map(button => button.textContent.trim());
  comparison.style.setProperty('--photo-share', share + '%');
  range.setAttribute('aria-valuetext', share + '% ' + photo + ', ' + (100 - share) + '% ' + avatar);
  for (const button of choices) {
    button.setAttribute('aria-pressed', String(button.dataset.compareValue === range.value));
  }
}

function loadPortraits() {
  if (!details.open) return;
  comparison.dataset.loaded = '';
  details.removeEventListener('toggle', loadPortraits);
}

range.addEventListener('input', render);
for (const button of choices) {
  button.addEventListener('click', () => {
    range.value = button.dataset.compareValue;
    render();
  });
}
document.addEventListener('portfolio:languagechange', render);
details.addEventListener('toggle', loadPortraits);
loadPortraits();
render();
comparison.hidden = false;
