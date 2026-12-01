import {buildScope, monthlyReturn} from './scope-model.js';

const labels = {
  pt: {
    needs: 'Para começar', estimate: 'Prazo sob consulta.', request: 'Meu pedido de escopo',
    route: 'Percurso', projection: 'Projeção mensal', leads: 'Novos contatos', rate: 'Conversão',
    margin: 'Margem por venda', investment: 'Investimento', net: 'Saldo estimado', contribution: 'Margem total',
    complete: 'Preencha os quatro valores para calcular o retorno mensal.',
    invalid: 'Confira os valores. Use contatos inteiros, conversão entre 0 e 100% e investimento maior que zero.',
    limit: 'O resumo e sua mensagem ultrapassam o limite do formulário. Encurte a mensagem antes de acrescentar o escopo.',
    busy: 'Aguarde o envio em andamento antes de acrescentar outro escopo.',
    selected: count => count === 1 ? 'Escopo atualizado para um serviço.' : 'Escopo atualizado para ' + count + ' serviços.',
  },
  en: {
    needs: 'To get started', estimate: 'Timeline on request.', request: 'My project enquiry',
    route: 'Customer journey', projection: 'Monthly projection', leads: 'New contacts', rate: 'Conversion',
    margin: 'Margin per sale', investment: 'Investment', net: 'Estimated net return', contribution: 'Total contribution',
    complete: 'Fill in all four values to estimate your monthly return.',
    invalid: 'Check the values. Use whole contacts, a conversion rate from 0 to 100% and an investment above zero.',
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

export function mountScope(section) {
  const find = selector => section.querySelector(selector);
  const choices = [...section.querySelectorAll('[name=scope-service]')];
  const fields = [...section.querySelectorAll('input[type=number]')];
  const message = document.querySelector('#contact-message');
  const include = find('#scope-include-roi');
  const notice = find('#scope-notice');
  const announcement = find('#scope-announcement');
  let scope, projectionText, lastSummary = '';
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

  function renderReturn() {
    const values = Object.fromEntries(fields.map(field => [field.name, field.valueAsNumber]));
    const result = monthlyReturn(values);
    const output = find('#scope-roi');
    include.disabled = !result;
    projectionText = '';
    if (!result) {
      include.checked = false;
      const invalid = fields.some(field => !field.validity.valid) || values.investment === 0;
      output.textContent = invalid ? words().invalid : words().complete;
      return;
    }
    const locale = document.documentElement.lang;
    const money = new Intl.NumberFormat(locale, {style:'currency', currency:'BRL'}).format;
    const percent = new Intl.NumberFormat(locale, {style:'percent', maximumFractionDigits:1}).format;
    const text = words();
    const totals = [text.contribution + ' ' + money(result.contribution), text.net + ' ' + money(result.net), 'ROI ' + percent(result.roi / 100)];
    output.replaceChildren(element('strong', totals[2]), element('span', totals.slice(0, 2).join(' · ')));
    projectionText = [text.projection, text.leads + ' ' + values.leads, text.rate + ' ' + percent(values.conversion / 100),
      text.margin + ' ' + money(values.margin), text.investment + ' ' + money(values.investment), ...totals].join(' · ');
  }

  function review() {
    if (!scope.services.length) return;
    if (message.form.getAttribute('aria-busy') === 'true') { notice.textContent = words().busy; return; }
    const lines = [words().request, ...scope.services.map(service => '• ' + service.name),
      words().route + ' — ' + scope.flow.join(' → '), words().estimate];
    if (include.checked && projectionText) lines.push(projectionText);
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
  fields.forEach(field => field.addEventListener('input', renderReturn));
  find('#scope-review').addEventListener('click', review);
  function translate() { renderScope(); renderReturn(); }
  document.addEventListener('portfolio:languagechange', translate);
  translate();
}
