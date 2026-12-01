/* =========================================================================
   SMOOTH ANIMATIONS (GSAP 3 + ScrollTrigger + Lenis + Reduced Motion)
========================================================================= */

export function initAnimations() {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const progressBar = document.getElementById('scrollProgressBar');

  /* 1. Scroll progress bar */
  const updateProgress = () => {
    if (!progressBar) return;
    const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const pct = Math.min(100, Math.max(0, (window.scrollY / max) * 100));
    progressBar.style.width = `${pct.toFixed(2)}%`;
  };
  window.addEventListener('scroll', updateProgress, { passive: true });
  updateProgress();

  /* 2. Animated Club Statistics Counters */
  const statEls = document.querySelectorAll('[data-stat-target]');
  const renderImmediateStats = () => {
    statEls.forEach((el) => {
      el.textContent = `${el.dataset.statTarget}${el.dataset.statSuffix || ''}`;
    });
  };

  if (reduced) {
    renderImmediateStats();
  } else if (statEls.length) {
    const statsBanner = document.getElementById('clubStatsBanner');
    if (statsBanner) {
      const obs = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            statEls.forEach((el) => {
              const target = Number(el.dataset.statTarget || 0);
              const suffix = el.dataset.statSuffix || '';
              let start = null;
              const dur = 1100;
              const step = (now) => {
                if (start === null) start = now;
                const p = Math.min(1, Math.max(0, (now - start) / dur));
                const eased = 1 - Math.pow(1 - p, 3);
                el.textContent = `${Math.round(target * eased)}${suffix}`;
                if (p < 1) requestAnimationFrame(step);
              };
              requestAnimationFrame(step);
            });
            obs.disconnect();
          });
        },
        { threshold: 0.25 }
      );
      obs.observe(statsBanner);
    }
  }

  /* 3. Optional Lenis + GSAP ScrollTrigger choreography (when reduced motion is off) */
  let lenisInstance = null;
  if (!reduced && window.Lenis) {
    try {
      lenisInstance = new window.Lenis({
        duration: 1.05,
        smoothWheel: true,
      });

      if (window.gsap && window.ScrollTrigger) {
        window.gsap.registerPlugin(window.ScrollTrigger);
        lenisInstance.on('scroll', window.ScrollTrigger.update);
        window.gsap.ticker.add((time) => {
          lenisInstance.raf(time * 1000);
        });
        window.gsap.ticker.lagSmoothing(0);
      } else {
        const raf = (time) => {
          lenisInstance.raf(time);
          requestAnimationFrame(raf);
        };
        requestAnimationFrame(raf);
      }
    } catch {}
  }

  function refreshScrollAnimations() {
    if (reduced) return;
    if (window.gsap && window.ScrollTrigger) {
      window.ScrollTrigger.getAll().forEach((t) => t.kill());

      document.querySelectorAll('[data-reveal-section]').forEach((sec) => {
        const cards = sec.querySelectorAll('[data-reveal-card]');
        if (!cards.length) return;
        window.gsap.fromTo(
          cards,
          { y: 24, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.55,
            stagger: 0.08,
            ease: 'power2.out',
            clearProps: 'transform,opacity',
            scrollTrigger: {
              trigger: sec,
              start: 'top 84%',
              once: true,
            },
          }
        );
      });

      window.ScrollTrigger.refresh();
    }
  }

  refreshScrollAnimations();

  return {
    refreshScrollAnimations,
  };
}
