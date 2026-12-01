/**
 * BETBOARD — Charts Component
 * Wykresy za pomocą Chart.js
 */

(function() {
  'use strict';

  const demoBankrollHistory = window.demoBankrollHistory || [];
  const demoTipsters = window.demoTipsters || [];
  const demoTips = window.demoTips || [];

  // Chart.js from CDN (loaded in index.html)
  let Chart = window.Chart;

  // --- Initialize Chart.js ---
  function initCharts() {
    if (!Chart) {
      // Load Chart.js from CDN
      const script = document.createElement('script');
      script.src = 'https://cdn.jsdelivr.net/npm/chart.js@4.4.1/dist/chart.umd.min.js';
      script.onload = function() {
        window.Chart = Chart = window.Chart;
        createAllCharts();
      };
      document.head.appendChild(script);
    } else {
      createAllCharts();
    }
  }

  function createAllCharts() {
    createBankrollChart();
    createCapitalChart();
    createSportChart();
    createTipsterChart();
  }

  // --- Bankroll Chart (Dashboard) ---
  function createBankrollChart() {
    const canvas = document.getElementById('bankrollChart');
    if (!canvas || !Chart) return;

    const ctx = canvas.getContext('2d');

    // Prepare data
    const labels = demoBankrollHistory.map(function(item) {
      const date = new Date(item.date);
      return date.toLocaleDateString('pl-PL', { month: 'short', day: 'numeric' });
    });

    const data = demoBankrollHistory.map(function(item) {
      return item.bankroll;
    });

    new Chart(ctx, {
      type: 'line',
      data: {
        labels: labels,
        datasets: [{
          label: 'Bankroll',
          data: data,
          borderColor: '#22c55e',
          backgroundColor: 'rgba(34, 197, 94, 0.1)',
          fill: true,
          tension: 0.4,
          pointRadius: 3,
          pointBackgroundColor: '#22c55e',
          pointBorderColor: '#0a0a0f',
          pointBorderWidth: 2,
          borderWidth: 2
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            display: false
          },
          tooltip: {
            backgroundColor: '#16161f',
            titleColor: '#f0f0f2',
            bodyColor: '#90909c',
            borderColor: 'rgba(255, 255, 255, 0.1)',
            borderWidth: 1,
            padding: 12,
            displayColors: false,
            callbacks: {
              label: function(context) {
                return 'Bankroll: ' + context.parsed.y.toLocaleString('pl-PL') + ' PLN';
              }
            }
          }
        },
        scales: {
          x: {
            grid: {
              color: 'rgba(255, 255, 255, 0.05)',
              drawBorder: false
            },
            ticks: {
              color: '#606070',
              font: {
                size: 10,
                family: 'Inter'
              },
              maxTicksLimit: 8
            }
          },
          y: {
            grid: {
              color: 'rgba(255, 255, 255, 0.05)',
              drawBorder: false
            },
            ticks: {
              color: '#606070',
              font: {
                size: 10,
                family: 'Inter'
              },
              callback: function(value) {
                return '$' + value.toLocaleString('pl-PL');
              }
            }
          }
        },
        animation: {
          duration: 1200,
          easing: 'easeOutQuart'
        }
      }
    });
  }

  // --- Capital Growth Chart (Statistics) ---
  function createCapitalChart() {
    const canvas = document.getElementById('capitalChart');
    if (!canvas || !Chart) return;

    const ctx = canvas.getContext('2d');

    const labels = demoBankrollHistory.map(function(item) {
      const date = new Date(item.date);
      return date.toLocaleDateString('pl-PL', { month: 'short', day: 'numeric' });
    });

    const data = demoBankrollHistory.map(function(item) {
      return item.bankroll;
    });

    // Calculate changes
    const changes = demoBankrollHistory.map(function(item, index) {
      if (index === 0) return 0;
      return item.bankroll - demoBankrollHistory[index - 1].bankroll;
    });

    new Chart(ctx, {
      type: 'line',
      data: {
        labels: labels,
        datasets: [{
          label: 'Bankroll',
          data: data,
          borderColor: '#22c55e',
          backgroundColor: function(context) {
            const chart = context.chart;
            const { ctx, chartArea } = chart;
            if (!chartArea) return 'rgba(34, 197, 94, 0.1)';

            const gradient = ctx.createLinearGradient(0, chartArea.top, 0, chartArea.bottom);
            gradient.addColorStop(0, 'rgba(34, 197, 94, 0.3)');
            gradient.addColorStop(1, 'rgba(34, 197, 94, 0.01)');
            return gradient;
          },
          fill: true,
          tension: 0.4,
          pointRadius: 4,
          pointBackgroundColor: '#22c55e',
          pointBorderColor: '#0a0a0f',
          pointBorderWidth: 2,
          borderWidth: 3
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            display: false
          },
          tooltip: {
            backgroundColor: '#16161f',
            titleColor: '#f0f0f2',
            bodyColor: '#90909c',
            borderColor: 'rgba(255, 255, 255, 0.1)',
            borderWidth: 1,
            padding: 12,
            displayColors: false,
            callbacks: {
              label: function(context) {
                const index = context.dataIndex;
                const change = changes[index] || 0;
                const changeStr = change > 0 ? '+' : '';
                return 'Bankroll: ' + context.parsed.y.toLocaleString('pl-PL') + ' PLN' +
                  (change !== 0 ? ' (' + changeStr + change + ' PLN)' : '');
              }
            }
          }
        },
        scales: {
          x: {
            grid: {
              color: 'rgba(255, 255, 255, 0.05)',
              drawBorder: false
            },
            ticks: {
              color: '#606070',
              font: {
                size: 10,
                family: 'Inter'
              },
              maxTicksLimit: 8
            }
          },
          y: {
            grid: {
              color: 'rgba(255, 255, 255, 0.05)',
              drawBorder: false
            },
            ticks: {
              color: '#606070',
              font: {
                size: 10,
                family: 'Inter'
              },
              callback: function(value) {
                return '$' + value.toLocaleString('pl-PL');
              }
            }
          }
        },
        animation: {
          duration: 1500,
          easing: 'easeOutQuart'
        }
      }
    });
  }

  // --- Sport Performance Chart ---
  function createSportChart() {
    const canvas = document.getElementById('sportChart');
    if (!canvas || !Chart) return;

    const ctx = canvas.getContext('2d');

    // Aggregate by sport
    const sportStats = {};
    demoTips.forEach(function(tip) {
      if (!sportStats[tip.sport]) {
        sportStats[tip.sport] = {
          won: 0,
          lost: 0,
          totalStaked: 0,
          totalProfit: 0
        };
      }
      sportStats[tip.sport].totalStaked += tip.stake;
      if (tip.status === 'won') {
        sportStats[tip.sport].won++;
        sportStats[tip.sport].totalProfit += tip.stake * (tip.odds - 1);
      } else if (tip.status === 'lost') {
        sportStats[tip.sport].lost++;
        sportStats[tip.sport].totalProfit -= tip.stake;
      }
    });

    const sportLabels = Object.keys(sportStats).map(function(sport) {
      const name = {
        football: 'Piłka nożna',
        basketball: 'Koszykówka',
        tennis: 'Tenis',
        hockey: 'Hokej'
      }[sport] || sport;
      return name;
    });

    const wonData = Object.keys(sportStats).map(function(sport) {
      return sportStats[sport].won;
    });

    const lostData = Object.keys(sportStats).map(function(sport) {
      return sportStats[sport].lost;
    });

    const colors = {
      football: '#22c55e',
      basketball: '#3b82f6',
      tennis: '#f59e0b',
      hockey: '#a855f7'
    };

    new Chart(ctx, {
      type: 'bar',
      data: {
        labels: sportLabels,
        datasets: [{
          label: 'Wygrane',
          data: wonData,
          backgroundColor: function(context) {
            const sport = Object.keys(sportStats)[context.dataIndex];
            return colors[sport] || '#22c55e';
          },
          borderRadius: 4,
          borderSkipped: false
        }, {
          label: 'Przegrane',
          data: lostData,
          backgroundColor: '#ef4444',
          borderRadius: 4,
          borderSkipped: false
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            position: 'top',
            align: 'end',
            labels: {
              color: '#90909c',
              font: {
                size: 12,
                family: 'Inter'
              },
              usePointStyle: true,
              pointStyle: 'circle',
              padding: 16
            }
          },
          tooltip: {
            backgroundColor: '#16161f',
            titleColor: '#f0f0f2',
            bodyColor: '#90909c',
            borderColor: 'rgba(255, 255, 255, 0.1)',
            borderWidth: 1,
            padding: 12,
            mode: 'index',
            intersect: false
          }
        },
        scales: {
          x: {
            grid: {
              display: false
            },
            ticks: {
              color: '#606070',
              font: {
                size: 11,
                family: 'Inter'
              },
              maxRotation: 0,
              autoSkip: false
            }
          },
          y: {
            grid: {
              color: 'rgba(255, 255, 255, 0.05)',
              drawBorder: false
            },
            ticks: {
              color: '#606070',
              font: {
                size: 10,
                family: 'Inter'
              },
              beginAtZero: true
            }
          }
        },
        animation: {
          duration: 1000,
          easing: 'easeOutQuart'
        }
      }
    });
  }

  // --- Tipster Performance Chart ---
  function createTipsterChart() {
    const canvas = document.getElementById('tipsterChart');
    if (!canvas || !Chart) return;

    const ctx = canvas.getContext('2d');

    const labels = demoTipsters.map(function(t) {
      return t.username;
    });

    const roiData = demoTipsters.map(function(t) {
      return t.roi;
    });

    const winRateData = demoTipsters.map(function(t) {
      return t.winRate;
    });

    new Chart(ctx, {
      type: 'bar',
      data: {
        labels: labels,
        datasets: [{
          label: 'ROI %',
          data: roiData,
          backgroundColor: '#22c55e',
          borderRadius: 4,
          borderSkipped: false,
          yAxisID: 'y'
        }, {
          label: 'Win Rate %',
          data: winRateData,
          backgroundColor: '#3b82f6',
          borderRadius: 4,
          borderSkipped: false,
          yAxisID: 'y1'
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            position: 'top',
            align: 'end',
            labels: {
              color: '#90909c',
              font: {
                size: 12,
                family: 'Inter'
              },
              usePointStyle: true,
              pointStyle: 'circle',
              padding: 16
            }
          },
          tooltip: {
            backgroundColor: '#16161f',
            titleColor: '#f0f0f2',
            bodyColor: '#90909c',
            borderColor: 'rgba(255, 255, 255, 0.1)',
            borderWidth: 1,
            padding: 12
          }
        },
        scales: {
          x: {
            grid: {
              display: false
            },
            ticks: {
              color: '#606070',
              font: {
                size: 10,
                family: 'Inter'
              },
              maxRotation: 0
            }
          },
          y: {
            position: 'left',
            grid: {
              color: 'rgba(255, 255, 255, 0.05)',
              drawBorder: false
            },
            ticks: {
              color: '#606070',
              font: {
                size: 10,
                family: 'Inter'
              },
              callback: function(value) {
                return value + '%';
              }
            },
            title: {
              display: true,
              text: 'ROI %',
              color: '#606070',
              font: {
                size: 11,
                family: 'Inter'
              }
            }
          },
          y1: {
            position: 'right',
            grid: {
              display: false
            },
            ticks: {
              color: '#606070',
              font: {
                size: 10,
                family: 'Inter'
              },
              callback: function(value) {
                return value + '%';
              }
            },
            title: {
              display: true,
              text: 'Win Rate %',
              color: '#606070',
              font: {
                size: 11,
                family: 'Inter'
              }
            }
          }
        },
        animation: {
          duration: 1000,
          easing: 'easeOutQuart'
        }
      }
    });
  }

  // Expose for testing
  window.ChartsComponent = {
    init: initCharts
  };

  // Init on DOM ready
  document.addEventListener('DOMContentLoaded', initCharts);
})();
