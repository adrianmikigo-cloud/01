/* ==========================================================================
   www34 — Widok: Zadania i follow-upy (szybkie dodawanie, grupy terminów)
   ========================================================================== */

import {
  TASK_TYPES, getClient, getState, getTaskBuckets, saveTask, toggleTask,
} from '../store.js';
import {
  debounce, escapeHtml, formatDateShort, icon, normalizeSearch,
  telHref, todayISO,
} from '../utils.js';
import { openClientDetail, openTaskForm } from '../forms.js';
import { showToast } from '../modals.js';

const ui = {
  tab: 'urgent', // urgent | upcoming | all | done
  q: '',
};

function taskRowHTML(t) {
  const today = todayISO();
  const c = t.clientId ? getClient(t.clientId) : null;
  const type = TASK_TYPES[t.type] || TASK_TYPES.other;
  const overdue = !t.done && t.dueDate < today;
  const isToday = t.dueDate === today;
  const prioLabel = t.priority === 'high' ? 'Wysoki priorytet' : t.priority === 'medium' ? 'Średni priorytet' : 'Niski priorytet';

  return `
    <li class="task-row ${t.done ? 'is-done' : ''}" data-task-id="${t.id}">
      <button type="button" class="task-check" data-act="toggle" data-id="${t.id}" aria-pressed="${t.done}" aria-label="${t.done ? 'Przywróć zadanie' : 'Oznacz jako wykonane'}: ${escapeHtml(t.title)}">${icon('check')}</button>
      <div class="task-row__body">
        <div class="task-row__title">
          <span class="priority-flag priority-${escapeHtml(t.priority)}" title="${prioLabel}" style="margin-right:7px"></span>
          ${escapeHtml(t.title)}
        </div>
        <div class="task-row__meta">
          <span class="badge ${overdue ? 'badge--danger' : isToday && !t.done ? 'badge--warning' : t.done ? 'badge--success' : 'badge--outline'}" style="min-height:20px;font-size:10.5px">
            ${overdue ? icon('alert') : ''}
            ${t.done ? 'Wykonane' : overdue ? `Po terminie: ${escapeHtml(formatDateShort(t.dueDate))}` : isToday ? 'Dziś' : escapeHtml(formatDateShort(t.dueDate))}${t.dueTime ? ` · ${escapeHtml(t.dueTime)}` : ''}
          </span>
          <span>${icon(type.icon, 'icon icon--sm')} ${escapeHtml(type.label)}</span>
          ${c ? `<button type="button" class="text-accent strong" style="background:none;border:0;padding:0;font:inherit;font-size:11.5px" data-act="client" data-id="${c.id}">${escapeHtml(c.name)}</button>` : ''}
        </div>
        ${t.notes ? `<p class="small muted" style="margin-top:5px">${escapeHtml(t.notes)}</p>` : ''}
      </div>
      <div class="btn-row no-print" style="flex-wrap:nowrap;gap:4px">
        ${!t.done && t.type === 'call' && c?.phone ? `<a class="icon-btn icon-btn--bordered" style="width:34px;height:34px" href="${escapeHtml(telHref(c.phone))}" aria-label="Zadzwoń do ${escapeHtml(c.name)}">${icon('phone', 'icon icon--sm')}</a>` : ''}
        <button type="button" class="icon-btn" style="width:34px;height:34px" data-act="edit" data-id="${t.id}" aria-label="Edytuj zadanie">${icon('edit', 'icon icon--sm')}</button>
      </div>
    </li>`;
}

function renderList(root) {
  const buckets = getTaskBuckets();
  const nq = normalizeSearch(ui.q);
  const matchesQ = (t) => {
    if (!nq) return true;
    const c = t.clientId ? getClient(t.clientId) : null;
    return normalizeSearch([t.title, t.notes || '', c?.name || ''].join(' ')).includes(nq);
  };
  const prioWeight = { high: 0, medium: 1, low: 2 };
  const byDate = (a, b) => a.dueDate.localeCompare(b.dueDate)
    || (a.dueTime || '23:59').localeCompare(b.dueTime || '23:59')
    || (prioWeight[a.priority] - prioWeight[b.priority]);

  root.querySelectorAll('[data-tab]').forEach((b) => {
    b.setAttribute('aria-selected', String(b.dataset.tab === ui.tab));
    const countEl = b.querySelector('.count');
    if (!countEl) return;
    const tab = b.dataset.tab;
    countEl.textContent = tab === 'urgent' ? buckets.urgentCount
      : tab === 'upcoming' ? buckets.upcoming.length
        : tab === 'all' ? buckets.open.length : buckets.done.length;
  });

  const container = root.querySelector('#tasks-groups');
  let groups = [];
  if (ui.tab === 'urgent') {
    groups = [
      { title: 'Po terminie', tone: 'danger', items: buckets.overdue.filter(matchesQ).sort(byDate) },
      { title: 'Na dziś', tone: 'warning', items: buckets.today.filter(matchesQ).sort(byDate) },
    ];
  } else if (ui.tab === 'upcoming') {
    const today = todayISO();
    groups = [
      { title: 'Nadchodzące follow-upy', tone: 'accent', items: buckets.upcoming.filter(matchesQ).sort(byDate) },
    ];
  } else if (ui.tab === 'all') {
    groups = [
      { title: 'Po terminie', tone: 'danger', items: buckets.overdue.filter(matchesQ).sort(byDate) },
      { title: 'Na dziś', tone: 'warning', items: buckets.today.filter(matchesQ).sort(byDate) },
      { title: 'Nadchodzące', tone: 'accent', items: buckets.upcoming.filter(matchesQ).sort(byDate) },
    ];
  } else {
    groups = [{
      title: 'Wykonane zadania',
      tone: 'success',
      items: buckets.done.filter(matchesQ).sort((a, b) => (b.doneAt || '').localeCompare(a.doneAt || '')).slice(0, 80),
    }];
  }

  const nonEmpty = groups.filter((g) => g.items.length);
  if (!nonEmpty.length) {
    container.innerHTML = `
      <div class="card empty-state" style="padding:44px 20px">
        <div class="empty-state__icon">${icon(ui.tab === 'done' ? 'tasks' : 'check')}</div>
        <strong>${nq ? 'Brak pasujących zadań' : ui.tab === 'done' ? 'Brak wykonanych zadań' : 'Czysto! Brak zadań w tej grupie'}</strong>
        <p>${nq ? 'Spróbuj innej frazy wyszukiwania.' : 'Dodaj follow-up powyżej albo przy zakończeniu wizyty.'}</p>
      </div>`;
    return;
  }

  container.innerHTML = nonEmpty.map((g) => `
    <section class="card" aria-label="${escapeHtml(g.title)}">
      <div class="card__head" style="padding-bottom:10px">
        <h2 class="card__title" style="font-size:14px">
          <span class="dot" style="color:var(--${g.tone === 'accent' ? 'accent' : g.tone})"></span>
          ${escapeHtml(g.title)}
          <span class="badge">${g.items.length}</span>
        </h2>
      </div>
      <ul>${g.items.map(taskRowHTML).join('')}</ul>
    </section>`).join('');
}

export function renderTasks(root) {
  root.innerHTML = `
    <div class="view-enter view-stack">
      <section class="card" aria-label="Szybkie dodanie zadania" style="padding:14px 16px">
        <form id="quick-task-form" style="display:flex;flex-wrap:wrap;gap:8px;align-items:center" novalidate>
          <div style="flex:1 1 240px;min-width:0">
            <label class="sr-only" for="qt-title">Treść zadania lub follow-upu</label>
            <input class="input" id="qt-title" name="title" required maxlength="160" placeholder="Szybki follow-up, np. „Oddzwonić do Mestwin w sprawie nakładu”…">
          </div>
          <label class="sr-only" for="qt-client">Klient</label>
          <select class="select" id="qt-client" name="clientId" style="width:auto;max-width:220px;flex:0 1 200px">
            <option value="">Bez klienta</option>
            ${[...getState().clients].sort((a, b) => a.name.localeCompare(b.name, 'pl')).map((c) => `<option value="${c.id}">${escapeHtml(c.name)}</option>`).join('')}
          </select>
          <label class="sr-only" for="qt-type">Rodzaj</label>
          <select class="select" id="qt-type" name="type" style="width:auto">
            ${Object.entries(TASK_TYPES).map(([k, v]) => `<option value="${k}">${v.label}</option>`).join('')}
          </select>
          <label class="sr-only" for="qt-date">Termin</label>
          <input class="input" type="date" id="qt-date" name="dueDate" required value="${todayISO()}" style="width:auto">
          <button type="submit" class="btn btn--primary">${icon('plus')} Dodaj</button>
          <button type="button" class="btn btn--secondary" data-act="full-form" title="Otwórz pełny formularz z priorytetem i notatką">Więcej opcji</button>
        </form>
        <p class="field__error" id="qt-error" aria-live="polite" style="margin-top:4px"></p>
      </section>

      <div class="view-toolbar">
        <div class="segmented" role="tablist" aria-label="Filtr zadań">
          <button type="button" role="tab" data-tab="urgent" aria-selected="true">Pilne <span class="count">0</span></button>
          <button type="button" role="tab" data-tab="upcoming" aria-selected="false">Nadchodzące <span class="count">0</span></button>
          <button type="button" role="tab" data-tab="all" aria-selected="false">Wszystkie otwarte <span class="count">0</span></button>
          <button type="button" role="tab" data-tab="done" aria-selected="false">Wykonane <span class="count">0</span></button>
        </div>
        <div class="search-input-wrap" style="min-width:200px;flex:0 1 280px">
          ${icon('search')}
          <input type="search" class="input" id="tasks-search" placeholder="Szukaj zadania lub klienta…" value="${escapeHtml(ui.q)}" aria-label="Szukaj w zadaniach">
        </div>
      </div>

      <div id="tasks-groups" class="view-stack" style="gap:14px"></div>
    </div>`;

  renderList(root);

  const quickForm = root.querySelector('#quick-task-form');
  quickForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const title = quickForm.elements.title.value.trim();
    const dueDate = quickForm.elements.dueDate.value;
    const err = root.querySelector('#qt-error');
    if (!title || !dueDate) {
      err.textContent = !title ? 'Wpisz treść zadania.' : 'Wybierz termin zadania.';
      return;
    }
    err.textContent = '';
    saveTask({
      title,
      clientId: quickForm.elements.clientId.value || null,
      type: quickForm.elements.type.value,
      dueDate,
      priority: 'medium',
    });
    quickForm.elements.title.value = '';
    showToast('Dodano follow-up.');
  });

  const search = root.querySelector('#tasks-search');
  search.addEventListener('input', debounce(() => {
    ui.q = search.value;
    renderList(root);
  }, 120));

  root.onclick = (e) => {
    const tabBtn = e.target.closest('[data-tab]');
    if (tabBtn) {
      ui.tab = tabBtn.dataset.tab;
      renderList(root);
      return;
    }
    const btn = e.target.closest('[data-act]');
    if (!btn) return;
    const { act, id } = btn.dataset;
    if (act === 'toggle') {
      toggleTask(id);
      const t = getState().tasks.find((x) => x.id === id);
      if (t?.done) showToast('Zadanie oznaczone jako wykonane.');
    } else if (act === 'edit') {
      openTaskForm(id);
    } else if (act === 'client') {
      openClientDetail(id);
    } else if (act === 'full-form') {
      openTaskForm(null, {
        title: quickForm.elements.title.value.trim(),
        clientId: quickForm.elements.clientId.value || undefined,
        type: quickForm.elements.type.value,
        dueDate: quickForm.elements.dueDate.value,
      });
    }
  };
}

export function refreshTasks(root) {
  renderList(root);
}
