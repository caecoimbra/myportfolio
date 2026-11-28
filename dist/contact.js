(() => {
  const section = document.querySelector('#contato');
  const form = section?.querySelector('#contact-form');
  if (!form) return;

  const copy = {
    pt: {
      title: 'Contato', direct: 'E-mail', site: 'Site', soon: 'Domínio próprio em breve',
      write: 'Escreva para mim', name: 'Seu nome', email: 'Seu e-mail', message: 'Mensagem',
      social: 'Redes', language: 'Idioma', send: 'Enviar',
      sending: 'Enviando…', sent: 'Mensagem enviada. Obrigado pelo contato!',
      error: 'O envio não foi confirmado. Sua mensagem continua aqui.',
      limited: 'O serviço recebeu muitas mensagens. Tente novamente mais tarde.',
      activation: 'O formulário aguarda ativação pelo responsável. Sua mensagem continua aqui. Você também pode entrar em contato pelo e-mail ao lado.',
      required: 'Preencha este campo.', subject: 'Contato pelo portfólio'
    },
    en: {
      title: 'Contact', direct: 'Email', site: 'Website', soon: 'Custom domain coming soon',
      write: 'Send me a message', name: 'Your name', email: 'Your email', message: 'Message',
      social: 'Social', language: 'Language', send: 'Send',
      sending: 'Sending…', sent: 'Message sent. Thank you for getting in touch!',
      error: 'The message could not be confirmed. Your text is still here.',
      limited: 'The service has received too many messages. Please try again later.',
      activation: 'This form is awaiting activation by its owner. Your message is still here. You can also use the email address beside the form.',
      required: 'Please fill in this field.', subject: 'Portfolio enquiry'
    }
  };
  const endpoint = '/api/contact';
  const button = form.querySelector('button[type="submit"]');
  const label = button.querySelector('[data-submit-label]');
  const status = form.querySelector('[role="status"]');
  let available = false;
  let serviceCheck;
  let busy = false;
  let statusKey = '';

  const words = () => document.documentElement.lang.startsWith('en') ? copy.en : copy.pt;
  function translate() {
    const text = words();
    section.querySelectorAll('[data-contact-copy]').forEach(node => {
      node.textContent = text[node.dataset.contactCopy];
    });
    label.textContent = busy ? text.sending : text.send;
    status.textContent = text[statusKey] || '';
  }

  function checkService() {
    serviceCheck ??= (async () => {
      try {
        const response = await fetch(endpoint, {
          headers: { Accept: 'application/json' }, signal: AbortSignal.timeout(3000)
        });
        if (response.ok && response.headers.get('content-type')?.includes('application/json')) {
          available = (await response.json()).available === true;
        }
      } catch { /* Static hosting uses the form relay directly. */ }
    })();
    return serviceCheck;
  }
  document.addEventListener('portfolio:languagechange', translate);
  translate();
  // A static host can serve the same page without the contact function.
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => {
      if (entries.some(entry => entry.isIntersecting)) {
        observer.disconnect();
        checkService();
      }
    }, { rootMargin: '300px' });
    observer.observe(section);
  } else checkService();

  form.addEventListener('input', event => {
    event.target.setCustomValidity?.('');
    if (statusKey && !busy) {
      statusKey = '';
      translate();
    }
  });
  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (busy) return;
    const fields = ['name', 'email', 'message'];
    const payload = {};
    for (const field of fields) {
      const input = form.elements.namedItem(field);
      payload[field] = input.value.trim();
      input.setCustomValidity(payload[field] ? '' : words().required);
    }
    if (!form.reportValidity()) return;
    payload.website = form.elements.namedItem('_honey').value;

    if (payload.website) return;

    busy = true;
    statusKey = '';
    button.disabled = true;
    form.setAttribute('aria-busy', 'true');
    translate();
    try {
      await checkService();
      const relay = new URL(form.action);
      relay.pathname = '/ajax' + relay.pathname;
      const response = await fetch(available ? endpoint : relay.href, {
        method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(available ? payload : {
          name: payload.name, email: payload.email, message: payload.message,
          _subject: words().subject, _template: 'table', _honey: payload.website,
          _url: window.location.href
        }),
        signal: AbortSignal.timeout(15000)
      });
      const result = await response.json().catch(() => ({}));
      if (response.status === 429) statusKey = 'limited';
      else if (!available && /activat|confirm.*email/i.test(result.message || '')) {
        statusKey = 'activation';
      } else if (response.ok && (available ? result.accepted === true : result.success === true || result.success === 'true')) {
        statusKey = 'sent';
        if (fields.every(field => form.elements.namedItem(field).value.trim() === payload[field])) form.reset();
      } else {
        statusKey = 'error';
      }
    } catch { statusKey = 'error'; }
    finally {
      busy = false;
      button.disabled = false;
      form.removeAttribute('aria-busy');
      translate();
    }
  });
})();
