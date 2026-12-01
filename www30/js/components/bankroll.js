/**
 * BETBOARD — Bankroll Component
 * Kalkulator stawek, historia bankrolla
 */

(function() {
  'use strict';

  const demoBankrollHistory = window.demoBankrollHistory || [];

  // DOM refs
  const calculatorBankroll = document.getElementById('calculatorBankroll');
  const calculatorRisk = document.getElementById('calculatorRisk');
  const calculatorOdds = document.getElementById('calculatorOdds');
  const calcUnitValue = document.getElementById('calcUnitValue');
  const calcStakeValue = document.getElementById('calcStakeValue');
  const calcWinValue = document.getElementById('calcWinValue');
  const calcLossValue = document.getElementById('calcLossValue');
  const calcImpliedValue = document.getElementById('calcImpliedValue');
  const bankrollHistoryBody = document.getElementById('bankrollHistoryBody');

  // --- Helper functions ---
  function formatPLN(value) {
    return value.toLocaleString('pl-PL', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }) + ' PLN';
  }

  function calculateStake(bankroll, riskPercent, odds) {
    const unitValue = bankroll * (riskPercent / 100);
    const stake = unitValue;
    const potentialWin = stake * (odds - 1);
    const potentialLoss = stake;
    const impliedProbability = (1 / odds) * 100;

    return {
      unitValue: unitValue,
      stake: stake,
      potentialWin: potentialWin,
      potentialLoss: potentialLoss,
      impliedProbability: impliedProbability
    };
  }

  // --- Update calculator ---
  function updateCalculator() {
    const bankroll = parseFloat(calculatorBankroll.value) || 10000;
    const riskPercent = parseFloat(calculatorRisk.value) || 1;
    const odds = parseFloat(calculatorOdds.value) || 1.92;

    const result = calculateStake(bankroll, riskPercent, odds);

    // Update DOM
    calcUnitValue.textContent = formatPLN(result.unitValue);
    calcStakeValue.textContent = formatPLN(result.stake) + ' (' + (riskPercent).toFixed(1) + '%)';

    calcWinValue.textContent = formatPLN(result.potentialWin);
    calcWinValue.className = 'calc-result__value mono' + (result.potentialWin >= 0 ? ' good' : '');

    calcLossValue.textContent = formatPLN(result.potentialLoss);
    calcLossValue.className = 'calc-result__value mono';

    calcImpliedValue.textContent = result.impliedProbability.toFixed(2) + '%';
    calcImpliedValue.className = 'calc-result__value mono info';
  }

  // --- Render bankroll history ---
  function renderBankrollHistory() {
    if (!bankrollHistoryBody) return;

    bankrollHistoryBody.innerHTML = demoBankrollHistory.map(function(item, index) {
      const change = item.change;
      const changeClass = change > 0 ? 'good' : (change < 0 ? 'bad' : '');
      const changePrefix = change > 0 ? '+' : '';
      const date = new Date(item.date);
      const formattedDate = date.toLocaleDateString('pl-PL', {
        day: '2-digit',
        month: 'short',
        year: 'numeric'
      });

      return `
        <tr>
          <td>${formattedDate}</td>
          <td class="numeric">${item.bankroll.toLocaleString('pl-PL')} PLN</td>
          <td class="numeric">
            <span class="${changeClass}">
              ${changePrefix}${change.toLocaleString('pl-PL')} PLN
            </span>
          </td>
          <td>${item.note}</td>
        </tr>
      `;
    }).join('');
  }

  // --- Initialize ---
  function init() {
    // Calculator event listeners
    if (calculatorBankroll) {
      calculatorBankroll.addEventListener('input', updateCalculator);
    }
    if (calculatorRisk) {
      calculatorRisk.addEventListener('change', updateCalculator);
    }
    if (calculatorOdds) {
      calculatorOdds.addEventListener('input', updateCalculator);
    }

    // Initial calculator update
    updateCalculator();

    // Render bankroll history
    renderBankrollHistory();
  }

  // --- Kalkulator stawek dla innych kalkulatorów ---
  window.BankrollCalculator = {
    calculate: function(bankroll, riskPercent, odds) {
      return calculateStake(bankroll, riskPercent, odds);
    },
    formatPLN: formatPLN
  };

  document.addEventListener('DOMContentLoaded', init);
})();
