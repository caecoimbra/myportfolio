(() => {
  const section = document.querySelector('#contato');
  const form = section?.querySelector('#contact-form');
  if (!form) return;

  const copy = {
    pt: {
      title: 'Contato', direct: 'E-mail', site: 'Site', soon: 'Domínio próprio em breve',
      write: 'Escreva para mim', name: 'Seu nome', email: 'Seu e-mail', message: 'Mensagem',
      preferences: 'Como você prefere receber a resposta?', preferencesHint: 'Escolha um ou os dois canais.',
      byEmail: 'Por e-mail', byWhatsapp: 'Por WhatsApp', whatsapp: 'Número de WhatsApp',
      preferencesRequired: 'Escolha pelo menos uma forma de contato.',
      whatsappRequired: 'Digite seu número de WhatsApp.', whatsappInvalid: 'Confira o número, incluindo o código de área.',
      social: 'Redes', language: 'Idioma', send: 'Enviar mensagem', retry: 'Tentar novamente',
      sending: 'Enviando…', sent: 'Mensagem enviada. Obrigado pelo contato!',
      error: 'O envio não foi confirmado. Sua mensagem continua aqui.',
      emailDraft: 'Abrir mensagem no meu e-mail',
      limited: 'O serviço recebeu muitas mensagens. Tente novamente mais tarde.',
      unavailable: 'O envio direto está indisponível. Você pode abrir a mensagem no seu aplicativo de e-mail.',
      verifying: 'Verificando…', verifyError: 'A verificação de segurança não foi concluída. Tente novamente.',
      nameRequired: 'Digite seu nome.', emailRequired: 'Digite seu e-mail.',
      messageRequired: 'Escreva sua mensagem.', emailInvalid: 'Confira o e-mail. Exemplo: nome@dominio.com.',
      subject: 'Contato pelo portfólio'
    },
    en: {
      title: 'Contact', direct: 'Email', site: 'Website', soon: 'Custom domain coming soon',
      write: 'Send me a message', name: 'Your name', email: 'Your email', message: 'Message',
      preferences: 'How would you like me to reply?', preferencesHint: 'Choose one or both channels.',
      byEmail: 'By email', byWhatsapp: 'By WhatsApp', whatsapp: 'WhatsApp number',
      preferencesRequired: 'Choose at least one way to receive a reply.',
      whatsappRequired: 'Enter your WhatsApp number.', whatsappInvalid: 'Check the number, including the area code.',
      social: 'Social', language: 'Language', send: 'Send message', retry: 'Try again',
      sending: 'Sending…', sent: 'Message sent. Thank you for getting in touch!',
      error: 'The message could not be confirmed. Your text is still here.',
      emailDraft: 'Open this message in my email app',
      limited: 'The service has received too many messages. Please try again later.',
      unavailable: 'Direct delivery is unavailable. You can open your message in your email app.',
      verifying: 'Verifying…', verifyError: 'The security check could not finish. Please try again.',
      nameRequired: 'Enter your name.', emailRequired: 'Enter your email address.',
      messageRequired: 'Write your message.', emailInvalid: 'Check the email address. For example, name@example.com.',
      subject: 'Portfolio enquiry'
    }
  };
  const endpoint = form.action;
  const button = form.querySelector('button[type="submit"]');
  const label = button.querySelector('[data-submit-label]');
  const status = form.querySelector('[role="status"]');
  const emailDraft = form.querySelector('[data-contact-draft]');
  const mailbox = section.querySelector('.contact__email a').getAttribute('href');
  const fields = ['name', 'email', 'whatsapp', 'message'].map(name => form.elements.namedItem(name));
  const group = form.querySelector('#contact-preferences');
  const choices = [...group.querySelectorAll('input[type="checkbox"]')];
  const groupError = form.querySelector('#contact-preferences-error');
  let draftRevision = 0;
  const verification = form.querySelector('[data-contact-verification]');
  let widgetScript;
  let busy = false;
  let statusKey = '';
  let lastInvalidCue = -Infinity;

  const words = () => document.documentElement.lang.startsWith('en') ? copy.en : copy.pt;
  function signalInvalidSubmission() {
    const now = performance.now();
    if (now - lastInvalidCue < 500) return;
    lastInvalidCue = now;
    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      form.animate?.([0, -3, 2, -1, 0].map(x => ({ transform: `translateX(${x}px)` })), {
        duration: 220, easing: 'ease-in-out',
      });
    }
    globalThis.playPortfolioCue?.('invalid', {maxDelay: 180, queueWhileBlocked: false});
  }
  function setError(control, error, message) {
    error.textContent = message;
    error.hidden = !message;
    if (message) control.setAttribute('aria-invalid', 'true');
    else control.removeAttribute('aria-invalid');
    return !message;
  }
  function validatePreferences() {
    const selected = choices.some(choice => choice.checked);
    return setError(group, groupError, selected ? '' : words().preferencesRequired);
  }
  function syncPreferences() {
    for (const choice of choices) {
      const input = form.elements.namedItem(choice.value);
      input.required = choice.checked;
      input.disabled = !choice.checked;
      input.closest('.contact-field').hidden = !choice.checked;
      if (!choice.checked && input.hasAttribute('aria-invalid')) validateField(input);
    }
    if (!groupError.hidden) validatePreferences();
  }
  function validateField(input) {
    const error = document.getElementById(input.getAttribute('aria-describedby'));
    if (input.disabled) return setError(input, error, '');
    const value = input.value.trim();
    let message = '';
    if (!value && input.required) message = words()[input.name + 'Required'];
    else if (input.name === 'whatsapp' && (!/^\+?[\d ().-]+$/u.test(value) || !/^\d{7,15}$/.test(value.replace(/\D/g, '')))) message = words().whatsappInvalid;
    else if (input.validity.typeMismatch || input.validity.patternMismatch) message = words().emailInvalid;
    else if (!input.validity.valid) message = input.validationMessage;
    return setError(input, error, message);
  }
  function translate() {
    const text = words();
    section.querySelectorAll('[data-contact-copy]').forEach(node => {
      node.textContent = text[node.dataset.contactCopy];
    });
    label.textContent = busy ? (statusKey === 'verifying' ? text.verifying : text.sending) : statusKey && statusKey !== 'sent' ? text.retry : text.send;
    status.textContent = text[statusKey] || '';
    emailDraft.hidden = !['error', 'limited', 'unavailable', 'verifyError'].includes(statusKey);
    if (emailDraft.hidden) emailDraft.removeAttribute('href');
    else {
      const details = fields.filter(input => input.name !== 'message' && !input.disabled)
        .map(input => text[input.name] + ': ' + input.value.trim());
      const body = [...details, '', form.elements.message.value].join('\r\n');
      emailDraft.href = mailbox + '?subject=' + encodeURIComponent(text.subject) + '&body=' + encodeURIComponent(body);
    }
    fields.filter(input => input.hasAttribute('aria-invalid')).forEach(validateField);
    if (!groupError.hidden) validatePreferences();
  }

  function loadWidget() {
    if (window.turnstile) return Promise.resolve(window.turnstile);
    widgetScript ??= new Promise((resolve, reject) => {
      const script = document.createElement('script');
      const fail = () => {
        clearTimeout(timer);
        script.remove();
        widgetScript = undefined;
        reject(new Error('Turnstile unavailable'));
      };
      const timer = setTimeout(fail, 12000);
      script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
      script.async = true;
      script.onerror = fail;
      script.onload = () => {
        clearTimeout(timer);
        if (window.turnstile) resolve(window.turnstile);
        else fail();
      };
      document.head.append(script);
    });
    return widgetScript;
  }

  async function verifyVisitor(sitekey) {
    const api = await loadWidget();
    verification.hidden = false;
    let id, timer;
    try {
      return await new Promise((resolve, reject) => {
        const fail = () => reject(new Error('Verification incomplete'));
        timer = setTimeout(fail, 120000);
        id = api.render(verification, {
          sitekey, action: 'contact', size: 'flexible', appearance: 'interaction-only',
          language: document.documentElement.lang.startsWith('en') ? 'en' : 'pt-br',
          callback: resolve, 'error-callback': fail, 'timeout-callback': fail, 'expired-callback': fail
        });
      });
    } finally {
      clearTimeout(timer);
      if (id != null) api.remove(id);
      verification.hidden = true;
    }
  }
  document.addEventListener('portfolio:languagechange', translate);
  group.hidden = false;
  group.disabled = false;
  syncPreferences();
  window.addEventListener('pageshow', syncPreferences);
  form.addEventListener('reset', () => queueMicrotask(syncPreferences));
  group.addEventListener('change', syncPreferences);
  translate();

  form.addEventListener('input', event => {
    draftRevision++;
    if (event.target.hasAttribute('aria-invalid')) validateField(event.target);
    if (statusKey && !busy) {
      statusKey = '';
      translate();
    }
  });
  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (busy) return;
    const hasPreferences = validatePreferences();
    const invalid = fields.filter(input => !validateField(input));
    if (!hasPreferences || invalid.length) {
      const first = !hasPreferences && invalid[0]?.name !== 'name' ? choices[0] : invalid[0];
      first.focus();
      signalInvalidSubmission();
      return;
    }
    const revisionAtSubmit = draftRevision;
    const payload = Object.fromEntries(fields.filter(input => !input.disabled).map(input => [input.name, input.value.trim()]));
    payload.contactPreferences = choices.filter(choice => choice.checked).map(choice => choice.value);
    payload.website = form.elements.namedItem('_honey').value;

    if (payload.website) return;

    busy = true;
    statusKey = '';
    button.disabled = true;
    form.setAttribute('aria-busy', 'true');
    translate();
    try {
      const readiness = await fetch(endpoint, { headers: { Accept: 'application/json' }, signal: AbortSignal.timeout(5000) });
      const config = readiness.ok ? await readiness.json().catch(() => ({})) : {};
      if (!config.available || !config.siteKey) {
        statusKey = 'unavailable';
        return;
      }
      statusKey = 'verifying';
      translate();
      try { payload.turnstileToken = await verifyVisitor(config.siteKey); }
      catch { statusKey = 'verifyError'; return; }
      statusKey = '';
      translate();
      const response = await fetch(endpoint, {
        method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(payload), signal: AbortSignal.timeout(25000)
      });
      const result = await response.json().catch(() => ({}));
      if (response.status === 429) statusKey = 'limited';
      else if (response.status === 403 && result.code === 'verification_failed') statusKey = 'verifyError';
      else if (response.status === 503) statusKey = 'unavailable';
      else if (response.ok && result.accepted === true) {
        statusKey = 'sent';
        if (draftRevision === revisionAtSubmit) form.reset();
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
  form.noValidate = true;
  button.disabled = false;
})();
