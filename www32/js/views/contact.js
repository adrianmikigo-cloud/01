/** KOCIEWIE LIVE — kontakt i zgłaszanie poprawek (statycznie, bez backendu). */

import { icon } from '../core/icons.js';
import { esc } from '../core/dom.js';
import { link, setDocumentMeta } from '../core/router.js';
import { getConfig, getSiteUrl } from '../core/data.js';
import { pageHead } from '../components/pagehead.js';
import { toast } from '../components/toast.js';
import { refreshReveals } from '../core/motion.js';

const TOPICS = [
  ['zgloszenie', 'Zgłoszenie nowego wydarzenia'],
  ['poprawka', 'Poprawka danych wydarzenia'],
  ['blad', 'Błąd na stronie'],
  ['wspolpraca', 'Współpraca / patronat'],
  ['inne', 'Inne pytanie'],
];

export function render(root, ctx) {
  const config = getConfig();
  const issuesUrl = config.issuesUrl || `${config.repoUrl || ''}/issues`;
  const prefill = ctx.params instanceof URLSearchParams
    ? (ctx.params.get('temat') || '')
    : (ctx.params?.temat || '');
  const page = document.createElement('div');
  page.className = 'view view--contact';
  root.replaceChildren(page);

  page.innerHTML = `
    ${pageHead({
      eyebrow: 'Kontakt',
      title: 'Napisz do redakcji',
      lead: 'Masz wydarzenie, poprawkę albo pytanie? Formularz przygotuje gotowe zgłoszenie — portal jest statyczny, więc wiadomość wysyłasz przez GitHub Issues lub własny klient poczty.',
      breadcrumbs: [{ label: 'Start', route: '/' }, { label: 'Kontakt', route: '/kontakt' }],
    })}
    <div class="container contact-layout">
      <form class="contact-form" data-contact-form novalidate>
        <div class="form-grid form-grid--2">
          <label class="field">
            <span class="field__label">Imię lub nazwa <span aria-hidden="true">*</span></span>
            <input class="input" type="text" name="name" autocomplete="name" required minlength="2" placeholder="np. Anna / Stowarzyszenie Nad Wierzycą">
            <span class="field__error" data-error-for="name"></span>
          </label>
          <label class="field">
            <span class="field__label">E-mail <span aria-hidden="true">*</span></span>
            <input class="input" type="email" name="email" autocomplete="email" required placeholder="np. anna@przyklad.pl">
            <span class="field__error" data-error-for="email"></span>
          </label>
        </div>
        <label class="field">
          <span class="field__label">Temat <span aria-hidden="true">*</span></span>
          <select class="select" name="topic" required>
            ${TOPICS.map(([value, label]) => `<option value="${value}" ${prefill ? (value === 'poprawka' ? 'selected' : '') : ''}>${label}</option>`).join('')}
          </select>
        </label>
        <label class="field">
          <span class="field__label">Wiadomość <span aria-hidden="true">*</span></span>
          <textarea class="textarea" name="message" rows="7" required minlength="15" placeholder="Opisz sprawę. Jeśli zgłaszasz wydarzenie: podaj tytuł, datę, miejsce i link do oficjalnego źródła.${prefill ? `\n\nDotyczy wydarzenia: ${prefill}` : ''}">${prefill ? `Dotyczy wydarzenia: ${esc(prefill)}` : ''}</textarea>
          <span class="field__hint">Minimum 15 znaków. Nie wysyłaj danych wrażliwych.</span>
          <span class="field__error" data-error-for="message"></span>
        </label>
        <label class="checkbox">
          <input type="checkbox" name="consent" required>
          <span>Potwierdzam, że podane dane są poprawne i mogą zostać użyte do odpowiedzi na zgłoszenie. <span aria-hidden="true">*</span></span>
        </label>
        <span class="field__error" data-error-for="consent"></span>
        <div class="contact-form__actions">
          <button class="btn btn--primary" type="submit">${icon('mail')} Przygotuj zgłoszenie</button>
          <a class="btn btn--ghost" href="${link('/zrodla')}">Sprawdź źródła ${icon('arrow-right')}</a>
        </div>
        <p class="contact-form__note">${icon('info')} Wersja statyczna: formularz nie wysyła wiadomości na serwer. Po walidacji otworzy podgląd z linkiem do GitHub Issues (wymaga konta GitHub) i możliwością skopiowania treści.</p>
      </form>

      <aside class="contact-aside">
        <div class="detail-card">
          <h2>${icon('message')} Jak to działa</h2>
          <ol class="contact-steps">
            <li><b>Wypełnij formularz.</b> Sprawdzamy poprawność pól w przeglądarce.</li>
            <li><b>Otwórz zgłoszenie.</b> Powstaje link do GitHub Issues z gotowym tytułem i treścią.</li>
            <li><b>Wyślij lub skopiuj.</b> Możesz też skopiować treść i wysłać ją własnym kanałem.</li>
            <li><b>Odpowiedź.</b> Redakcja odpowiada w wątku zgłoszenia lub mailem, jeśli go podasz.</li>
          </ol>
        </div>
        <div class="detail-card">
          <h2>${icon('github')} Kanały</h2>
          <a class="contact-channel" href="${esc(issuesUrl)}" target="_blank" rel="noopener noreferrer">
            <span>${icon('github')}</span>
            <span><b>GitHub Issues</b><small>Zgłoszenia wydarzeń i błędów — kanał publiczny</small></span>
            ${icon('external')}
          </a>
          <a class="contact-channel" href="${esc(config.repoUrl || issuesUrl)}" target="_blank" rel="noopener noreferrer">
            <span>${icon('code')}</span>
            <span><b>Repozytorium projektu</b><small>Kod, dane i historia zmian</small></span>
            ${icon('external')}
          </a>
          <p class="detail-note">Nie publikujemy prywatnego adresu e-mail, dopóki redakcja go nie zatwierdzi. To świadoma decyzja: portal nie zbiera danych bez wyraźnej podstawy i zaplecza technicznego.</p>
        </div>
        <div class="detail-card">
          <h3>${icon('share')} Profile instytucji regionalnych</h3>
          <div class="contact-socials">
            <a href="https://www.facebook.com/sck.stg/" target="_blank" rel="noopener noreferrer">${icon('facebook')} SCK Starogard</a>
            <a href="https://www.facebook.com/kociewie24" target="_blank" rel="noopener noreferrer">${icon('facebook')} Kociewie24</a>
            <a href="https://www.instagram.com/grodziskoowidz/" target="_blank" rel="noopener noreferrer">${icon('instagram')} Grodzisko Owidz</a>
            <a href="https://www.youtube.com/channel/UCFKiSJaH0Sd7xZZyWRq_4dw" target="_blank" rel="noopener noreferrer">${icon('youtube')} SCK YouTube</a>
          </div>
          <p class="detail-note">Linki prowadzą do oficjalnych profili instytucji wymienionych w rejestrze źródeł. Portal nie prowadzi własnych kont społecznościowych.</p>
        </div>
        <div class="detail-card">
          <h3>${icon('clock')} Terminy</h3>
          <p class="detail-note">Zgłoszenia wydarzeń najlepiej wysyłać z co najmniej dwutygodniowym wyprzedzeniem. Poprawki do istniejących wpisów rozpatrujemy w kolejności zgłoszeń.</p>
        </div>
      </aside>
    </div>`;

  const form = page.querySelector('[data-contact-form]');
  const errors = (field, message) => {
    const holder = form.querySelector(`[data-error-for="${field}"]`);
    if (holder) holder.textContent = message || '';
  };

  const validate = () => {
    const data = new FormData(form);
    const name = String(data.get('name') || '').trim();
    const email = String(data.get('email') || '').trim();
    const message = String(data.get('message') || '').trim();
    let valid = true;
    if (name.length < 2) {
      errors('name', 'Podaj imię lub nazwę (min. 2 znaki).');
      valid = false;
    } else errors('name', '');
    if (!/^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(email)) {
      errors('email', 'Podaj poprawny adres e-mail.');
      valid = false;
    } else errors('email', '');
    if (message.length < 15) {
      errors('message', 'Opisz sprawę w co najmniej 15 znakach.');
      valid = false;
    } else errors('message', '');
    if (!data.get('consent')) {
      errors('consent', 'Zaznacz potwierdzenie poprawności danych.');
      valid = false;
    } else errors('consent', '');
    return valid ? { name, email, message, topic: String(data.get('topic') || 'inne') } : null;
  };

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const data = validate();
    if (!data) {
      toast('Uzupełnij wymagane pola formularza.', { type: 'error' });
      form.querySelector('.field__error:not(:empty)')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }

    const topicLabel = TOPICS.find(([value]) => value === data.topic)?.[1] || 'Kontakt';
    const title = `[Kontakt] ${topicLabel}: ${data.message.slice(0, 60)}${data.message.length > 60 ? '…' : ''}`;
    const body = `**Zgłoszenie z portalu KOCIEWIE LIVE**\n\n- Nadawca: ${data.name}\n- E-mail: ${data.email}\n- Temat: ${topicLabel}\n- Strona: ${location.href}\n\n---\n\n${data.message}\n`;
    const issueLink = `${issuesUrl.replace(/\/$/, '')}/new?title=${encodeURIComponent(title)}&body=${encodeURIComponent(body)}`;

    let result = page.querySelector('[data-contact-result]');
    if (!result) {
      result = document.createElement('div');
      result.className = 'contact-result';
      result.setAttribute('data-contact-result', '');
      form.after(result);
    }
    result.innerHTML = `<h2>${icon('check-circle')} Zgłoszenie gotowe</h2>
      <p>Treść została przygotowana lokalnie. Otwórz zgłoszenie w GitHub Issues albo skopiuj wiadomość i wyślij ją wybranym kanałem.</p>
      <div class="contact-result__actions">
        <a class="btn btn--primary" href="${esc(issueLink)}" target="_blank" rel="noopener noreferrer">${icon('github')} Otwórz zgłoszenie w GitHub ${icon('external')}</a>
        <button type="button" class="btn btn--outline" data-copy-message>${icon('link')} Kopiuj treść</button>
      </div>
      <pre class="contact-result__preview" tabindex="0">${esc(body)}</pre>
      <p class="detail-note">Nie znaleziono błędu? Wiadomość nie została wysłana automatycznie — to ograniczenie wersji statycznej, opisane w instrukcji administracji.</p>`;
    result.scrollIntoView({ behavior: 'smooth', block: 'center' });

    result.querySelector('[data-copy-message]')?.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(body);
        toast('Treść skopiowana do schowka.');
      } catch {
        toast('Nie udało się skopiować. Zaznacz tekst podglądu ręcznie.', { type: 'error' });
      }
    });

    toast('Zgłoszenie przygotowane — wybierz sposób wysłania.');
  });

  setDocumentMeta({
    title: 'Kontakt — KOCIEWIE LIVE',
    description: 'Zgłoś wydarzenie, poprawkę danych lub błąd w portalu wydarzeń Kociewia. Formularz przygotowuje zgłoszenie do GitHub Issues.',
    canonical: `${getSiteUrl()}index.html#/kontakt`,
    jsonLd: {
      '@context': 'https://schema.org',
      '@type': 'ContactPage',
      name: 'Kontakt — KOCIEWIE LIVE',
      url: `${getSiteUrl()}index.html#/kontakt`,
      inLanguage: 'pl-PL',
    },
  });
  refreshReveals(page);
  return undefined;
}
