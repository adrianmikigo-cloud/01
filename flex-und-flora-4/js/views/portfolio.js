// Stoppschild Diagnose-Check & „Das kann ich jetzt!“ Portfolio view

import { BADGES, SELF_CHECK_ITEMS } from '../data/hefte.js';
import { SPRACHE_UNITS } from '../data/sprache.js';
import { SCHREIBEN_UNITS } from '../data/schreiben.js';
import { LESEN_TEXTS } from '../data/lesen.js';
import { MATHE_UNITS } from '../data/mathe.js';
import {
  getState,
  setStudentName,
  toggleSelfCheck,
  exportProgressJson,
  importProgressJson,
  resetAllProgress,
} from '../core/store.js';
import { icons, escapeHtml, renderPlHint } from '../core/icons.js';
import { t } from '../core/i18n.js';

export function mountPortfolioView(container, { initialTab = 'portfolio', onStartDiagnose, onToast, onConfirm }) {
  let tab = initialTab; // 'portfolio' | 'diagnose'
  let diagScope = 'all'; // 'all' | 'sprache' | 'schreiben'
  let diagNiveau = 'all'; // 'all' | '1' | '2' | '3'
  let diagCount = 8;

  function render() {
    const st = getState();
    const unlockedCount = BADGES.filter((b) => b.check(st)).length;
    const spStars = SPRACHE_UNITS.reduce((s, u) => s + (st.units[u.id]?.stars || 0), 0);
    const rsStars = SCHREIBEN_UNITS.reduce((s, u) => s + (st.units[u.id]?.stars || 0), 0);
    const maStars = MATHE_UNITS.reduce((s, u) => s + (st.units[u.id]?.stars || 0), 0);
    const lsDone = LESEN_TEXTS.filter((tx) => st.reading[tx.id]?.done).length;
    const checkedSelf = SELF_CHECK_ITEMS.filter((i) => st.selfCheck[i.id]).length;
    const acc = st.stats.solvedTotal > 0 ? Math.round((st.stats.correctTotal / st.stats.solvedTotal) * 100) : 0;

    container.innerHTML = `
      <div class="container view-enter" data-heft="sprache">
        <div class="heft-banner no-print" style="background:#fffdf3;border-color:#ead590;border-left-color:var(--star)">
          <div class="row" style="gap:1rem">
            <div class="stopp-badge" aria-hidden="true">STOPP</div>
            <div>
              <a href="#home" class="heft-banner__crumb" style="color:#825a00">${icons.arrowLeft(15)} <span>${escapeHtml(t('common.backHome'))}</span></a>
              <h1 class="heft-banner__title">${escapeHtml(t('port.title'))}</h1>
              <p class="muted mt-1">
                ${t('port.desc')}
              </p>
            </div>
          </div>
          <div class="heft-banner__meta">
            <button type="button" class="btn btn--secondary btn--sm" id="btnPrintCert">${icons.print(16)} <span>${escapeHtml(t('port.print'))}</span></button>
          </div>
        </div>

        <div class="pill-tabs no-print" style="margin-bottom:1.25rem">
          <button type="button" class="pill-tab ${tab === 'diagnose' ? 'is-active' : ''}" data-ptab="diagnose">${escapeHtml(t('port.tabDiag'))}</button>
          <button type="button" class="pill-tab ${tab === 'portfolio' ? 'is-active' : ''}" data-ptab="portfolio">${escapeHtml(t('port.tabPortfolio', { N: checkedSelf, A: SELF_CHECK_ITEMS.length }))}</button>
        </div>

        ${tab === 'diagnose'
          ? `
            <div class="card p-card" style="max-width:740px;margin-inline:auto">
              <div class="row" style="gap:0.9rem">
                <div class="stopp-badge" aria-hidden="true">STOPP</div>
                <div>
                  <h2>${escapeHtml(t('port.diagH'))}</h2>
                  <p class="muted small">${escapeHtml(t('port.diagP'))}</p>
                </div>
              </div>

              <div class="stack mt-3">
                <div>
                  <div class="small" style="font-weight:800;margin-bottom:0.4rem">${escapeHtml(t('port.diagStep1'))}</div>
                  <div class="pill-tabs">
                    ${[
                      { v: 'all', l: t('port.scopeAll') },
                      { v: 'deutsch', l: t('port.scopeDe') },
                      { v: 'mathe', l: t('port.scopeMa') },
                      { v: 'sprache', l: t('port.scopeSp') },
                      { v: 'schreiben', l: t('port.scopeSc') },
                    ].map((x) => `<button type="button" class="btn btn--sm ${diagScope === x.v ? 'btn--primary' : 'btn--secondary'}" data-ds="${x.v}">${escapeHtml(x.l)}</button>`).join('')}
                  </div>
                </div>

                <div>
                  <div class="small" style="font-weight:800;margin-bottom:0.4rem">${escapeHtml(t('port.diagStep2'))}</div>
                  <div class="pill-tabs">
                    ${[
                      { v: 'all', l: t('port.nivMix') },
                      { v: '1', l: t('mathe.niv1') },
                      { v: '2', l: t('mathe.niv2') },
                      { v: '3', l: t('mathe.niv3') },
                    ].map((x) => `<button type="button" class="btn btn--sm ${diagNiveau === x.v ? 'btn--primary' : 'btn--secondary'}" data-dn="${x.v}">${escapeHtml(x.l)}</button>`).join('')}
                  </div>
                </div>

                <div>
                  <div class="small" style="font-weight:800;margin-bottom:0.4rem">${escapeHtml(t('port.diagStep3'))}</div>
                  <div class="pill-tabs">
                    ${[6, 8, 12].map((n) => `<button type="button" class="btn btn--sm ${diagCount === n ? 'btn--primary' : 'btn--secondary'}" data-dc="${n}">${escapeHtml(t('port.tasksN', { N: n }))}</button>`).join('')}
                  </div>
                </div>
              </div>

              <div class="mt-3">
                <button type="button" class="btn btn--primary btn--lg" id="btnLaunchDiag">${icons.spark(19)} <span>${escapeHtml(t('port.diagStart', { N: diagCount }))}</span></button>
              </div>

              ${st.diagnoseHistory.length
                ? `
                  <div class="mt-3">
                    <h3>${escapeHtml(t('port.lastResults'))}</h3>
                    <div class="check-list mt-1">
                      ${st.diagnoseHistory
                        .slice(0, 5)
                        .map(
                          (h) => `
                          <div class="check-item ${h.pct >= 70 ? 'is-done' : ''}" style="justify-content:space-between">
                            <span>${escapeHtml(h.date)} · ${escapeHtml(h.label)}</span>
                            <strong>${h.correct}/${h.total} (${h.pct}%)</strong>
                          </div>
                        `
                        )
                        .join('')}
                    </div>
                  </div>
                `
                : ''}
            </div>
          `
          : `
            <section class="cert-card" aria-label="${escapeHtml(t('port.certAria'))}">
              <div class="row-between">
                <div>
                  <p class="section-head__eyebrow">${escapeHtml(t('port.certEyebrow'))}</p>
                  <h2 style="font-size:1.75rem">${escapeHtml(t('port.certH'))}</h2>
                  <p class="muted small">${escapeHtml(t('port.certSub'))}</p>
                </div>
                <div class="no-print" style="min-width:210px">
                  <label class="small" style="font-weight:800" for="inpName">${escapeHtml(t('port.nameLabel'))}</label>
                  <input id="inpName" class="answer-input" style="font-size:0.96rem;padding:0.42rem 0.75rem;margin-top:0.2rem" placeholder="${escapeHtml(t('port.namePh'))}" value="${escapeHtml(st.studentName)}" />
                </div>
              </div>

              ${st.studentName ? `<p class="mt-2" style="font-family:var(--font-display);font-size:1.25rem">${escapeHtml(t('port.forName'))} <strong>${escapeHtml(st.studentName)}</strong> ⭐</p>` : ''}

              <div class="beilagen-grid mt-2">
                <div class="beilage-card" style="box-shadow:none">
                  <span class="small muted">${escapeHtml(t('port.starsCollected'))}</span>
                  <strong style="font-family:var(--font-display);font-size:1.6rem;color:#825a00">★ ${st.stats.stars}</strong>
                  <span class="small muted">${escapeHtml(t('port.accuracy', { N: st.stats.solvedTotal ? acc + '%' : '–' }))}</span>
                </div>
                <div class="beilage-card" style="box-shadow:none">
                  <span class="small muted">${escapeHtml(t('port.spracheLabel'))}</span>
                  <strong style="font-family:var(--font-display);font-size:1.6rem;color:var(--sprache)">${spStars} / ${SPRACHE_UNITS.length * 3} ★</strong>
                  <span class="small muted">${escapeHtml(t('port.book1'))}</span>
                </div>
                <div class="beilage-card" style="box-shadow:none">
                  <span class="small muted">${escapeHtml(t('port.schreibenLabel'))}</span>
                  <strong style="font-family:var(--font-display);font-size:1.6rem;color:var(--schreiben)">${rsStars} / ${SCHREIBEN_UNITS.length * 3} ★</strong>
                  <span class="small muted">${escapeHtml(t('port.diktate', { N: st.stats.diktatDone }))}</span>
                </div>
                <div class="beilage-card" style="box-shadow:none">
                  <span class="small muted">${escapeHtml(t('port.lesenLabel'))}</span>
                  <strong style="font-family:var(--font-display);font-size:1.6rem;color:var(--lesen)">${lsDone}/${LESEN_TEXTS.length} · ${st.writings.length} ✍️</strong>
                  <span class="small muted">${escapeHtml(t('port.ownTexts'))}</span>
                </div>
                <div class="beilage-card" style="box-shadow:none">
                  <span class="small muted">${escapeHtml(t('port.scopeMa'))}</span>
                  <strong style="font-family:var(--font-display);font-size:1.6rem;color:var(--mathe)">${maStars} / ${MATHE_UNITS.length * 3} ★</strong>
                  <span class="small muted">${escapeHtml(t('port.blitz', { N: st.stats.kopfrechnenDone || 0 }))}</span>
                </div>
              </div>
            </section>

            <section class="mt-3">
              <div class="section-head">
                <div>
                  <p class="section-head__eyebrow">${escapeHtml(t('port.badgesEyebrow'))}</p>
                  <h2 class="section-head__title">${escapeHtml(t('port.badgesTitle', { N: unlockedCount, A: BADGES.length }))}</h2>
                </div>
              </div>
              <div class="badges-grid">
                ${BADGES.map((b) => {
                  const ok = b.check(st);
                  return `
                    <div class="badge-tile ${ok ? 'is-unlocked' : 'is-locked'}">
                      <div class="badge-tile__emblem">${ok ? icons.portfolio(22) : '🔒'}</div>
                      <div style="font-family:var(--font-display);font-weight:700">${escapeHtml(b.titleDe)}</div>
                      <div class="small" style="font-weight:700;color:var(--ink-secondary)">${escapeHtml(b.titlePl)}</div>
                      <div class="small muted mt-1" style="font-size:0.78rem">${escapeHtml(b.descPl)}</div>
                    </div>
                  `;
                }).join('')}
              </div>
            </section>

            <section class="card p-card mt-3">
              <div class="row-between">
                <div>
                  <h2>${escapeHtml(t('port.checklistH'))}</h2>
                  <p class="small muted">${escapeHtml(t('port.checklistP'))}</p>
                </div>
                <span class="strategy-chip">${checkedSelf} / ${SELF_CHECK_ITEMS.length}</span>
              </div>
              <div class="check-list mt-2">
                ${SELF_CHECK_ITEMS.map((item) => {
                  const done = Boolean(st.selfCheck[item.id]);
                  return `
                    <label class="check-item ${done ? 'is-done' : ''}" style="cursor:pointer;align-items:flex-start" data-heft="${item.heft}">
                      <input type="checkbox" data-sc="${item.id}" ${done ? 'checked' : ''} style="margin-top:0.25rem;width:18px;height:18px;accent-color:var(--ok)" />
                      <span>
                        <strong>${escapeHtml(item.de)}</strong>
                        ${renderPlHint(item.pl)}
                      </span>
                    </label>
                  `;
                }).join('')}
              </div>
            </section>

            <section class="card p-card mt-3 no-print">
              <h3>${escapeHtml(t('port.backupH'))}</h3>
              <p class="small muted mt-1">${escapeHtml(t('port.backupP'))}</p>
              <div class="row mt-2">
                <button type="button" class="btn btn--secondary btn--sm" id="btnExportJson">${icons.download(15)} <span>${escapeHtml(t('port.exportJson'))}</span></button>
                <label class="btn btn--secondary btn--sm" style="cursor:pointer">
                  <span>${escapeHtml(t('port.importJson'))}</span>
                  <input type="file" id="inpImportJson" accept="application/json" class="sr-only" />
                </label>
                <button type="button" class="btn btn--danger btn--sm" id="btnResetAll">${icons.trash(15)} <span>${escapeHtml(t('port.reset'))}</span></button>
              </div>
            </section>
          `}
      </div>
    `;

    bind();
  }

  function bind() {
    container.querySelectorAll('[data-ptab]').forEach((b) => {
      b.addEventListener('click', () => {
        tab = b.dataset.ptab;
        render();
      });
    });

    container.querySelectorAll('[data-ds]').forEach((b) => {
      b.addEventListener('click', () => { diagScope = b.dataset.ds; render(); });
    });
    container.querySelectorAll('[data-dn]').forEach((b) => {
      b.addEventListener('click', () => { diagNiveau = b.dataset.dn; render(); });
    });
    container.querySelectorAll('[data-dc]').forEach((b) => {
      b.addEventListener('click', () => { diagCount = Number(b.dataset.dc); render(); });
    });

    container.querySelector('#btnLaunchDiag')?.addEventListener('click', () => {
      onStartDiagnose({ scope: diagScope, niveau: diagNiveau, count: diagCount });
    });

    container.querySelector('#inpName')?.addEventListener('change', (e) => {
      setStudentName(e.target.value);
      onToast?.(t('port.toastNameSaved'), 'ok');
      render();
    });

    container.querySelectorAll('[data-sc]').forEach((chk) => {
      chk.addEventListener('change', () => {
        toggleSelfCheck(chk.dataset.sc);
        render();
      });
    });

    container.querySelector('#btnPrintCert')?.addEventListener('click', () => {
      if (tab !== 'portfolio') {
        tab = 'portfolio';
        render();
      }
      setTimeout(() => window.print(), 80);
    });

    container.querySelector('#btnExportJson')?.addEventListener('click', () => {
      const blob = new Blob([exportProgressJson()], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'deutsch4-lernstudio-backup.json';
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      onToast?.(t('port.toastExported'), 'ok');
    });

    container.querySelector('#inpImportJson')?.addEventListener('change', async (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      try {
        const txt = await file.text();
        importProgressJson(txt);
        onToast?.(t('port.toastImported'), 'ok');
        render();
      } catch (err) {
        onToast?.(err.message || t('port.toastImportErr'), 'warn');
      }
    });

    container.querySelector('#btnResetAll')?.addEventListener('click', () => {
      onConfirm?.({
        title: t('modal.resetTitle'),
        body: t('modal.resetBody'),
        confirmLabel: t('modal.resetOk'),
        onOk: () => {
          resetAllProgress();
          onToast?.(t('port.toastReset'));
          render();
        },
      });
    });
  }

  render();
  return () => {};
}
