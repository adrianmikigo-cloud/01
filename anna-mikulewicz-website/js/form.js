/**
 * FORM — Client-Validierung + klar gekennzeichneter Demo-Versand.
 * Es werden keine Daten übertragen oder gespeichert.
 */
const RULES = {
  name: (v) => (v.trim().length >= 2 ? '' : 'Bitte Namen angeben (min. 2 Zeichen).'),
  email: (v) => (/^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(v.trim()) ? '' : 'Bitte gültige E-Mail-Adresse angeben.'),
  phone: (v) => (v.trim() === '' || /^[+\d][\d\s()/-]{5,}$/.test(v.trim()) ? '' : 'Telefonnummer sieht ungültig aus.'),
  message: (v) => (v.trim().length >= 10 ? '' : 'Bitte kurz beschreiben, worum es geht (min. 10 Zeichen).')
};

const setError = (form, field, message) => {
  const slot = form.querySelector(`[data-error-for="${field}"]`);
  const input = form.querySelector(`[name="${field}"]`);
  if (slot) slot.textContent = message;
  if (input) {
    input.setAttribute('aria-invalid', message ? 'true' : 'false');
    input.style.borderColor = message ? '#e0625d' : '';
  }
};

export const initForm = () => {
  const form = document.getElementById('contact-form');
  if (!form) return;

  const status = form.querySelector('#form-status');
  const submit = form.querySelector('button[type="submit"]');

  const validateField = (input) => {
    const rule = RULES[input.name];
    if (!rule) return true;
    const message = rule(input.value);
    setError(form, input.name, message);
    return !message;
  };

  form.querySelectorAll('input, textarea').forEach((input) => {
    input.addEventListener('blur', () => validateField(input));
    input.addEventListener('input', () => {
      if (input.getAttribute('aria-invalid') === 'true') validateField(input);
    });
  });

  form.addEventListener('submit', (event) => {
    event.preventDefault();

    const fields = ['name', 'email', 'phone', 'message'].map((name) => form.elements[name]);
    const invalid = fields.filter((input) => !validateField(input));

    const consent = form.querySelector('#cf-consent');
    if (!consent.checked) {
      status.className = 'form-status form-status--err is-visible';
      status.textContent = 'Bitte die Einverständniserklärung bestätigen.';
      consent.focus();
      return;
    }

    if (invalid.length) {
      status.className = 'form-status form-status--err is-visible';
      status.textContent = `Bitte ${invalid.length} Feld(er) korrigieren.`;
      invalid[0].focus();
      return;
    }

    submit.disabled = true;
    submit.textContent = 'Wird geprüft …';

    setTimeout(() => {
      submit.disabled = false;
      submit.textContent = 'Nachricht senden (Demo)';
      status.className = 'form-status form-status--ok is-visible';
      status.innerHTML =
        '✔ Demo-Versand erfolgreich simuliert – es wurde <strong>keine</strong> Nachricht verschickt und nichts gespeichert. ' +
        'Für eine echte Anfrage bitte anrufen.';
      form.reset();
      ['name', 'email', 'phone', 'message'].forEach((name) => setError(form, name, ''));
    }, 700);
  });
};
