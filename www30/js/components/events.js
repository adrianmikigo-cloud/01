/**
 * BETBOARD — Live Events Component
 * Wydazenia sportowe, filtrowanie, wygląd live
 */

(function() {
  'use strict';

  const demoEvents = window.demoEvents || [];
  const siteConfig = window.siteConfig || {};
  const sports = siteConfig.sports || [];

  // State
  let currentSportFilter = 'all';

  // DOM refs
  const eventsGrid = document.getElementById('eventsGrid');
  const sportFilters = document.getElementById('sportFilters');

  // --- Helper functions ---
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

  function getSportName(sportId) {
    const sport = sports.find(function(s) { return s.id === sportId; });
    return sport ? sport.name : sportId;
  }

  function getLeagueName(leagueRaw) {
    return leagueRaw || '—';
  }

  function formatDateTime(dateStr) {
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

  function getStatusStatus(status) {
    switch (status) {
      case 'live':
        return 'trwa'; break;
      case 'finished':
        return 'zakončzone'; break;
      default:
        return 'zaplanowane';
    }
  }

  function getOddsHtml(odds) {
    if (!odds) return '';

    const items = [];

    if (odds['1x2']) {
      items.push('<span class="event-card__oddsGroup">' +
        '<span class="event-card__oddsLabel">1X2</span>' +
        '<span class="event-card__oddsValue">' + (odds['1x2'].home || 0).toFixed(2) + '</span>' +
        '<span style="color:var(--text-faint);font-size:var(--text-sm);">·</span>' +
        '<span class="event-card__oddsValue">' + (odds['1x2'].draw || 0).toFixed(2) + '</span>' +
        '<span style="color:var(--text-faint);font-size:var(--text-sm);">·</span>' +
        '<span class="event-card__oddsValue">' + (odds['1x2'].away || 0).toFixed(2) + '</span>' +
        '</span>');
    }

    if (odds['over_under']) {
      const overKey = Object.keys(odds['over_under']).find(function(k) { return k.startsWith('over'); });
      const underKey = Object.keys(odds['over_under']).find(function(k) { return k.startsWith('under'); });
      if (overKey || underKey) {
        items.push('<span class="event-card__oddsGroup">' +
          '<span class="event-card__oddsLabel">O/U</span>' +
          (overKey ? '<span class="event-card__oddsValue">' + odds['over_under'][overKey].toFixed(2) + '</span>' : '') +
          (underKey ? '<span class="event-card__oddsValue">' + odds['over_under'][underKey].toFixed(2) + '</span>' : '') +
          '</span>');
      }
    }

    if (odds['both_teams']) {
      items.push('<span class="event-card__oddsGroup">' +
        '<span class="event-card__oddsLabel">BTTS</span>' +
        '<span class="event-card__oddsValue">' + (odds['both_teams'].yes || 0).toFixed(2) + '</span>' +
        '</span>');
    }

    return items.join('');
  }

  // --- Render event card ---
  function renderEventCard(event) {
    const statusClass = event.status === 'live' ? 'live' :
      event.status === 'finished' ? 'finished' : 'scheduled';
    const statusLabel = getStatusStatus(event.status);
    const scores = event.scores || null;

    // Format scores
    let scoreHtml = '';
    if (scores) {
      const homeScore = typeof scores.home === 'number' ? scores.home : 0;
      const awayScore = typeof scores.away === 'number' ? scores.away : 0;
      scoreHtml = `
        <div class="event-card__score home">${homeScore}</div>
        <div class="event-card__vs">VS</div>
        <div class="event-card__score away">${awayScore}</div>
      `;
    } else if (event.status === 'scheduled') {
      scoreHtml = `
        <div style="width:100%;text-align:center;font-size:var(--text-sm);color:var(--text-faint);padding:16px 0;">
          ${formatDateTime(event.date)}
        </div>
      `;
    }

    // Result display for finished events
    let resultHtml = '';
    if (event.status === 'finished' && event.result) {
      const homeResult = event.result.home || scores ? (scores && typeof scores.home === 'number' ? scores.home : 0) : 0;
      const awayResult = event.result.away || scores ? (scores && typeof scores.away === 'number' ? scores.away : 0) : 0;
    }

    // Build market labels
    const marketLabels = [];
    if (event.odds) {
      if (event.odds['1x2']) marketLabels.push('1X2');
      if (event.odds['over_under']) marketLabels.push('O/U');
      if (event.odds['both_teams']) marketLabels.push('BTTS');
    }
    const marketsHtml = marketLabels.length ?
      '<div style="display:flex;flex-wrap:wrap;gap:8px;margin-bottom:12px;">' +
      marketLabels.map(function(label) {
        return '<span class="badge badge-default">' + label + '</span>';
      }).join('') +
      '</div>' : '';

    return `
      <article class="event-card reveal" data-sport="${event.sport}">
        <header class="event-card__header">
          <div class="event-card__info">
            <span class="event-card__sport" data-sport="${event.sport}">
              <span class="icon">${getSportIcon(event.sport)}</span>
              ${getSportName(event.sport)}
            </span>
            <span class="event-card__league">${getLeagueName(event.league)}</span>
          </div>
          <span class="event-card__status" data-status="${statusClass}">
            ${statusLabel}
          </span>
        </header>

        <div class="event-card__body">
          ${marketsHtml}

          <div class="event-card__teams">
            <div class="event-card__team">
              <div class="event-card__teamName home">${event.homeTeam}</div>
              ${scoreHtml}
            </div>
            <div class="event-card__vs">VS</div>
            <div class="event-card__team">
              <div class="event-card__teamName away">${event.awayTeam}</div>
              ${scores ? '' : (event.status === 'scheduled' ? '' : '<div style="width:100%;text-align:center;font-size:var(--text-sm);color:var(--text-faint);padding:16px 0;">—</div>')}
            </div>
          </div>

          ${event.odds ? `
            <div class="event-card__odds">
              ${getOddsHtml(event.odds)}
            </div>
          ` : ''}

          ${event.status === 'finished' && event.result ? `
            <div style="margin-top:16px;padding-top:16px;border-top:1px solid var(--border);display:flex;align-items:center;justify-content:center;gap:8px;">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="width:16px;height:16px;color:var(--text-muted);">
                <polyline points="20 6 9 17 4 12"/>
              </svg>
              <span style="font-size:var(--text-sm);color:var(--text-muted);text-transform:uppercase;letter-spacing:0.04em;">
                Wynik: ${homeResult ? homeResult : '?'} — ${awayResult ? awayResult : '?'}
              </span>
            </div>
          ` : ''}
        </div>
      </article>
    `;
  }

  // --- Filter and render ---
  function filterAndRender() {
    let filtered = demoEvents.slice();

    if (currentSportFilter !== 'all') {
      filtered = filtered.filter(function(event) {
        return event.sport === currentSportFilter;
      });
    }

    // Sort: live first, then by date
    filtered.sort(function(a, b) {
      if (a.status === 'live' && b.status !== 'live') return -1;
      if (a.status !== 'live' && b.status === 'live') return 1;
      return new Date(b.date) - new Date(a.date);
    });

    if (eventsGrid) {
      if (filtered.length === 0) {
        eventsGrid.innerHTML = `
          <div class="empty-state" style="grid-column:1/-1;">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <circle cx="12" cy="12" r="10"/>
              <line x1="12" y1="8" x2="12" y2="12"/>
              <line x1="12" y1="16" x2="12.01" y2="16"/>
            </svg>
            <h4 class="empty-state-title">Brak wydarzeń</h4>
            <p class="empty-state-text">Nie znaleziono wydarzeń dla wybranego sportu.</p>
          </div>
        `;
        return;
      }

      eventsGrid.innerHTML = filtered.map(function(event) {
        return renderEventCard(event);
      }).join('');
    }
  }

  // --- Initialize ---
  function init() {
    // Sport filters
    if (sportFilters) {
      sportFilters.addEventListener('click', function(e) {
        const btn = e.target.closest('.filter-pill');
        if (!btn) return;

        sportFilters.querySelectorAll('.filter-pill').forEach(function(b) {
          b.classList.remove('active');
        });
        btn.classList.add('active');

        currentSportFilter = btn.getAttribute('data-sport') || 'all';
        filterAndRender();
      });
    }

    // Initial render
    filterAndRender();

    // Re-trigger reveals
    setTimeout(function() {
      const observer = new IntersectionObserver(function(entries, obs) {
        entries.forEach(function(entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            obs.unobserve(entry.target);
          }
        });
      }, { threshold: 0.1 });

      if (eventsGrid) {
        eventsGrid.querySelectorAll('.event-card.reveal').forEach(function(el) {
          observer.observe(el);
        });
      }
    }, 100);
  }

  // Export
  window.EventsComponent = {
    init: init,
    setSportFilter: function(sport) {
      currentSportFilter = sport;
      filterAndRender();
    }
  };

  document.addEventListener('DOMContentLoaded', init);
})();
