export function initAnimations() {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const progressBar = document.getElementById('scrollProgressBar');

  const updateProgress = () => {
    if (!progressBar) return;
    const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const pct = Math.min(100, Math.max(0, (window.scrollY / max) * 100));
    progressBar.style.width = `${pct.toFixed(2)}%`;
  };
  window.addEventListener('scroll', updateProgress, { passive: true });
  updateProgress();

  let lenis = null;
  if (!reduced && window.Lenis) {
    try {
      lenis = new window.Lenis({
        duration: 1.0,
        smoothWheel: true,
      });
      if (window.gsap && window.ScrollTrigger) {
        window.gsap.registerPlugin(window.ScrollTrigger);
        lenis.on('scroll', window.ScrollTrigger.update);
        window.gsap.ticker.add((time) => {
          lenis.raf(time * 1000);
        });
        window.gsap.ticker.lagSmoothing(0);
      } else {
        const loop = (t) => {
          lenis.raf(t);
          requestAnimationFrame(loop);
        };
        requestAnimationFrame(loop);
      }
    } catch {}
  }

  function animateGalleryCards() {
    if (reduced || !window.gsap) return;
    const cards = document.querySelectorAll('#galleryStage [data-reveal-card]');
    if (!cards.length) return;
    const subset = Array.from(cards).slice(0, 24);
    window.gsap.fromTo(
      subset,
      { y: 16, opacity: 0 },
      {
        y: 0,
        opacity: 1,
        duration: 0.38,
        stagger: 0.025,
        ease: 'power2.out',
        clearProps: 'transform,opacity',
      }
    );
  }

  return {
    animateGalleryCards,
  };
}
