/**
 * BETBOARD — Tips Component
 * Wyświetlanie typów, filtrowanie, widok kafelkowy/tabelaryczny
 */

(function() {
  'use strict';

  // Import demo data
  const demoTips = window.demoTips || [];
  const demoTipsters = window.demoTipsters || [];
  const siteConfig = window.siteConfig || {};

  // State
  let currentSportFilter = 'all';
  let currentView = 'grid';
  let searchQuery = '';

  // DOM refs
  const tipsGrid = document.getElementById('tipsGrid');
  const tipsTableWrapper = document.getElementById('tipsTableWrapper');
  const tipsTableBody = document.getElementById('tipsTableBody');
  const tipsSearch = document.getElementById('tipsSearch');
  const sportFilterPills = document.getElementById('sportFilterPills');
  const viewToggle = document.querySelector('.view-toggle');
  const recentTipsGrid = document.getElementById('recentTipsGrid');

  // --- Helper functions ---
  function getTipsterById(id) {
    return demoTipsters.find(function(t) { return t.id === id; }) || null;
  }

  function getSportIcon(sportId) {
    const icons = {
      football: '⚽',
      basketball: '🏀',
      tennis: '🎾',
      hockey: '🏒',
      handball: '🏐',
      formula1: '🏎️',
      volleyball: '🏐',
      rugby: '🏉'
    };
    return icons[sportId] || '❓';
  }

  function formatDate(dateStr) {
    const date = new Date(dateStr);
    return date.toLocaleDateString('pl-PL', {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    }) + ', ' + date.toLocaleTimeString('pl-PL', {
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  function getStatusClass(status) {
    const statusMap = {
      pending: 'status-pending',
      won: 'status-won',
      lost: 'status-lost',
      void: 'status-void'
    };
    return statusMap[status] || 'status-pending';
  }

  function getStatusLabel(status) {
    const labels = {
      pending: 'Oczekujący',
      won: 'Wygrany',
      lost: 'Przegrany',
      void: 'Anulowany'
    };
    return labels[status] || 'Oczekujący';
  }

  function getBetTypeLabel(typeId, betType) {
    const labels = {
      '1x2': betType === '1x2' ? '1X2' : (betType || typeId),
      'over_under': 'Over/Under',
      'both_teams': 'Both Teams',
      'handicap': 'Handicap',
      'correct_score': 'Właściwy wynik',
      'asian_handicap': 'Azjatycki handicap',
      'h2h': 'H2H',
      'total_goals': 'Suma bramek'
    };
    return labels[typeId] || betType || typeId;
  }

  function getResultDisplay(tip) {
    if (tip.status === 'pending' || tip.status === 'void') {
      return null;
    }
    if (tip.result) {
      return tip.result;
    }
    return null;
  }

  // --- Render tips (grid view) ---
  function renderTipsGrid(tips) {
    if (!tipsGrid) return;

    if (tips.length === 0) {
      tipsGrid.innerHTML = '<div class="empty-state"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg><h4 class="empty-state-title">Brak typów</h4><p class="empty-state-text">Nie znaleziono typów spełniających kryteria wyszukiwania.</p></div>';
      return;
    }

    tipsGrid.innerHTML = tips.map(function(tip) {
      const tipster = getTipsterById(tip.tipsterId);
      const statusClass = getStatusClass(tip.status);
      const result = getResultDisplay(tip);
      const resultClass = tip.status === 'won' ? 'won' : (tip.status === 'lost' ? 'lost' : 'void');

      return `
        <article class="tip-card reveal">
          <header class="tip-card__header">
            <div class="tip-card__sport" data-sport="${tip.sport}">
              <span class="icon">${getSportIcon(tip.sport)}</span>
              ${siteConfig.sports && siteConfig.sports.find(function(s) { return s.id === tip.sport; }) ?
                siteConfig.sports.find(function(s) { return s.id === tip.sport; }).name :
                tip.sport
              }
            </div>
            ${tip.league ? `<span class="tip-card__league">${tip.league}</span>` : ''}
          </header>

          <div class="tip-card__body">
            <h3 class="tip-card__event">${tip.event}</h3>

            <div class="tip-card__market">
              <div class="tip-card__selection">
                <div class="tip-card__betType">${getBetTypeLabel(tip.betType, '')}</div>
                <div class="tip-card__selectionText">${tip.selection}</div>
              </div>
              <div class="tip-card__odds">${tip.odds.toFixed(2)}</div>
            </div>
          </div>

          <footer class="tip-card__footer">
            <div class="tip-card__meta">
              <span class="tip-card__date">${formatDate(tip.date)}</span>
              <span class="tip-card__stake">
                <span class="label">Stawka</span>
                ${tip.stake} PLN
              </span>
            </div>

            <div class="tip-card__status" data-status="${tip.status}">
              ${getStatusLabel(tip.status)}
              ${result ? `<div class="tip-card__result ${resultClass}">${result}</div>` : ''}
            </div>

            ${tip.commentator ? `<div class="tip-card__comment" style="width:100%;margin-top:12px;font-size:var(--text-xs);color:var(--text-muted);line-height:var(--leading-relaxed);">${tip.commentator}</div>` : ''}
            ${tip.tipsterName ? `
              <div class="tip-card__tipster">
                <div class="avatar avatar-sm">${tipster ? tipster.avatar : tip.tipsterName.slice(0,2).toUpperCase()}</div>
                <div class="tip-card__tipsterInfo">
                  <span class="tip-card__tipsterName">${tip.tipsterName}</span>
                </div>
              </div>
            ` : ''}
          </footer>
        </article>
      `;
    }).join('');

    // Re-trigger reveal animations
    setTimeout(function() {
      initScrollReveal();
    }, 100);
  }

  // --- Render tips (table view) ---
  function renderTipsTable(tips) {
    if (!tipsTableBody) return;

    if (tips.length === 0) {
      tipsTableBody.innerHTML = '<tr><td colspan="9" style="text-align:center;padding:40px;color:var(--text-muted);">Brak typów</td></tr>';
      return;
    }

    tipsTableBody.innerHTML = tips.map(function(tip) {
      const tipster = getTipsterById(tip.tipsterId);
      const statusClass = getStatusClass(tip.status);
      const sportName = siteConfig.sports && siteConfig.sports.find(function(s) { return s.id === tip.sport; }) ?
        siteConfig.sports.find(function(s) { return s.id === tip.sport; }).name :
        tip.sport;
      const sportIcon = getSportIcon(tip.sport);
      const result = getResultDisplay(tip);

      return `
        <tr>
          <td>
            <div class="sport-badge" data-sport="${tip.sport}">
              <span class="icon">${sportIcon}</span>
              ${sportName}
            </div>
          </td>
          <td class="event-cell">
            <div class="event">${tip.event}</div>
            <div class="league">${tip.league || ''}</div>
          </td>
          <td class="selection-cell">${tip.selection}</td>
          <td class="odds-cell">${tip.odds.toFixed(2)}</td>
          <td class="numeric">${tip.stake} PLN</td>
          <td class="status-cell">
            <span class="status-badge" data-status="${tip.status}">${getStatusLabel(tip.status)}</span>
          </td>
          <td>${result ? `<span class="${tip.status === 'won' ? 'text-success' : 'text-danger'}" style="font-weight:600;">${result}</span>` : '—'}</td>
          <td class="date-cell">${formatDate(tip.date)}</td>
          <td>
            <div style="display:flex;align-items:center;gap:8px;">
              <div class="avatar avatar-sm">${tipster ? tipster.avatar : tip.tipsterName.slice(0,2).toUpperCase()}</div>
              <span style="font-family:var(--font-display);font-size:var(--text-sm);font-weight:600;text-transform:uppercase;letter-spacing:0.04em;">${tip.tipsterName}</span>
            </div>
          </td>
        </tr>
      `;
    }).join('');
  }

  // --- Filter and render ---
  function filterAndRender() {
    let filtered = demoTips.slice();

    // Sport filter
    if (currentSportFilter !== 'all') {
      filtered = filtered.filter(function(tip) {
        return tip.sport === currentSportFilter;
      });
    }

    // Search filter
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase().trim();
      filtered = filtered.filter(function(tip) {
        return (
          tip.event.toLowerCase().includes(query) ||
          tip.league.toLowerCase().includes(query) ||
          tip.selection.toLowerCase().includes(query) ||
          tip.tipsterName.toLowerCase().includes(query)
        );
      });
    }

    // Sort by date descending
    filtered.sort(function(a, b) {
      return new Date(b.date) - new Date(a.date);
    });

    renderTipsGrid(filtered);
    renderTipsTable(filtered);
  }

  // --- Set view mode ---
  function setView(view) {
    currentView = view;

    if (view === 'grid') {
      tipsGrid.classList.remove('hidden');
      tipsTableWrapper.classList.add('hidden');
    } else {
      tipsGrid.classList.add('hidden');
      tipsTableWrapper.classList.remove('hidden');
    }

    // Update toggle buttons
    const buttons = viewToggle ? viewToggle.querySelectorAll('.view-btn') : [];
    buttons.forEach(function(btn) {
      btn.classList.toggle('active', btn.getAttribute('data-view') === view);
    });
  }

  // --- Initial render ---
  function init() {
    // Event listeners
    if (sportFilterPills) {
      sportFilterPills.addEventListener('click', function(e) {
        const pill = e.target.closest('.filter-pill');
        if (!pill) return;

        sportFilterPills.querySelectorAll('.filter-pill').forEach(function(p) {
          p.classList.remove('active');
        });
        pill.classList.add('active');

        currentSportFilter = pill.getAttribute('data-filter') || 'all';
        filterAndRender();
      });
    }

    if (viewToggle) {
      viewToggle.addEventListener('click', function(e) {
        const btn = e.target.closest('.view-btn');
        if (!btn) return;

        setView(btn.getAttribute('data-view') || 'grid');
      });
    }

    if (tipsSearch) {
      tipsSearch.addEventListener('input', function() {
        searchQuery = this.value;
        filterAndRender();
      });
    }

    // Initial render
    filterAndRender();
    setView('grid');

    // --- Recent tips (dashboard) ---
    if (recentTipsGrid) {
      const recentTips = demoTips.slice(0, 6);
      recentTipsGrid.innerHTML = recentTips.map(function(tip) {
        const statusClass = getStatusClass(tip.status);
        const sportName = siteConfig.sports && siteConfig.sports.find(function(s) { return s.id === tip.sport; }) ?
          siteConfig.sports.find(function(s) { return s.id === tip.sport; }).name :
          tip.sport;

        return `
          <div class="recent-tip-card">
            <div style="display:flex;align-items:center;gap:8px;margin-bottom:8px;">
              <span class="sport-badge" data-sport="${tip.sport}" style="font-size:10px;padding:4px 8px;">
                ${getSportIcon(tip.sport)} ${sportName}
              </span>
              <span class="status-badge" data-status="${tip.status}" style="font-size:10px;padding:3px 8px;">
                ${getStatusLabel(tip.status)}
              </span>
            </div>
            <h4 style="font-family:var(--font-display);font-size:var(--text-base);font-weight:600;text-transform:uppercase;letter-spacing:-0.01em;margin-bottom:4px;line-height:1.2;">${tip.event}</h4>
            <p style="font-size:var(--text-xs);color:var(--text-muted);text-transform:uppercase;letter-spacing:0.04em;">${tip.selection}</p>
            <div style="display:flex;align-items:center;gap:12px;margin-top:8px;">
              <span style="font-family:var(--font-display);font-size:var(--text-lg);font-weight:700;color:var(--green-500);letter-spacing:-0.02em;">${tip.odds.toFixed(2)}</span>
              <span style="font-size:var(--text-xs);color:var(--text-faint);">·</span>
              <span style="font-family:var(--font-mono);font-size:var(--text-sm);color:var(--text-muted);">${tip.stake} PLN</span>
            </div>
          </div>
        `;
      }).join('');
    }
  }

  // Export for testing
  window.TipsComponent = {
    init: init,
    setSportFilter: function(filter) {
      currentSportFilter = filter;
      filterAndRender();
    },
    setView: setView
  };

  // Initialize on DOM ready
  document.addEventListener('DOMContentLoaded', init);
})();
