/**
 * BETBOARD — Main Application
 * Inicjalizacja wszystkich komponentów
 */

(function() {
  'use strict';

  // --- Application State ---
  const App = {
    initialized: false,
    components: []
  };

  // --- Debug mode (remove in production) ---
  const DEBUG = false;

  function log(msg, data) {
    if (DEBUG) {
      console.log('[BETBOARD]', msg, data || '');
    }
  }

  // --- Initialize all components ---
  function initApplication() {
    log('Initializing BETBOARD application...');

    // Register component initialization functions
    const components = [
      { name: 'Header', fn: window.HeadersComponent && window.HeadersComponent.init },
      { name: 'Animations', fn: window.AnimationsComponent && window.AnimationsComponent.init },
      { name: 'Tips', fn: window.TipsComponent && window.TipsComponent.init },
      { name: 'Tipsters', fn: window.TipstersComponent && window.TipstersComponent.init },
      { name: 'Events', fn: window.EventsComponent && window.EventsComponent.init },
      { name: 'Charts', fn: window.ChartsComponent && window.ChartsComponent.init },
      { name: 'Bankroll', fn: window.BankrollComponent && window.BankrollComponent.init },
      { name: 'Odds', fn: window.OddsComponent && window.OddsComponent.init },
      { name: 'Calculators', fn: window.CalculatorsComponent && window.CalculatorsComponent.init },
      { name: 'LSRM', fn: window.LSRMComponent && window.LSRMComponent.init }
    ];

    // Run initializers
    let initializedCount = 0;
    components.forEach(function(component) {
      if (component.fn) {
        try {
          component.fn();
          log('Initialized: ' + component.name);
          initializedCount++;
        } catch (error) {
          console.error('[BETBOARD] Error initializing ' + component.name + ':', error);
        }
      }
    });

    App.initialized = true;
    log('Application initialized. ' + initializedCount + ' components loaded.');

    // --- Global error handling ---
    window.addEventListener('error', function(e) {
      console.error('[BETBOARD] Unhandled error:', e.error);
    });

    window.addEventListener('unhandledrejection', function(e) {
      console.error('[BETBOARD] Unhandled promise rejection:', e.reason);
    });

    // --- Demo notice visibility toggle ---
    const demoNotice = document.querySelector('.demo-notice');
    if (demoNotice) {
      // Can be dismissed by user
      const dismissBtn = document.createElement('button');
      dismissBtn.className = 'btn btn-ghost btn-sm';
      dismissBtn.textContent = 'Zamknij';
      dismissBtn.style.cssText = 'margin-top:12px;';
      dismissBtn.onclick = function() {
        demoNotice.style.display = 'none';
      };
      demoNotice.appendChild(dismissBtn);
    }

    // --- Console welcome ---
    console.log('%c BETBOARD %c Platforma analityczna dla bukmacherów ',
      'background:#0a0a0f;color:#22c55e;padding:8px 12px;border-radius:4px 0 0 4px;font-weight:bold;',
      'background:#22c55e;color:#0a0a0f;padding:8px 12px;border-radius:0 4px 4px 0;font-weight:bold;'
    );
    console.log('%c Dane demonstracyjne (DEMO) — nie używaj do realnych zakładów.',
      'color:#ef4444;padding:4px 8px;border-left:2px solid #ef4444;'
    );
  }

  // --- Fallback inits if modules not loaded ---
  function initFallbackComponents() {
    // Simple header scroll effect if not already initialized
    if (!document.querySelector('.site-header.scrolled')) {
      const header = document.getElementById('siteHeader');
      if (header) {
        window.addEventListener('scroll', function() {
          if (window.scrollY > 40) {
            header.classList.add('scrolled');
          } else {
            header.classList.remove('scrolled');
          }
        }, { passive: true });
      }
    }
  }

  // --- Start application ---
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function() {
      initApplication();
    });
  } else {
    initApplication();
  }

  // Also init on load for any late resources
  window.addEventListener('load', function() {
    initFallbackComponents();
  });

  // Expose for debugging
  window.BETBOARD = App;
})();
