/**
 * BETBOARD — Calculators Component
 * Kalkulatory: stake, potential, ROI, yield, Kelly, implied probability
 */

(function() {
  'use strict';

  const calculatorsData = [
    {
      id: 'stake-calc',
      name: 'Kalkulator Stawki',
      icon: 'M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8zm-2-9h4V7h-4v4zm0 6h4v-2h-4v2z',
      description: 'Oblicz optymalną stawkę na podstawie bankrollu i poziomu ryzyka.'
    },
    {
      id: 'potential-calc',
      name: 'Potencjalna Wygrana',
      icon: 'M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8zm0-14c3.31 0 6 2.69 6 6s-2.69 6-6 6-6-2.69-6-6 2.69-6 6-6zm1 11h-2v-2h2v2zm0-4h-2V7h2v4z',
      description: 'Oblicz potencjalny zysk z zakładu na podstawie stawki i kursu.'
    },
    {
      id: 'roi-calc',
      name: 'Kalkulator ROI',
      icon: 'M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-7 3c1.93 0 3.5 1.57 3.5 3.5S13.93 13 12 13s-3.5-1.57-3.5-3.5S10.07 6 12 6zm7 13H5v-.23c0-.62.28-1.2.76-1.58C7.15 15.82 9.28 15 12 15s4.85.82 6.24 2.19c.48.38.76.97.76 1.58V19zm-6.08-1.58c.28.2.53.45.76.74C15.72 16.54 13.56 17.5 12 17.5s-3.72-.96-4.92-2.46c.23-.29.48-.54.76-.74C9.28 14.18 11.44 13.22 12 13.22s2.72.96 3.24 2.46z',
      description: 'Oblicz zwrot z inwestycji w zakładach (ROI).'
    },
    {
      id: 'yield-calc',
      name: 'Kalkulator Yield',
      icon: 'M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8zm0-14c3.31 0 6 2.69 6 6s-2.69 6-6 6-6-2.69-6-6 2.69-6 6-6zm0 10c1.1 0 2-.9 2-2s-.9-2-2-2-2 .9-2 2 .9 2 2 2zm0-6c1.1 0 2-.9 2-2s-.9-2-2-2-2 .9-2 2 .9 2 2 2z',
      description: 'Oblicz wydajność typów w procentach (Yield).'
    },
    {
      id: 'kelly-calc',
      name: 'Kelly Criterion',
      icon: 'M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8zm0-14c3.31 0 6 2.69 6 6s-2.69 6-6 6-6-2.69-6-6 2.69-6 6-6zm-1 6v-2h2v2zm0-4h2V8h-2v4z',
      description: 'Optymalny rozmiar zakładu według kryterium Kellya.'
    },
    {
      id: 'implied-calc',
      name: 'Implied Probability',
      icon: 'M18 20V10M12 20V4M6 20v-6',
      description: 'Przekonwertuj kurs na prawdopodobieństwo (implied probability).'
    },
    {
      id: 'odds-convert',
      name: 'Konwersja Kursów',
      icon: 'M7 16l-4-4 4-4M17 8l4 4-4 4M3 4h18M4 20h16',
      description: 'Konwersja między formatami kursów: dziesiętne, frakcyjne, amerykańskie.'
    }
  ];

  // DOM refs
  const calculatorsGrid = document.getElementById('calculatorsGrid');

  // --- Render calculator card ---
  function renderCalculatorCard(calc) {
    return `
      <div class="calculator-wrapper reveal">
        <div class="calculator-card">
          <div class="calculator-card__header">
            <div>
              <h4 class="calculator-card__title">${calc.name}</h4>
              <p class="calculator-card__subtitle">${calc.description}</p>
            </div>
            <div class="calculator-card__icon">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="${calc.icon}"/>
              </svg>
            </div>
          </div>
          <div class="calculator-card__body calculator-content" data-calc="${calc.id}">
            <!-- Content injected by JS -->
          </div>
        </div>
      </div>
    `;
  }

  // --- Initialize specific calculator content ---
  function initCalculatorContent(calcId, container) {
    switch (calcId) {
      case 'stake-calc':
        container.innerHTML = `
          <div class="calculator-row">
            <label class="calculator-label">Aktualny bankroll (PLN)</label>
            <div class="calculator-input">
              <input type="number" class="calc-input" data-param="bankroll" value="10000" min="100" step="10">
            </div>
          </div>
          <div class="calculator-row">
            <label class="calculator-label">Poziom ryzyka</label>
            <div class="calculator-input">
              <select class="calc-input" data-param="risk">
                <option value="0.5">Konserwatywny (0.5%)</option>
                <option value="1" selected>Umierny (1%)</option>
                <option value="2">Zrównoważony (2%)</option>
                <option value="3">Agresywny (3%)</option>
                <option value="5">Ekstremalny (5%)</option>
              </select>
            </div>
          </div>
          <div class="calculator-results">
            <div class="calc-result">
              <div class="calc-result__row">
                <span class="calc-result__label">1 jednostka (1%)</span>
                <span class="calc-result__value data mono" data-result="unit">100.00 PLN</span>
              </div>
              <div class="calc-result__row">
                <span class="calc-result__label">Stawka przy wybranych rizyku</span>
                <span class="calc-result__value data mono" data-result="stake">100.00 PLN (1u)</span>
              </div>
            </div>
          </div>
        `;
        break;

      case 'potential-calc':
        container.innerHTML = `
          <div class="calculator-row">
            <label class="calculator-label">Stawka (PLN)</label>
            <div class="calculator-input">
              <input type="number" class="calc-input" data-param="stake" value="100" min="1" step="10">
            </div>
          </div>
          <div class="calculator-row">
            <label class="calculator-label">Kurs</label>
            <div class="calculator-input">
              <input type="number" class="calc-input" data-param="odds" value="1.92" min="1.01" step="0.01">
            </div>
          </div>
          <div class="calculator-row">
            <label class="calculator-label">Wynik</label>
            <div class="calculator-input">
              <select class="calc-input" data-param="result">
                <option value="won">Wygrany</option>
                <option value="lost">Przegrany</option>
                <option value="void">Anulowany</option>
              </select>
            </div>
          </div>
          <div class="calculator-results">
            <div class="calc-result">
              <div class="calc-result__row">
                <span class="calc-result__label">Potencjalny zysk</span>
                <span class="calc-result__value data good mono" data-result="potentialWin">92.00 PLN</span>
              </div>
              <div class="calc-result__row">
                <span class="calc-result__label">Powrót całkowity</span>
                <span class="calc-result__value data mono" data-result="totalReturn">192.00 PLN</span>
              </div>
              <div class="calc-result__row">
                <span class="calc-result__label">Rzeczywisty wynik</span>
                <span class="calc-result__value data mono" data-result="actualResult">+92.00 PLN</span>
              </div>
            </div>
          </div>
        `;
        break;

      case 'roi-calc':
        container.innerHTML = `
          <div class="calculator-row">
            <label class="calculator-label">Łączna stawka (PLN)</label>
            <div class="calculator-input">
              <input type="number" class="calc-input" data-param="totalStaked" value="10000" min="0" step="100">
            </div>
          </div>
          <div class="calculator-row">
            <label class="calculator-label">Całkowity zysk/strata (PLN)</label>
            <div class="calculator-input">
              <input type="number" class="calc-input" data-param="profit" value="500" step="50">
            </div>
          </div>
          <div class="calculator-results">
            <div class="calc-result">
              <div class="calc-result__row">
                <span class="calc-result__label">ROI</span>
                <span class="calc-result__value data good mono" data-result="roi">5.00%</span>
              </div>
              <div class="calc-result__row">
                <span class="calc-result__label">Yield</span>
                <span class="calc-result__value data info mono" data-result="yield">5.00%</span>
              </div>
            </div>
          </div>
        `;
        break;

      case 'yield-calc':
        container.innerHTML = `
          <div class="calculator-row">
            <label class="calculator-label">Łączna stawka (PLN)</label>
            <div class="calculator-input">
              <input type="number" class="calc-input" data-param="totalStaked" value="5000" min="0" step="100">
            </div>
          </div>
          <div class="calculator-row">
            <label class="calculator-label">Całkowity zysk (PLN)</label>
            <div class="calculator-input">
              <input type="number" class="calc-input" data-param="profit" value="250" step="25">
            </div>
          </div>
          <div class="calculator-results">
            <div class="calc-result">
              <div class="calc-result__row">
                <span class="calc-result__label">Yield</span>
                <span class="calc-result__value data good mono" data-result="yield">5.00%</span>
              </div>
            </div>
          </div>
        `;
        break;

      case 'kelly-calc':
        container.innerHTML = `
          <div class="calculator-row">
            <label class="calculator-label">Bankroll (PLN)</label>
            <div class="calculator-input">
              <input type="number" class="calc-input" data-param="bankroll" value="10000" min="100" step="100">
            </div>
          </div>
          <div class="calculator-row">
            <label class="calculator-label">Szansa na wygraną (%)</label>
            <div class="calculator-input">
              <input type="number" class="calc-input" data-param="probability" value="55" min="1" max="99" step="1">
            </div>
          </div>
          <div class="calculator-row">
            <label class="calculator-label">Kurs</label>
            <div class="calculator-input">
              <input type="number" class="calc-input" data-param="odds" value="1.92" min="1.01" step="0.01">
            </div>
          </div>
          <div class="calculator-row">
            <label class="calculator-label">Kelly fraction</label>
            <div class="calculator-input">
              <select class="calc-input" data-param="kellyFraction">
                <option value="0.25">Quarter Kelly (25%)</option>
                <option value="0.50" selected>Half Kelly (50%)</option>
                <option value="0.75">Three-quarter (75%)</option>
                <option value="1">Full Kelly (100%)</option>
              </select>
            </div>
          </div>
          <div class="calculator-results">
            <div class="calc-result">
              <div class="calc-result__row">
                <span class="calc-result__label">Implied Probability</span>
                <span class="calc-result__value data info mono" data-result="impliedProb">52.08%</span>
              </div>
              <div class="calc-result__row">
                <span class="calc-result__label">Edge (przewaga)</span>
                <span class="calc-result__value data mono" data-result="edge">2.92%</span>
              </div>
              <div class="calc-result__row">
                <span class="calc-result__label">Full Kelly stake</span>
                <span class="calc-result__value data mono" data-result="fullKelly">572.92 PLN</span>
              </div>
              <div class="calc-result__row">
                <span class="calc-result__label">Rekomendowana stawka</span>
                <span class="calc-result__value data good mono" data-result="recommendedStake">286.46 PLN</span>
              </div>
            </div>
          </div>
        `;
        break;

      case 'implied-calc':
        container.innerHTML = `
          <div class="calculator-row">
            <label class="calculator-label">Kurs (dziesiętny)</label>
            <div class="calculator-input">
              <input type="number" class="calc-input" data-param="odds" value="2.00" min="1.01" step="0.01">
            </div>
          </div>
          <div class="calculator-results">
            <div class="calc-result">
              <div class="calc-result__row">
                <span class="calc-result__label">Implied Probability</span>
                <span class="calc-result__value data info mono" data-result="probability">50.00%</span>
              </div>
              <div class="calc-result__row">
                <span class="calc-result__label">Prawdopodobieństwo (amerykańskie)</span>
                <span class="calc-result__value data mono" data-result="americanProb">—</span>
              </div>
            </div>
          </div>
        `;
        break;

      case 'odds-convert':
        container.innerHTML = `
          <div class="calculator-row">
            <label class="calculator-label">Kurs (dziesiętny)</label>
            <div class="calculator-input">
              <input type="number" class="calc-input" data-param="decimalOdds" value="2.00" min="1.01" step="0.01">
            </div>
          </div>
          <div class="calculator-results">
            <div class="calc-result">
              <div class="calc-result__row">
                <span class="calc-result__label">Kurs frakcyjny</span>
                <span class="calc-result__value data mono" data-result="fractional">1/1</span>
              </div>
              <div class="calc-result__row">
                <span class="calc-result__label">Kurs amerykański</span>
                <span class="calc-result__value data mono" data-result="american">+100</span>
              </div>
              <div class="calc-result__row">
                <span class="calc-result__label">Implied Probability</span>
                <span class="calc-result__value data info mono" data-result="implied">50.00%</span>
              </div>
            </div>
          </div>
        `;
        break;
    }
  }

  // --- Update specific calculator ---
  function updateCalculator(calcId) {
    const container = document.querySelector(`.calculator-content[data-calc="${calcId}"]`);
    if (!container) return;

    switch (calcId) {
      case 'stake-calc': {
        const bankroll = parseFloat(container.querySelector('[data-param="bankroll"]').value) || 10000;
        const risk = parseFloat(container.querySelector('[data-param="risk"]').value) || 1;
        const unit = bankroll * (risk / 100);
        container.querySelector('[data-result="unit"]').textContent = unit.toFixed(2) + ' PLN';
        container.querySelector('[data-result="stake"]').textContent = unit.toFixed(2) + ' PLN (' + risk + '%)';
        break;
      }
      case 'potential-calc': {
        const stake = parseFloat(container.querySelector('[data-param="stake"]').value) || 0;
        const odds = parseFloat(container.querySelector('[data-param="odds"]').value) || 1;
        const result = container.querySelector('[data-param="result"]').value;
        const potentialWin = stake * (odds - 1);
        const totalReturn = stake * odds;

        container.querySelector('[data-result="potentialWin"]').textContent = potentialWin.toFixed(2) + ' PLN';
        container.querySelector('[data-result="totalReturn"]').textContent = totalReturn.toFixed(2) + ' PLN';

        if (result === 'won') {
          container.querySelector('[data-result="actualResult"]').textContent = '+' + potentialWin.toFixed(2) + ' PLN';
          container.querySelector('[data-result="actualResult"]').className = 'calc-result__value data mono good';
        } else if (result === 'lost') {
          container.querySelector('[data-result="actualResult"]').textContent = '-' + stake.toFixed(2) + ' PLN';
          container.querySelector('[data-result="actualResult"]').className = 'calc-result__value data mono bad';
        } else {
          container.querySelector('[data-result="actualResult"]').textContent = '0.00 PLN (zwrot)';
          container.querySelector('[data-result="actualResult"]').className = 'calc-result__value data mono neutral';
        }
        break;
      }
      case 'roi-calc': {
        const totalStaked = parseFloat(container.querySelector('[data-param="totalStaked"]').value) || 1;
        const profit = parseFloat(container.querySelector('[data-param="profit"]').value) || 0;
        const roi = (profit / totalStaked) * 100;
        const resultEl = container.querySelector('[data-result="roi"]');
        resultEl.textContent = roi.toFixed(2) + '%';
        resultEl.className = 'calc-result__value data mono' + (roi >= 0 ? ' good' : ' bad');
        container.querySelector('[data-result="yield"]').textContent = roi.toFixed(2) + '%';
        break;
      }
      case 'yield-calc': {
        const totalStaked = parseFloat(container.querySelector('[data-param="totalStaked"]').value) || 1;
        const profit = parseFloat(container.querySelector('[data-param="profit"]').value) || 0;
        const yieldVal = (profit / totalStaked) * 100;
        const resultEl = container.querySelector('[data-result="yield"]');
        resultEl.textContent = yieldVal.toFixed(2) + '%';
        resultEl.className = 'calc-result__value data mono' + (yieldVal >= 0 ? ' good' : ' bad');
        break;
      }
      case 'kelly-calc': {
        const bankroll = parseFloat(container.querySelector('[data-param="bankroll"]').value) || 10000;
        const prob = parseFloat(container.querySelector('[data-param="probability"]').value) / 100;
        const odds = parseFloat(container.querySelector('[data-param="odds"]').value) || 1;
        const kellyFraction = parseFloat(container.querySelector('[data-param="kellyFraction"]').value) || 0.5;

        const impliedProb = 1 / odds;
        const edge = prob - impliedProb;
        const fullKelly = (edge / (odds - 1)) * bankroll;
        const recommendedStake = fullKelly * kellyFraction;

        container.querySelector('[data-result="impliedProb"]').textContent = (impliedProb * 100).toFixed(2) + '%';
        container.querySelector('[data-result="edge"]').textContent = (edge * 100).toFixed(2) + '%';
        container.querySelector('[data-result="fullKelly"]').textContent = fullKelly.toFixed(2) + ' PLN';
        const recEl = container.querySelector('[data-result="recommendedStake"]');
        recEl.textContent = recommendedStake.toFixed(2) + ' PLN';
        recEl.className = 'calc-result__value data mono good';
        break;
      }
      case 'implied-calc': {
        const odds = parseFloat(container.querySelector('[data-param="odds"]').value) || 1;
        const prob = (1 / odds) * 100;
        container.querySelector('[data-result="probability"]').textContent = prob.toFixed(2) + '%';
        // American odds conversion
        const american = odds >= 2 ?
          '+' + ((odds - 1) * 100).toFixed(0) :
          '-' + (100 / (odds - 1)).toFixed(0);
        container.querySelector('[data-result="americanProb"]').textContent = american;
        break;
      }
      case 'odds-convert': {
        const decimalOdds = parseFloat(container.querySelector('[data-param="decimalOdds"]').value) || 1;
        // Fractional
        const fractional = decimalOdds > 1 ? ((decimalOdds - 1) * 100).toFixed(0) + '/100' : '0/1';
        // Simplified fractional
        const whole = Math.round((decimalOdds - 1) * 100);
        const simplified = whole > 0 ? Math.round(whole / 10) + '/' + 10 : '0/1';
        // American
        const american = decimalOdds >= 2 ?
          '+' + ((decimalOdds - 1) * 100).toFixed(0) :
          '-' + (100 / (decimalOdds - 1)).toFixed(0);

        container.querySelector('[data-result="fractional"]').textContent = simplified;
        container.querySelector('[data-result="american"]').textContent = american;
        container.querySelector('[data-result="implied"]').textContent = ((1 / decimalOdds) * 100).toFixed(2) + '%';
        break;
      }
    }
  }

  // --- Initialize calculators ---
  function init() {
    if (!calculatorsGrid) return;

    // Render calculator cards
    calculatorsGrid.innerHTML = calculatorsData.map(function(calc) {
      return renderCalculatorCard(calc);
    }).join('');

    // Initialize each calculator's content and event listeners
    calculatorsData.forEach(function(calc) {
      const container = document.querySelector(`.calculator-content[data-calc="${calc.id}"]`);
      if (!container) return;

      // Inject content
      initCalculatorContent(calc.id, container);

      // Add event listeners for inputs
      const inputs = container.querySelectorAll('.calc-input');
      inputs.forEach(function(input) {
        input.addEventListener('input', function() {
          updateCalculator(calc.id);
        });
        input.addEventListener('change', function() {
          updateCalculator(calc.id);
        });
      });

      // Initial update
      updateCalculator(calc.id);
    });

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

      calculatorsGrid.querySelectorAll('.calculator-wrapper.reveal').forEach(function(el) {
        observer.observe(el);
      });
    }, 100);
  }

  window.CalculatorsComponent = {
    init: init
  };

  document.addEventListener('DOMContentLoaded', init);
})();
