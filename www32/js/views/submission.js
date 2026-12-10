/** Publiczne zgłoszenie wydarzenia — przygotowuje propozycję do ręcznej moderacji. */

import { icon } from '../core/icons.js';
import { esc } from '../core/dom.js';
import { link, setDocumentMeta } from '../core/router.js';
import { categories, getConfig, getSiteUrl, locations } from '../core/data.js';
import { formatDate, slugify, todayISO, downloadFile } from '../core/format.js';
import { getSubmissions, removeSubmission, saveSubmission } from '../core/store.js';
import { pageHead } from '../components/pagehead.js';
import { toast } from '../components/toast.js';
import { refreshReveals } from '../core/motion.js';

function issueUrl(submission, config) {
  const base = (config.repoUrl || 'https://github.com/adrianmikigo-cloud/01').replace(/\/$/, '');
  const body = [
    '## Propozycja wydarzenia do weryfikacji',
    '',
    `- **Data:** ${submission.startDate}${submission.startTime ? `, ${submission.startTime}` : ''}${submission.endDate && submission.endDate !== submission.startDate ? ` – ${submission.endDate}` : ''}`,
    `- **Miejscowość:** ${submission.city}`,
    `- **Miejsce:** ${submission.venue || 'nie podano'}`,
    `- **Kategoria:** ${submission.categoryLabel}`,
    `- **Organizator:** ${submission.organizer || 'nie podano'}`,
    `- **Źródło:** ${submission.sourceName}`,
    `- **Link do źródła:** ${submission.sourceUrl}`,
    submission.ticketUrl ? `- **Bilety:** ${submission.ticketUrl}` : '',
    '',
    submission.description,
    '',
    '> Propozycja nie jest publikowana automatycznie. Redakcja sprawdza źródło, datę i szczegóły przed dodaniem do kalendarza.',
  ].filter(Boolean).join('\n');
  const params = new URLSearchParams({ title: `Propozycja wydarzenia: ${submission.title}`, body });
  return `${base}/issues/new?${params.toString()}`;
}

function proposalCard(item, config) {
  const url = issueUrl(item, config);
  return `<article class="submission-card detail-card">
    <div><span class="eyebrow">Zapisane lokalnie · ${formatDate(item.createdAt.slice(0, 10), 'short')}</span><h3>${esc(item.title)}</h3><p>${esc(item.startDate)} · ${esc(item.city)} · ${esc(item.sourceName)}</p></div>
    <div class="submission-card__actions"><a class="btn btn--primary btn--sm" href="${esc(url)}" target="_blank" rel="noopener noreferrer">${icon('github')} Przekaż do moderacji</a><button class="btn btn--ghost btn--sm" type="button" data-submission-delete="${esc(item.id)}">Usuń zapis</button></div>
  </article>`;
}

export function render(root) {
  const config = getConfig();
  const page = document.createElement('div');
  page.className = 'view view--submission';
  root.replaceChildren(page);

  const paintQueue = () => {
    const items = getSubmissions();
    const host = page.querySelector('[data-submission-queue]');
    if (host) host.innerHTML = items.length ? items.map((item) => proposalCard(item, config)).join('') : '<p class="muted">Nie masz zapisanych propozycji na tym urządzeniu.</p>';
  };

  page.innerHTML = `
    ${pageHead({
      eyebrow: 'Współtwórz kalendarz',
      title: 'Zgłoś wydarzenie',
      lead: 'Prześlij redakcji link do wydarzenia w oficjalnym źródle. Każda propozycja czeka na ręczną weryfikację — nie trafia automatycznie do publicznego kalendarza.',
      breadcrumbs: [{ label: 'Start', route: '/' }, { label: 'Zgłoś wydarzenie', route: '/zglos-wydarzenie' }],
    })}
    <div class="container feature-page submission-layout">
      <form class="submission-form detail-card" data-submission-form>
        <div class="form-grid form-grid--2">
          <label class="field"><span class="field__label">Nazwa wydarzenia *</span><input class="input" name="title" required minlength="4" maxlength="140"></label>
          <label class="field"><span class="field__label">Kategoria *</span><select class="select" name="category" required>${categories().map((item) => `<option value="${esc(item.id)}">${esc(item.label || item.name)}</option>`).join('')}</select></label>
          <label class="field"><span class="field__label">Data rozpoczęcia *</span><input class="input" type="date" name="startDate" min="${todayISO()}" required></label>
          <label class="field"><span class="field__label">Data zakończenia</span><input class="input" type="date" name="endDate"></label>
          <label class="field"><span class="field__label">Godzina rozpoczęcia</span><input class="input" type="time" name="startTime"></label>
          <label class="field"><span class="field__label">Miejscowość *</span><select class="select" name="locationId" required>${locations().map((item) => `<option value="${esc(item.id)}">${esc(item.name)}</option>`).join('')}</select></label>
          <label class="field"><span class="field__label">Miejsce / obiekt</span><input class="input" name="venue" maxlength="160"></label>
          <label class="field"><span class="field__label">Organizator</span><input class="input" name="organizer" maxlength="160"></label>
          <label class="field"><span class="field__label">Nazwa źródła *</span><input class="input" name="sourceName" required maxlength="120" placeholder="np. strona organizatora"></label>
          <label class="field"><span class="field__label">Oficjalny link do źródła *</span><input class="input" type="url" name="sourceUrl" required placeholder="https://…"></label>
          <label class="field"><span class="field__label">Link do biletów</span><input class="input" type="url" name="ticketUrl" placeholder="https://…"></label>
        </div>
        <label class="field"><span class="field__label">Krótki opis *</span><textarea class="textarea" name="description" rows="5" required minlength="20" maxlength="1200" placeholder="Napisz własnymi słowami, czego dotyczy wydarzenie."></textarea></label>
        <label class="checkbox"><input type="checkbox" name="confirmSource" required><span>Sprawdziłem/am, że link prowadzi do źródła zawierającego informacje o wydarzeniu. *</span></label>
        <div class="submission-form__actions"><button class="btn btn--primary" type="submit">${icon('send')} Zapisz propozycję</button><a class="btn btn--outline" href="${link('/kontakt')}">Inna sprawa</a></div>
        <p class="detail-note">Serwis jest statyczny. Zapis pozostaje w localStorage tej przeglądarki; aby redakcja otrzymała zgłoszenie, kliknij później „Przekaż do moderacji” i wyślij szkic jako GitHub Issue. Nie wpisuj danych osobowych — zgłoszenia mogą być publiczne.</p>
      </form>
      <aside class="submission-aside">
        <div class="detail-card"><h2>${icon('shield')} Co dzieje się dalej?</h2><ol class="contact-steps"><li>Propozycja zapisuje się lokalnie — nie jest jeszcze publiczna.</li><li>Po przekazaniu otworzy się przygotowany szkic GitHub Issue.</li><li>Redakcja sprawdzi termin, źródło i kompletność danych.</li><li>Dopiero po ręcznej akceptacji wydarzenie może trafić do kalendarza.</li></ol></div>
        <div class="detail-card"><h3>${icon('database')} Zasady</h3><p class="detail-note">Wymagamy publicznego źródła wydarzenia. Nie przyjmujemy zgłoszeń opartych wyłącznie na niezweryfikowanym wpisie w mediach społecznościowych.</p><a class="btn btn--ghost btn--sm" href="${link('/zrodla')}">Zobacz katalog źródeł ${icon('arrow-right')}</a></div>
      </aside>
      <section class="feature-panel submission-queue" aria-labelledby="submissionQueueTitle"><div class="section-head section-head--compact"><div class="section-head__text"><span class="eyebrow">Tylko to urządzenie</span><h2 id="submissionQueueTitle">Moje propozycje</h2></div><button class="btn btn--outline btn--sm" type="button" data-submission-export>${icon('download')} Eksportuj JSON</button></div><div data-submission-queue></div></section>
    </div>`;

  const form = page.querySelector('[data-submission-form]');
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    if (!form.reportValidity()) return;
    const data = new FormData(form);
    const location = locations().find((item) => item.id === data.get('locationId'));
    const category = categories().find((item) => item.id === data.get('category'));
    const title = String(data.get('title') || '').trim();
    const startDate = String(data.get('startDate') || '');
    const sourceUrl = String(data.get('sourceUrl') || '').trim();
    try {
      const parsed = new URL(sourceUrl);
      if (!['https:', 'http:'].includes(parsed.protocol)) throw new Error('scheme');
    } catch {
      toast('Podaj prawidłowy link http lub https do źródła.', { type: 'error' });
      return;
    }
    const submission = {
      id: `${slugify(title)}-${startDate}-${Date.now().toString(36)}`,
      status: 'pending-local',
      createdAt: new Date().toISOString(),
      title,
      startDate,
      endDate: String(data.get('endDate') || '') || startDate,
      startTime: String(data.get('startTime') || ''),
      city: location?.name || '',
      locationId: location?.id || '',
      venue: String(data.get('venue') || '').trim(),
      organizer: String(data.get('organizer') || '').trim(),
      category: category?.id || '',
      categoryLabel: category?.label || category?.name || '',
      sourceName: String(data.get('sourceName') || '').trim(),
      sourceUrl,
      ticketUrl: String(data.get('ticketUrl') || '').trim(),
      description: String(data.get('description') || '').trim(),
    };
    const saved = saveSubmission(submission);
    paintQueue();
    const prompt = issueUrl(submission, config);
    window.open(prompt, '_blank', 'noopener,noreferrer');
    toast(saved
      ? 'Zapisano lokalnie. W nowej karcie sprawdź szkic i wyślij go do moderacji.'
      : 'Nie udało się zapisać lokalnej kopii. W nowej karcie nadal możesz przekazać szkic do moderacji.');
    form.reset();
  });

  page.addEventListener('click', (event) => {
    const remove = event.target.closest('[data-submission-delete]');
    if (remove) {
      removeSubmission(remove.dataset.submissionDelete);
      paintQueue();
      toast('Usunięto lokalny zapis.');
      return;
    }
    if (event.target.closest('[data-submission-export]')) {
      const items = getSubmissions();
      if (!items.length) return toast('Brak propozycji do eksportu.', { type: 'error' });
      downloadFile('kociewie-live-propozycje.json', JSON.stringify(items, null, 2), 'application/json');
      toast('Pobrano lokalne propozycje.');
    }
  });
  window.addEventListener('kl:submissions', paintQueue);
  paintQueue();
  setDocumentMeta({ title: 'Zgłoś wydarzenie | KOCIEWIE LIVE', description: 'Zgłoś wydarzenie na Kociewiu do ręcznej weryfikacji redakcji.', canonical: `${getSiteUrl()}index.html#/zglos-wydarzenie` });
  refreshReveals(page);
  return () => window.removeEventListener('kl:submissions', paintQueue);
}
