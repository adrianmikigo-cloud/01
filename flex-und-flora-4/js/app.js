// Main application shell & hash router for Deutsch 4 · Lernstudio (Flex & Flora 4 DE↔PL)

import { icons, escapeHtml } from './core/icons.js';
import {
  getState,
  subscribe,
  updateSettings,
  recordUnitComplete,
  recordDiktatComplete,
  recordDiagnose,
} from './core/store.js';
import { stopSpeaking } from './core/speech.js';
import { SPRACHE_UNITS } from './data/sprache.js';
import { SCHREIBEN_UNITS, DIKTAT_ITEMS } from './data/schreiben.js';
import { MATHE_UNITS } from './data/mathe.js';
import { renderHome } from './views/home.js';
import { renderHeftView, getUnitsForHeft } from './views/heft.js';
import { mountExerciseSession } from './views/exercise.js';
import { mountLesenView } from './views/lesen.js';
import { mountTexteView } from './views/texte.js';
import { mountMatheView } from './views/mathe.js';
import { mountFiszkiView } from './views/fiszki.js';
import { mountPortfolioView } from './views/portfolio.js';

const mainEl = document.getElementById('mainContent');
const headerStarsEl = document.getElementById('headerStars');
const toastStackEl = document.getElementById('toastStack');
const modalRootEl = document.getElementById('modalRoot');
const confettiLayerEl = document.getElementById('confettiLayer');
const btnFontToggle = document.getElementById('btnFontToggle');
const btnSoundToggle = document.getElementById('btnSoundToggle');

let cleanupView = null;
const heftUiState = {
  sprache: { niveau: 'all', rule: null },
  schreiben: { niveau: 'all', rule: null },
};

function shuffle(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function showToast(message, variant = '') {
  const el = document.createElement('div');
  el.className = `toast ${variant ? `toast--${variant}` : ''}`;
  el.textContent = message;
  toastStackEl.appendChild(el);
  setTimeout(() => {
    el.style.opacity = '0';
    el.style.transition = 'opacity 0.25s ease';
    setTimeout(() => el.remove(), 260);
  }, 3000);
}

function burstConfetti() {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const colors = ['#2463d1', '#cf4336', '#1c8556', '#e5a400', '#6d3fd1', '#f59e0b'];
  for (let i = 0; i < 36; i++) {
    const piece = document.createElement('span');
    piece.className = 'confetti-piece';
    piece.style.left = `${Math.random() * 100}%`;
    piece.style.background = colors[i % colors.length];
    piece.style.animationDelay = `${Math.random() * 0.35}s`;
    piece.style.width = `${7 + Math.random() * 6}px`;
    piece.style.height = `${10 + Math.random() * 7}px`;
    confettiLayerEl.appendChild(piece);
    setTimeout(() => piece.remove(), 2400);
  }
}

function openConfirmModal({ title, body, confirmLabel = 'OK', onOk }) {
  modalRootEl.innerHTML = `
    <div class="modal-dialog" role="dialog" aria-modal="true" aria-labelledby="modalTitle">
      <h2 id="modalTitle">${escapeHtml(title)}</h2>
      <p class="muted mt-1">${escapeHtml(body)}</p>
      <div class="row mt-3" style="justify-content:flex-end">
        <button type="button" class="btn btn--secondary btn--sm" id="modalCancel">Anuluj</button>
        <button type="button" class="btn btn--danger btn--sm" id="modalConfirm">${escapeHtml(confirmLabel)}</button>
      </div>
    </div>
  `;
  modalRootEl.hidden = false;
  const close = () => {
    modalRootEl.hidden = true;
    modalRootEl.innerHTML = '';
  };
  modalRootEl.querySelector('#modalCancel').addEventListener('click', close);
  modalRootEl.querySelector('#modalConfirm').addEventListener('click', () => {
    close();
    onOk?.();
  });
  modalRootEl.addEventListener(
    'click',
    (e) => {
      if (e.target === modalRootEl) close();
    },
    { once: true }
  );
}

function syncChrome(st = getState()) {
  document.documentElement.dataset.langMode = st.settings.langMode;
  document.documentElement.dataset.fontSize = st.settings.fontSize;
  headerStarsEl.textContent = String(st.stats.stars || 0);

  document.querySelectorAll('[data-action="set-lang"]').forEach((btn) => {
    const active = btn.dataset.value === st.settings.langMode;
    btn.classList.toggle('is-active', active);
    btn.setAttribute('aria-pressed', String(active));
  });

  btnFontToggle.classList.toggle('is-active', st.settings.fontSize === 'large');
  btnFontToggle.setAttribute('aria-pressed', String(st.settings.fontSize === 'large'));

  btnSoundToggle.innerHTML = st.settings.soundOn ? icons.speaker(18) : icons.speakerOff(18);
  btnSoundToggle.classList.toggle('is-active', st.settings.soundOn);
  btnSoundToggle.setAttribute('aria-pressed', String(st.settings.soundOn));
}

function setActiveNav(navKey) {
  document.querySelectorAll('[data-nav]').forEach((el) => {
    el.classList.toggle('is-active', el.dataset.nav === navKey);
  });
}

function unmountCurrent() {
  stopSpeaking();
  if (cleanupView) {
    cleanupView();
    cleanupView = null;
  }
}

function startQuickRound() {
  unmountCurrent();
  setActiveNav('home');
  const pool = [
    ...SPRACHE_UNITS.flatMap((u) => u.exercises.map((e) => ({ ...e, heft: 'sprache', unitTitle: u.titleDe }))),
    ...SCHREIBEN_UNITS.flatMap((u) => u.exercises.map((e) => ({ ...e, heft: 'schreiben', unitTitle: u.titleDe }))),
    ...MATHE_UNITS.flatMap((u) => u.exercises.map((e) => ({ ...e, heft: 'mathe', unitTitle: u.titleDe }))),
  ];
  const picked = shuffle(pool).slice(0, 5);
  cleanupView = mountExerciseSession(mainEl, {
    heft: 'sprache',
    titleDe: 'Szybka runda · Schnell-Mix',
    titlePl: '5 losowych zadań (Deutsch & Mathe)',
    items: picked,
    backHash: '#home',
    backLabel: 'Start',
    onToast: showToast,
    onConfetti: burstConfetti,
    onFinish: ({ correct, total }) =>
      `<p class="small mt-2" style="color:var(--ok);font-weight:800">+${correct} ★ zdobytych w tej rundzie! (${correct}/${total})</p>`,
  });
  window.scrollTo({ top: 0, behavior: 'auto' });
}

function startDiagnoseSession({ scope = 'all', niveau = 'all', count = 8 }) {
  unmountCurrent();
  setActiveNav('portfolio');
  const units =
    scope === 'sprache'
      ? SPRACHE_UNITS
      : scope === 'schreiben'
        ? SCHREIBEN_UNITS
        : scope === 'mathe'
          ? MATHE_UNITS
          : scope === 'deutsch'
            ? [...SPRACHE_UNITS, ...SCHREIBEN_UNITS]
            : [...SPRACHE_UNITS, ...SCHREIBEN_UNITS, ...MATHE_UNITS];

  let pool = units.flatMap((u) =>
    u.exercises.map((e) => ({ ...e, heft: u.heft || 'mathe', unitId: u.id, unitTitle: u.titleDe, unitPl: u.titlePl }))
  );
  if (niveau !== 'all') {
    pool = pool.filter((e) => e.niveau === Number(niveau));
  }
  const items = shuffle(pool).slice(0, Math.min(count, pool.length));
  const scopeLabel = {
    all: 'Deutsch + Mathe',
    deutsch: 'Deutsch 4',
    mathe: 'Mathematik 4',
    sprache: 'Sprache 4',
    schreiben: 'Schreiben 4',
  }[scope] || 'Deutsch + Mathe';
  const label = `${scopeLabel} · ${niveau === 'all' ? 'I–III' : 'Niveau ' + niveau}`;

  cleanupView = mountExerciseSession(mainEl, {
    heft: scope === 'schreiben' ? 'schreiben' : scope === 'mathe' ? 'mathe' : 'sprache',
    titleDe: 'Stoppschild: Diagnose-Check',
    titlePl: label,
    items,
    backHash: '#portfolio/diagnose',
    backLabel: 'Diagnose',
    onToast: showToast,
    onConfetti: burstConfetti,
    onFinish: ({ correct, total, pct, results }) => {
      recordDiagnose({ label, correct, total, pct });
      // Find missed units to give personalized Flex & Flora / Flo recommendation!
      const missedMap = new Map();
      results
        .filter((r) => !r.ok)
        .forEach((r) => {
          missedMap.set(r.item.unitId, { title: r.item.unitTitle, heft: r.item.heft });
        });
      const recs = [...missedMap.values()];
      if (!recs.length) {
        return `<div class="feedback feedback--ok mt-2"><strong>🎉 Keine Lücken gefunden!</strong> Alle getesteten Themen sitzen sicher. Bonus: +6 ★!</div>`;
      }
      return `
        <div class="mt-2" style="text-align:left;background:var(--bg-warm);border:1.5px solid var(--border);border-radius:var(--r-md);padding:0.95rem">
          <strong>📌 Empfehlung · Warto powtórzyć:</strong>
          <ul style="margin:0.45rem 0 0;padding-left:1.2rem">
            ${recs
              .map((r) => {
                const href = r.heft === 'mathe' ? '#mathe' : `#heft/${r.heft}`;
                const col = r.heft === 'mathe' ? 'var(--mathe-dark)' : 'var(--sprache-dark)';
                return `<li><a href="${href}" style="text-decoration:underline;font-weight:700;color:${col}">${escapeHtml(r.title)}</a></li>`;
              })
              .join('')}
          </ul>
        </div>
      `;
    },
  });
  window.scrollTo({ top: 0, behavior: 'auto' });
}

function openHeft(heftId) {
  setActiveNav(heftId);
  const ui = heftUiState[heftId];
  const draw = () => {
    renderHeftView(mainEl, heftId, {
      niveauFilter: ui.niveau,
      openRuleId: ui.rule,
      onFilter: (v) => {
        ui.niveau = v;
        draw();
      },
      onToggleRule: (id) => {
        ui.rule = ui.rule === id ? null : id;
        draw();
      },
      onStartUnit: (unitId) => {
        const units = getUnitsForHeft(heftId);
        if (unitId === '__MIX__') {
          const pool = units.flatMap((u) => u.exercises.map((e) => ({ ...e, heft: heftId })));
          unmountCurrent();
          cleanupView = mountExerciseSession(mainEl, {
            heft: heftId,
            titleDe: `${heftId === 'sprache' ? 'Sprache untersuchen' : 'Richtig schreiben'} · Mix`,
            titlePl: '6 mieszanych zadań z całego zeszytu',
            items: shuffle(pool).slice(0, 6),
            backHash: `#heft/${heftId}`,
            backLabel: 'Heft',
            onToast: showToast,
            onConfetti: burstConfetti,
          });
          window.scrollTo({ top: 0, behavior: 'auto' });
          return;
        }
        const unit = units.find((u) => u.id === unitId);
        if (!unit) return;
        const filtered =
          ui.niveau === 'all' ? unit.exercises : unit.exercises.filter((e) => e.niveau === Number(ui.niveau));
        unmountCurrent();
        cleanupView = mountExerciseSession(mainEl, {
          heft: heftId,
          titleDe: `${unit.code}: ${unit.titleDe}`,
          titlePl: unit.titlePl,
          items: filtered.map((e) => ({ ...e, heft: heftId })),
          backHash: `#heft/${heftId}`,
          backLabel: 'Zurück zum Heft',
          onToast: showToast,
          onConfetti: burstConfetti,
          onFinish: ({ correct, total }) => {
            const res = recordUnitComplete(unit.id, correct, total);
            return res.bonus > 0
              ? `<p class="small mt-2" style="color:#825a00;font-weight:800">⭐ Nowy rekord! Bonus: +${res.bonus} ★!</p>`
              : `<p class="small muted mt-2">Wynik zapisany w zeszycie i portfolio.</p>`;
          },
        });
        window.scrollTo({ top: 0, behavior: 'auto' });
      },
      onToast: showToast,
    });
  };
  draw();
}

function openDiktat(levelParam) {
  setActiveNav('schreiben');
  const lvl = ['1', '2', '3'].includes(levelParam) ? Number(levelParam) : null;
  const items = (lvl ? DIKTAT_ITEMS.filter((d) => d.niveau === lvl) : shuffle(DIKTAT_ITEMS).slice(0, 6)).map((d) => ({
    ...d,
    type: 'diktat',
    heft: 'schreiben',
  }));
  const lvlLabel = lvl === 1 ? 'Niveau I · Słowa' : lvl === 2 ? 'Niveau II · Trudne słowa' : lvl === 3 ? 'Niveau III · Zdania' : 'Gemischt (6)';
  cleanupView = mountExerciseSession(mainEl, {
    heft: 'schreiben',
    titleDe: 'Hör-Diktat (Deutsch 4)',
    titlePl: lvlLabel,
    items,
    backHash: '#heft/schreiben',
    backLabel: 'Richtig schreiben',
    onToast: showToast,
    onConfetti: burstConfetti,
    autoSpeakDiktat: true,
    onFinish: ({ correct, total }) => {
      const res = recordDiktatComplete(correct, total);
      return `<p class="small mt-2" style="color:var(--ok);font-weight:800">🎧 Dyktando ukończone!${res.bonus ? ` Bonus: +${res.bonus} ★!` : ''}</p>`;
    },
  });
}

function openMathe(sub) {
  setActiveNav('mathe');
  const initialTab = ['blitz', 'tafel', 'einheiten'].includes(sub) ? sub : 'themen';
  cleanupView = mountMatheView(mainEl, {
    initialTab,
    onToast: showToast,
    onConfetti: burstConfetti,
    onStartUnit: (unitId, niveauFilter = 'all') => {
      if (unitId === '__MIX__') {
        let pool = MATHE_UNITS.flatMap((u) => u.exercises.map((e) => ({ ...e, heft: 'mathe' })));
        if (niveauFilter !== 'all') pool = pool.filter((e) => e.niveau === Number(niveauFilter));
        unmountCurrent();
        cleanupView = mountExerciseSession(mainEl, {
          heft: 'mathe',
          titleDe: 'Mathematik 4 · Mix',
          titlePl: '6 mieszanych zadań z matematyki',
          items: shuffle(pool).slice(0, 6),
          backHash: '#mathe',
          backLabel: 'Mathe 4',
          onToast: showToast,
          onConfetti: burstConfetti,
        });
        window.scrollTo({ top: 0, behavior: 'auto' });
        return;
      }
      const unit = MATHE_UNITS.find((u) => u.id === unitId);
      if (!unit) return;
      const filtered =
        niveauFilter === 'all' ? unit.exercises : unit.exercises.filter((e) => e.niveau === Number(niveauFilter));
      unmountCurrent();
      cleanupView = mountExerciseSession(mainEl, {
        heft: 'mathe',
        titleDe: `${unit.code}: ${unit.titleDe}`,
        titlePl: unit.titlePl,
        items: filtered.map((e) => ({ ...e, heft: 'mathe' })),
        backHash: '#mathe',
        backLabel: 'Mathe 4',
        onToast: showToast,
        onConfetti: burstConfetti,
        onFinish: ({ correct, total }) => {
          const res = recordUnitComplete(unit.id, correct, total);
          return res.bonus > 0
            ? `<p class="small mt-2" style="color:#825a00;font-weight:800">⭐ Nowy rekord! Bonus: +${res.bonus} ★!</p>`
            : `<p class="small muted mt-2">Wynik zapisany w dziale Mathematik 4 i portfolio.</p>`;
        },
      });
      window.scrollTo({ top: 0, behavior: 'auto' });
    },
  });
}

function route() {
  unmountCurrent();
  const raw = (window.location.hash || '#home').replace(/^#/, '');
  const [section, sub] = raw.split('/');

  if (section === 'heft' && (sub === 'sprache' || sub === 'schreiben')) {
    openHeft(sub);
  } else if (section === 'diktat') {
    openDiktat(sub);
  } else if (section === 'lesen') {
    setActiveNav('lesen');
    cleanupView = mountLesenView(mainEl, { onToast: showToast, onConfetti: burstConfetti });
  } else if (section === 'texte') {
    setActiveNav('texte');
    cleanupView = mountTexteView(mainEl, { onToast: showToast, onConfetti: burstConfetti });
  } else if (section === 'mathe') {
    openMathe(sub);
  } else if (section === 'fiszki') {
    setActiveNav('fiszki');
    const mode = sub === 'faecher' ? 'faecher' : sub === 'list' || sub === 'mathe' ? 'list' : 'cards';
    const initialDeck = sub === 'mathe' ? 'mathe' : 'auftraege';
    cleanupView = mountFiszkiView(mainEl, { initialMode: mode, initialDeck, onToast: showToast });
  } else if (section === 'portfolio') {
    setActiveNav('portfolio');
    const initialTab = sub === 'diagnose' ? 'diagnose' : 'portfolio';
    cleanupView = mountPortfolioView(mainEl, {
      initialTab,
      onStartDiagnose: startDiagnoseSession,
      onToast: showToast,
      onConfirm: openConfirmModal,
    });
  } else {
    setActiveNav('home');
    mainEl.innerHTML = renderHome();
  }

  window.scrollTo({ top: 0, behavior: 'auto' });
}

// Fill mobile nav icons
document.querySelectorAll('.mobile-nav__icon[data-icon]').forEach((el) => {
  const fn = icons[el.dataset.icon];
  if (fn) el.innerHTML = fn(19);
});

// Global delegated header & peek controls
document.addEventListener('click', (e) => {
  const actionEl = e.target.closest('[data-action]');
  if (!actionEl) return;
  const act = actionEl.dataset.action;

  if (act === 'set-lang') {
    const val = actionEl.dataset.value;
    updateSettings({ langMode: val });
    showToast(val === 'bilingual' ? 'Tryb DE + PL: podpowiedzi polskie włączone.' : 'Modus „Nur DE“: kliknij „PL?”, gdy potrzebujesz tłumaczenia.');
  } else if (act === 'toggle-font') {
    const cur = getState().settings.fontSize;
    const next = cur === 'large' ? 'normal' : 'large';
    updateSettings({ fontSize: next });
    showToast(next === 'large' ? 'Powiększona czcionka i większe odstępy włączone.' : 'Standardowy rozmiar czcionki.');
  } else if (act === 'toggle-sound') {
    const next = !getState().settings.soundOn;
    updateSettings({ soundOn: next });
    showToast(next ? 'Dźwięki efektów włączone.' : 'Dźwięki efektów wyciszone.');
  } else if (act === 'peek-pl') {
    actionEl.closest('.pl-peek')?.classList.toggle('is-revealed');
  } else if (act === 'start-quick-round') {
    startQuickRound();
  }
});

// Escape closes modal
window.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && !modalRootEl.hidden) {
    modalRootEl.hidden = true;
    modalRootEl.innerHTML = '';
  }
});

subscribe(syncChrome);
syncChrome();
window.addEventListener('hashchange', route);
route();
