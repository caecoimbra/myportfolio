(() => {
  const section = document.querySelector('#contato');
  const form = section?.querySelector('#contact-form');
  if (!form) return;

  const copy = {
    pt: {
      title: 'Contato', direct: 'E-mail', site: 'Site', soon: 'Domínio próprio em breve',
      write: 'Escreva para mim', name: 'Seu nome', email: 'Seu e-mail', message: 'Mensagem',
      social: 'Redes', language: 'Idioma', send: 'Enviar mensagem', retry: 'Tentar novamente',
      sending: 'Enviando…', sent: 'Mensagem enviada. Obrigado pelo contato!',
      error: 'O envio não foi confirmado. Sua mensagem continua aqui.',
      limited: 'O serviço recebeu muitas mensagens. Tente novamente mais tarde.',
      activation: 'O formulário aguarda ativação pelo responsável. Sua mensagem continua aqui. Você também pode entrar em contato pelo e-mail ao lado.',
      nameRequired: 'Digite seu nome.', emailRequired: 'Digite seu e-mail.',
      messageRequired: 'Escreva sua mensagem.', emailInvalid: 'Confira o e-mail. Exemplo: nome@dominio.com.',
      subject: 'Contato pelo portfólio'
    },
    en: {
      title: 'Contact', direct: 'Email', site: 'Website', soon: 'Custom domain coming soon',
      write: 'Send me a message', name: 'Your name', email: 'Your email', message: 'Message',
      social: 'Social', language: 'Language', send: 'Send message', retry: 'Try again',
      sending: 'Sending…', sent: 'Message sent. Thank you for getting in touch!',
      error: 'The message could not be confirmed. Your text is still here.',
      limited: 'The service has received too many messages. Please try again later.',
      activation: 'This form is awaiting activation by its owner. Your message is still here. You can also use the email address beside the form.',
      nameRequired: 'Enter your name.', emailRequired: 'Enter your email address.',
      messageRequired: 'Write your message.', emailInvalid: 'Check the email address. For example, name@example.com.',
      subject: 'Portfolio enquiry'
    }
  };
  const endpoint = '/api/contact';
  const button = form.querySelector('button[type="submit"]');
  const label = button.querySelector('[data-submit-label]');
  const status = form.querySelector('[role="status"]');
  const fields = ['name', 'email', 'message'].map(name => form.elements.namedItem(name));
  let available = false;
  let serviceCheck;
  let busy = false;
  let statusKey = '';

  const words = () => document.documentElement.lang.startsWith('en') ? copy.en : copy.pt;
  function validateField(input) {
    const error = document.getElementById(input.getAttribute('aria-describedby'));
    let message = '';
    if (!input.value.trim()) message = words()[input.name + 'Required'];
    else if (input.validity.typeMismatch || input.validity.patternMismatch) message = words().emailInvalid;
    else if (!input.validity.valid) message = input.validationMessage;
    error.textContent = message;
    error.hidden = !message;
    if (message) input.setAttribute('aria-invalid', 'true');
    else input.removeAttribute('aria-invalid');
    return !message;
  }
  function translate() {
    const text = words();
    section.querySelectorAll('[data-contact-copy]').forEach(node => {
      node.textContent = text[node.dataset.contactCopy];
    });
    label.textContent = busy ? text.sending : statusKey === 'error' ? text.retry : text.send;
    status.textContent = text[statusKey] || '';
    fields.filter(input => input.hasAttribute('aria-invalid')).forEach(validateField);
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
    if (event.target.hasAttribute('aria-invalid')) validateField(event.target);
    if (statusKey && !busy) {
      statusKey = '';
      translate();
    }
  });
  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (busy) return;
    const invalid = fields.filter(input => !validateField(input));
    if (invalid.length) {
      invalid[0].focus();
      return;
    }
    const payload = Object.fromEntries(fields.map(input => [input.name, input.value.trim()]));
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
        if (fields.every(input => input.value.trim() === payload[input.name])) form.reset();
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
  // The HTML keeps browser validation when the enhancement is unavailable.
  form.noValidate = true;
})();
