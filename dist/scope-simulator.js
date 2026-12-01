import {buildScope} from './scope-model.js';

const labels = {
  pt: {
    needs: 'Para começar', estimate: 'Prazo sob consulta.', request: 'Meu pedido de escopo',
    route: 'Percurso', goal: 'Objetivo',
    limit: 'O resumo e sua mensagem ultrapassam o limite do formulário. Encurte a mensagem antes de acrescentar o escopo.',
    busy: 'Aguarde o envio em andamento antes de acrescentar outro escopo.',
    selected: count => count === 1 ? 'Escopo atualizado para um serviço.' : 'Escopo atualizado para ' + count + ' serviços.',
  },
  en: {
    needs: 'To get started', estimate: 'Timeline on request.', request: 'My project enquiry',
    route: 'Customer journey', goal: 'Goal',
    limit: 'Your message and the summary exceed the form limit. Shorten the message before adding the scope.',
    busy: 'Wait for the current message to finish sending before adding another scope.',
    selected: count => 'Scope updated for ' + count + (count === 1 ? ' service.' : ' services.'),
  },
};

function element(tag, text) {
  const node = document.createElement(tag);
  node.textContent = text;
  return node;
}

function observeScopeArrival(section) {
  if (!('IntersectionObserver' in window)) return;
  const header = document.querySelector('.header');
  let announced = false;
  let observer;

  function measure() {
    observer?.disconnect();
    // Anchor navigation leaves a little breathing room below the sticky header.
    const anchorInset = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
    const top = Math.max(header?.offsetHeight || 0, anchorInset);
    const viewport = document.documentElement.clientHeight - top;
    const height = section.getBoundingClientRect().height;
    if (viewport <= 1 || height <= 1) return;
    // A tall section fills the reading area; a shorter section fits in it entirely.
    // Allow one CSS pixel for rounding at the anchor or a fractional section edge.
    const threshold = (Math.min(viewport, height) - 1) / height;
    observer = new IntersectionObserver((entries, source) => {
      if (source !== observer) return;
      for (const entry of entries) {
        if (!entry.isIntersecting) announced = false;
        if (announced || entry.intersectionRatio < threshold || document.hidden) continue;
        announced = true;
        globalThis.playPortfolioCue?.('message');
        if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
          section.animate?.(
            [0, -3, 3, -2, 1, 0].map(x => ({ transform: 'translateX(' + x + 'px)' })),
            { duration: 230, easing: 'ease-in-out' },
          );
        }
      }
    }, { rootMargin: `-${top}px 0px 0px`, threshold: [0, threshold] });
    observer.observe(section);
  }

  window.addEventListener('resize', measure);
  if ('ResizeObserver' in window) {
    const resize = new ResizeObserver(measure);
    resize.observe(section);
    if (header) resize.observe(header);
  } else measure();
}

export function mountScope(section) {
  const find = selector => section.querySelector(selector);
  const choices = [...section.querySelectorAll('[name=scope-service]')];
  const goal = find('#scope-goal');
  const message = document.querySelector('#contact-message');
  const notice = find('#scope-notice');
  const announcement = find('#scope-announcement');
  let scope, lastSummary = '';
  const language = () => document.documentElement.lang.startsWith('en') ? 'en' : 'pt';
  const words = () => labels[language()];

  function renderScope(announce = false) {
    scope = buildScope(choices.filter(choice => choice.checked).map(choice => choice.value), language());
    const hasSelection = scope.services.length > 0;
    find('#scope-result').hidden = !hasSelection;
    find('#scope-empty').hidden = hasSelection;
    find('#scope-flow').replaceChildren(...scope.flow.map(step => element('li', step)));
    find('#scope-deliveries').replaceChildren(...scope.services.map(service => {
      const row = document.createElement('div');
      row.append(element('dt', service.name), element('dd', service.delivery),
        element('dd', words().needs + ' — ' + service.needs));
      return row;
    }));
    find('#scope-timing').textContent = words().estimate + ' ' + scope.timing;
    notice.textContent = '';
    announcement.textContent = announce ? (hasSelection ? words().selected(scope.services.length) : find('#scope-empty').textContent) : '';
  }

  function review() {
    if (!scope.services.length) return;
    if (message.form.getAttribute('aria-busy') === 'true') { notice.textContent = words().busy; return; }
    const lines = [words().request, ...scope.services.map(service => '• ' + service.name),
      words().route + ' — ' + scope.flow.join(' → '), words().estimate];
    if (goal.value.trim()) lines.push(words().goal + ' — ' + goal.value.trim());
    const summary = lines.join('\n');
    const previous = message.value;
    const next = lastSummary && previous.includes(lastSummary)
      ? previous.replace(lastSummary, () => summary)
      : previous + (previous ? '\n\n' : '') + summary;
    if (next.length > message.maxLength) { notice.textContent = words().limit; return; }
    message.value = next;
    lastSummary = summary;
    message.dispatchEvent(new Event('input', {bubbles:true}));
    location.hash = 'contato';
    message.focus({preventScroll:true});
    message.scrollIntoView({behavior:'instant', block:'center'});
  }

  choices.forEach(choice => choice.addEventListener('change', () => renderScope(true)));
  find('#scope-review').addEventListener('click', review);
  document.addEventListener('portfolio:languagechange', () => renderScope());
  renderScope();
  observeScopeArrival(section);
}
