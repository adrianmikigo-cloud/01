/**
 * BETBOARD — Tipsters Component
 * Rankingi, profile tipsterów, sortowanie
 */

(function() {
  'use strict';

  const demoTipsters = window.demoTipsters || [];
  const demoTips = window.demoTips || [];
  const siteConfig = window.siteConfig || {};

  // State
  let currentSort = 'roi';

  // DOM refs
  const rankingList = document.getElementById('rankingList');
  const tipstersGrid = document.getElementById('tipstersGrid');
  const rankingTabs = document.getElementById('rankingTabs');

  // --- Helper functions ---
  function getTipsterById(id) {
    return demoTipsters.find(function(t) { return t.id === id; }) || null;
  }

  function formatCurrency(value) {
    return value.toLocaleString('pl-PL', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }) + ' PLN';
  }

  function getRankBadgeClass(rank) {
    if (rank === 1) return 'top-1';
    if (rank === 2) return 'top-2';
    if (rank === 3) return 'top-3';
    return '';
  }

  function sortTipsters(sortBy) {
    const sorted = demoTipsters.slice();

    switch (sortBy) {
      case 'roi':
        sorted.sort(function(a, b) {
          return b.roi - a.roi;
        });
        break;
      case 'yield':
        sorted.sort(function(a, b) {
          return b.yield - a.yield;
        });
        break;
      case 'profit':
        sorted.sort(function(a, b) {
          return b.totalProfit - a.totalProfit;
        });
        break;
      case 'winrate':
        sorted.sort(function(a, b) {
          return b.winRate - a.winRate;
        });
        break;
      case 'volume':
        sorted.sort(function(a, b) {
          return b.totalBets - a.totalBets;
        });
        break;
      default:
        sorted.sort(function(a, b) {
          return b.roi - a.roi;
        });
    }

    return sorted;
  }

  // --- Render ranking ---
  function renderRanking() {
    if (!rankingList) return;

    const sorted = sortTipsters(currentSort);

    rankingList.innerHTML = sorted.map(function(tipster, index) {
      const rank = index + 1;
      const rankClass = getRankBadgeClass(rank);

      return `
        <div class="ranking-item">
          <div class="ranking-item__rank ${rankClass}">${rank}</div>
          <div class="ranking-item__main">
            <div class="ranking-item__name">${tipster.username}</div>
            <div class="ranking-item__spec">${tipster.specialization}</div>
          </div>
          <div class="ranking-item__stats">
            <div class="ranking-item__stat">
              <div class="ranking-item__statValue ${tipster.totalProfit > 0 ? 'up' : 'down'}">
                ${tipster.totalProfit > 0 ? '+' : ''}${formatCurrency(tipster.totalProfit)}
              </div>
              <div class="ranking-item__statLabel">Zysk</div>
            </div>
            <div class="ranking-item__stat">
              <div class="ranking-item__statValue info">${tipster.roi.toFixed(2)}%</div>
              <div class="ranking-item__statLabel">ROI</div>
            </div>
            <div class="ranking-item__stat">
              <div class="ranking-item__statValue info">${tipster.winRate.toFixed(1)}%</div>
              <div class="ranking-item__statLabel">Win Rate</div>
            </div>
            <div class="ranking-item__stat">
              <div class="ranking-item__statValue warning">${tipster.totalBets}</div>
              <div class="ranking-item__statLabel">Typów</div>
            </div>
          </div>
        </div>
      `;
    }).join('');
  }

  // --- Render tipster card ---
  function renderTipsterCard(tipster) {
    const wonPercentage = (tipster.wonBets / tipster.totalBets * 100).toFixed(1);
    const lostPercentage = (tipster.lostBets / tipster.totalBets * 100).toFixed(1);
    const voidPercentage = (tipster.voidBets / tipster.totalBets * 100).toFixed(1);

    return `
      <article class="tipster-card reveal">
        <header class="tipster-card__header">
          <div class="tipster-card__avatar">${tipster.avatar}</div>
          <div class="tipster-card__info">
            <h3 class="tipster-card__name">${tipster.username}</h3>
            <p class="tipster-card__title">${tipster.description}</p>
            <span class="tipster-card__specialization">
              ${tipster.specialization.split(',').map(function(s) {
                return '<span style="margin-right:6px;">' + s.trim() + '</span>';
              }).join('')}
            </span>
          </div>
        </header>

        <div class="tipster-card__stats">
          <div class="tipster-card__stat">
            <div class="tipster-card__statValue won">${tipster.wonBets}</div>
            <div class="tipster-card__statLabel">Wygrane</div>
          </div>
          <div class="tipster-card__stat">
            <div class="tipster-card__statValue lost">${tipster.lostBets}</div>
            <div class="tipster-card__statLabel">Przegrane</div>
          </div>
          <div class="tipster-card__stat">
            <div class="tipster-card__statValue info">${tipster.totalBets}</div>
            <div class="tipster-card__statLabel">Łącznie typów</div>
          </div>
          <div class="tipster-card__stat">
            <div class="tipster-card__statValue ${tipster.totalProfit >= 0 ? 'won' : 'lost'}">
              ${tipster.totalProfit >= 0 ? '+' : ''}${formatCurrency(tipster.totalProfit)}
            </div>
            <div class="tipster-card__statLabel">P/L</div>
          </div>
        </div>

        <div class="tipster-card__stats" style="grid-template-columns:repeat(4,1fr);">
          <div class="tipster-card__stat">
            <div class="tipster-card__statValue info">${tipster.roi.toFixed(2)}%</div>
            <div class="tipster-card__statLabel">ROI</div>
          </div>
          <div class="tipster-card__stat">
            <div class="tipster-card__statValue info">${tipster.yield.toFixed(2)}%</div>
            <div class="tipster-card__statLabel">Yield</div>
          </div>
          <div class="tipster-card__stat">
            <div class="tipster-card__statValue neutral">${tipster.avgOdds.toFixed(2)}</div>
            <div class="tipster-card__statLabel">Śr. kurs</div>
          </div>
          <div class="tipster-card__stat">
            <div class="tipster-card__statValue neutral">${wonPercentage}%</div>
            <div class="tipster-card__statLabel">Win Rate</div>
          </div>
        </div>

        <div class="tipster-card__footer">
          <div class="tipster-card__streak">
            <span class="win">✓ ${tipster.streak.currentWin}</span>
            <span style="color:var(--text-faint);">—</span>
            <span class="lose">✗ ${tipster.streak.currentLose}</span>
            <span style="margin-left:8px;font-size:var(--text-xs);color:var(--text-faint);">seria</span>
          </div>
          <div class="tipster-card__actions">
            <button class="btn btn-secondary btn-sm">Śledź</button>
            <button class="btn btn-ghost btn-sm">Profil</button>
          </div>
        </div>

        <!-- Mini chart placeholder -->
        <div style="margin-top:16px;padding-top:16px;border-top:1px solid var(--border);">
          <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:12px;">
            <span style="font-size:var(--text-xs);font-weight:500;text-transform:uppercase;letter-spacing:0.06em;color:var(--text-muted);">Mini wykres</span>
            <span style="font-size:var(--text-xs);color:var(--text-faint);">30 dni</span>
          </div>
          <div style="height:40px;background:var(--surface-2);border-radius:var(--radius-sm);overflow:hidden;display:flex;align-items:flex-end;">
            ${renderMiniSparkline(tipster.id)}
          </div>
        </div>
      </article>
    `;
  }

  // --- Simple sparkline SVG ---
  function renderMiniSparkline(tipsterId) {
    // Generate simple sparkline data based on tipster performance
    const points = 15;
    const data = [];
    let value = 50;

    for (let i = 0; i < points; i++) {
      const change = (Math.random() - 0.45) * 12;
      value = Math.max(10, Math.min(90, value + change));
      data.push(value);
    }

    const width = 200;
    const height = 40;
    const padding = 2;
    const xStep = (width - padding * 2) / (points - 1);

    let path = '';
    data.forEach(function(val, idx) {
      const x = padding + idx * xStep;
      const y = height - padding - (val / 100 * (height - padding * 2));
      path += (idx === 0 ? 'M' : 'L') + x.toFixed(1) + ' ' + y.toFixed(1) + ' ';
    });

    const color = tipsterId === 3 ? 'var(--green-500)' : 'var(--blue-500)';

    return `
      <svg viewBox="0 0 ${width} ${height}" style="width:100%;height:100%;">
        <path d="${path}" fill="none" stroke="${color}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
        <circle cx="${(width - padding)}" cy="${(height - padding - (data[data.length-1] / 100 * (height - padding * 2)))}" r="3" fill="${color}"/>
      </svg>
    `;
  }

  // --- Render tipster profiles ---
  function renderTipstersGrid() {
    if (!tipstersGrid) return;

    tipstersGrid.innerHTML = demoTipsters.map(function(tipster) {
      return renderTipsterCard(tipster);
    }).join('');

    // Re-trigger reveal
    setTimeout(function() {
      const observer = new IntersectionObserver(function(entries, obs) {
        entries.forEach(function(entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            obs.unobserve(entry.target);
          }
        });
      }, { threshold: 0.1 });

      tipstersGrid.querySelectorAll('.tipster-card.reveal').forEach(function(el) {
        observer.observe(el);
      });
    }, 100);
  }

  // --- Initialize ---
  function init() {
    // Ranking tabs
    if (rankingTabs) {
      rankingTabs.addEventListener('click', function(e) {
        const tab = e.target.closest('.tab');
        if (!tab) return;

        rankingTabs.querySelectorAll('.tab').forEach(function(t) {
          t.classList.remove('active');
        });
        tab.classList.add('active');

        currentSort = tab.getAttribute('data-sort') || 'roi';
        renderRanking();
      });
    }

    // Initial render
    renderRanking();
    renderTipstersGrid();
  }

  // Export
  window.TipstersComponent = {
    init: init,
    setSort: function(sort) {
      currentSort = sort;
      renderRanking();
    }
  };

  document.addEventListener('DOMContentLoaded', init);
})();
