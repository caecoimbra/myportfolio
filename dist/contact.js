(() => {
  const section = document.querySelector('#contato');
  const form = section?.querySelector('#contact-form');
  if (!form) return;

  const copy = {
    pt: {
      title: 'Contato', direct: 'E-mail', site: 'Site', soon: 'Domínio próprio em breve',
      write: 'Escreva para mim', name: 'Seu nome', email: 'Seu e-mail', message: 'Mensagem',
      social: 'Redes', language: 'Idioma', draft: 'Abrir no meu e-mail', send: 'Enviar mensagem',
      sending: 'Enviando…', sent: 'Mensagem enviada. Obrigado pelo contato!',
      error: 'O envio não foi confirmado. Sua mensagem continua aqui.',
      limited: 'O serviço recebeu muitas mensagens. Tente novamente mais tarde.',
      draftOpened: 'Conclua o envio no seu aplicativo de e-mail.',
      required: 'Preencha este campo.', subject: 'Contato pelo portfólio'
    },
    en: {
      title: 'Contact', direct: 'Email', site: 'Website', soon: 'Custom domain coming soon',
      write: 'Send me a message', name: 'Your name', email: 'Your email', message: 'Message',
      social: 'Social', language: 'Language', draft: 'Open in my email app', send: 'Send message',
      sending: 'Sending…', sent: 'Message sent. Thank you for getting in touch!',
      error: 'The message could not be confirmed. Your text is still here.',
      limited: 'The service has received too many messages. Please try again later.',
      draftOpened: 'Finish sending in your email app.',
      required: 'Please fill in this field.', subject: 'Portfolio enquiry'
    }
  };
  const endpoint = '/api/contact';
  const button = form.querySelector('button[type="submit"]');
  const label = button.querySelector('[data-submit-label]');
  const status = form.querySelector('[role="status"]');
  const recipient = section.querySelector('.contact__email a').href;
  let available = false;
  let busy = false;
  let statusKey = '';

  const words = () => document.documentElement.lang.startsWith('en') ? copy.en : copy.pt;
  function translate() {
    const text = words();
    section.querySelectorAll('[data-contact-copy]').forEach(node => {
      node.textContent = text[node.dataset.contactCopy];
    });
    label.textContent = busy ? text.sending : available ? text.send : text.draft;
    status.textContent = text[statusKey] || '';
  }

  async function checkService() {
    try {
      const response = await fetch(endpoint, { headers: { Accept: 'application/json' } });
      if (response.ok && response.headers.get('content-type')?.includes('application/json')) {
        available = (await response.json()).available === true;
        translate();
      }
    } catch { /* The mail app is available independently of the endpoint. */ }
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
    payload.website = form.elements.namedItem('website').value;

    if (!available) {
      const params = new URLSearchParams({
        subject: words().subject + ' — ' + payload.name,
        body: payload.message + '\r\n\r\n' + payload.name + '\r\n' + payload.email
      });
      statusKey = 'draftOpened';
      translate();
      window.location.assign(recipient + '?' + params.toString().replace(/\+/g, '%20'));
      return;
    }

    busy = true;
    statusKey = '';
    button.disabled = true;
    form.setAttribute('aria-busy', 'true');
    translate();
    try {
      const response = await fetch(endpoint, {
        method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(payload)
      });
      if (response.status === 429) statusKey = 'limited';
      else if (response.ok && (await response.json()).accepted === true) {
        statusKey = 'sent';
        if (fields.every(field => form.elements.namedItem(field).value.trim() === payload[field])) form.reset();
      } else {
        statusKey = 'error';
        if (response.status === 503) available = false;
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
