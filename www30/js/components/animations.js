/**
 * BETBOARD — Animacje i interakcje
 * Scroll reveal, animated counters, smooth effects
 */

(function() {
  'use strict';

  // --- Scroll Reveal (Intersection Observer) ---
  function initScrollReveal() {
    const revealElements = document.querySelectorAll('.reveal');
    if (!revealElements.length) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion) {
      revealElements.forEach(function(el) {
        el.classList.add('visible');
      });
      return;
    }

    const observer = new IntersectionObserver(function(entries, obs) {
      entries.forEach(function(entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          obs.unobserve(entry.target);
        }
      });
    }, {
      threshold: 0.1,
      rootMargin: '0px 0px -50px 0px'
    });

    revealElements.forEach(function(el) {
      observer.observe(el);
    });
  }

  // --- Animated Counters ---
  function animateCounter(element, target, prefix, suffix, decimals, duration) {
    const start = performance.now();
    const isNumber = typeof target === 'number';
    const numericTarget = isNumber ? target : parseFloat(target) || 0;
    const actualDecimals = decimals !== undefined ? decimals : (target.toString().includes('.') ? target.toString().split('.')[1].length : 0);

    function update(currentTime) {
      const elapsed = currentTime - start;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3); // ease-out cubic
      const current = numericTarget * eased;

      if (isNumber) {
        element.textContent = prefix + current.toFixed(actualDecimals) + suffix;
      } else {
        const rounded = Math.round(current);
        element.textContent = prefix + rounded + suffix;
      }

      if (progress < 1) {
        requestAnimationFrame(update);
      } else {
        // Final value
        if (isNumber) {
          element.textContent = prefix + numericTarget.toFixed(actualDecimals) + suffix;
        } else {
          element.textContent = prefix + numericTarget + suffix;
        }
      }
    }

    requestAnimationFrame(update);
  }

  function initCounters() {
    const counters = document.querySelectorAll('.counter');
    if (!counters.length) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    counters.forEach(function(counter) {
      const target = counter.getAttribute('data-target');
      const prefix = counter.getAttribute('data-prefix') || '';
      const suffix = counter.getAttribute('data-suffix') || '';
      const decimals = parseInt(counter.getAttribute('data-decimals')) || 0;
      const duration = 1500;

      if (prefersReducedMotion) {
        counter.textContent = prefix + target + suffix;
        return;
      }

      // Wait for element to be visible
      const observer = new IntersectionObserver(function(entries, obs) {
        entries.forEach(function(entry) {
          if (entry.isIntersecting) {
            animateCounter(counter, target, prefix, suffix, decimals, duration);
            obs.unobserve(counter);
          }
        });
      }, { threshold: 0.5 });

      observer.observe(counter);
    });
  }

  // --- Stagger animation delays ---
  function applyAnimationDelays() {
    const revealGroups = document.querySelectorAll('.reveal[data-delay]');
    revealGroups.forEach(function(group) {
      const delay = parseInt(group.getAttribute('data-delay')) || 0;
      group.style.transitionDelay = delay + 'ms';
    });

    // Auto-stagger children
    document.querySelectorAll('.reveal > .reveal, .grid-stats .stat-card, .tips-grid .tip-card, .tipsters-grid .tipster-card').forEach(function(el, index) {
      if (!el.style.transitionDelay) {
        el.style.transitionDelay = (index * 100) + 'ms';
      }
    });
  }

  // --- Initialization ---
  document.addEventListener('DOMContentLoaded', function() {
    initScrollReveal();
    initCounters();
    applyAnimationDelays();
  });

  // Also init on load for any dynamically added elements
  window.addEventListener('load', function() {
    initScrollReveal();
    initCounters();
  });
})();
