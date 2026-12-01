/**
 * BETBOARD — Odds Comparison Component
 * Porównywarka kursów bukmacherskich
 */

(function() {
  'use strict';

  const demoOddsComparison = window.demoOddsComparison || [];

  // DOM refs
  const oddsGrid = document.getElementById('oddsGrid');

  // --- Helper functions ---
  function renderOddsCard(oddsData) {
    const bookmakers = oddsData.bookmakers || [];
    const bestOdds = oddsData.bestOdds;
    const worstOdds = oddsData.worstOdds;

    // Sort bookmakers by odds (best first)
    const sortedBookmakers = bookmakers.slice().sort(function(a, b) {
      return b.odds - a.odds;
    });

    return `
      <div class="odds-card reveal">
        <div class="odds-card__header">
          <div>
            <h4 class="odds-card__event">${oddsData.event}</h4>
            <span class="odds-card__league">${oddsData.league}</span>
          </div>
          <span class="badge badge-warning">${oddsData.betType}</span>
        </div>

        <div class="odds-comparison">
          ${sortedBookmakers.map(function(bm) {
            const isBest = bm.name === bestOdds.name;
            return `
              <div class="odds-item ${isBest ? 'best' : ''}">
                <span class="odds-item__bookmaker">${bm.name}</span>
                <span class="odds-item__odds ${isBest ? 'best' : 'regular'}">${bm.odds.toFixed(2)}</span>
              </div>
            `;
          }).join('')}
        </div>

        <div style="margin-top:16px;padding-top:16px;border-top:1px solid var(--border);">
          <div style="display:flex;align-items:center;justify-content:space-between;">
            <div style="display:flex;align-items:center;gap:8px;">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="width:16px;height:16px;color:var(--green-500);">
                <polyline points="23 6 13.5 15.5 8.5 10.5 1 18"/>
                <polyline points="17 6 23 12 17 18"/>
              </svg>
              <span style="font-size:var(--text-sm);font-weight:500;">
                <strong>Najlepszy:</strong> ${bestOdds.name} (${bestOdds.odds.toFixed(2)})
              </span>
            </div>
            <div style="display:flex;align-items:center;gap:8px;">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="width:16px;height:16px;color:var(--red-500);">
                <polyline points="23 18 13.5 8.5 8.5 13.5 1 6"/>
                <polyline points="17 18 23 12 17 6"/>
              </svg>
              <span style="font-size:var(--text-sm);font-weight:500;">
                <strong>Najgorszy:</strong> ${worstOdds.name} (${worstOdds.odds.toFixed(2)})
              </span>
            </div>
          </div>
          <div style="margin-top:8px;text-align:center;">
            <span class="badge badge-info">
              Różnica: <strong>${(bestOdds.odds - worstOdds.odds).toFixed(2)}</strong>
            </span>
          </div>
        </div>
      </div>
    `;
  }

  // --- Initialize ---
  function init() {
    if (!oddsGrid) return;

    if (demoOddsComparison.length === 0) {
      oddsGrid.innerHTML = `
        <div class="empty-state" style="grid-column:1/-1;">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <circle cx="12" cy="12" r="10"/>
            <line x1="12" y1="8" x2="12" y2="12"/>
            <line x1="12" y1="16" x2="12.01" y2="16"/>
          </svg>
          <h4 class="empty-state-title">Brak danych</h4>
          <p class="empty-state-text">Brak dostępnych danych do porównania. W przyszłości możliwe będzie podłączenie prawdziwych API.</p>
        </div>
      `;
      return;
    }

    oddsGrid.innerHTML = demoOddsComparison.map(function(oddsData) {
      return renderOddsCard(oddsData);
    }).join('');

    // Re-trigger reveal animations
    setTimeout(function() {
      const observer = new IntersectionObserver(function(entries, obs) {
        entries.forEach(function(entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            obs.unobserve(entry.target);
          }
        });
      }, { threshold: 0.1 });

      oddsGrid.querySelectorAll('.odds-card.reveal').forEach(function(el) {
        observer.observe(el);
      });
    }, 100);
  }

  window.OddsComponent = {
    init: init
  };

  document.addEventListener('DOMContentLoaded', init);
})();
