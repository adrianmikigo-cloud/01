import { useEffect, useRef, useCallback } from 'react';
import Lenis from 'lenis';
import { gsap, ScrollTrigger } from '../animations/gsapSetup.js';

export function useLenisGsap({ reducedMotion = false, isLocked = false, progressBarRef }) {
  const lenisRef = useRef(null);
  const velocityRef = useRef(0);

  useEffect(() => {
    const updateNativeProgress = () => {
      if (!progressBarRef?.current) return;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const ratio = max > 0 ? Math.min(Math.max(window.scrollY / max, 0), 1) : 0;
      progressBarRef.current.style.transform = `scaleX(${ratio})`;
    };

    if (reducedMotion) {
      window.addEventListener('scroll', updateNativeProgress, { passive: true });
      updateNativeProgress();
      return () => window.removeEventListener('scroll', updateNativeProgress);
    }

    const lenis = new Lenis({
      lerp: 0.095,
      smoothWheel: true,
      syncTouch: false,
      wheelMultiplier: 0.95
    });
    lenisRef.current = lenis;

    lenis.on('scroll', (e) => {
      velocityRef.current = e.velocity || 0;
      if (progressBarRef?.current) {
        progressBarRef.current.style.transform = `scaleX(${e.progress || 0})`;
      }
      ScrollTrigger.update();
    });

    const tickerCallback = (time) => {
      lenis.raf(time * 1000);
    };

    gsap.ticker.add(tickerCallback);
    gsap.ticker.lagSmoothing(0);

    requestAnimationFrame(() => {
      ScrollTrigger.refresh();
    });

    return () => {
      gsap.ticker.remove(tickerCallback);
      lenis.destroy();
      lenisRef.current = null;
      velocityRef.current = 0;
    };
  }, [reducedMotion, progressBarRef]);

  useEffect(() => {
    const lenis = lenisRef.current;
    if (!lenis) return;
    if (isLocked) {
      lenis.stop();
    } else {
      lenis.start();
    }
  }, [isLocked]);

  const scrollTo = useCallback((target, options = {}) => {
    if (lenisRef.current) {
      lenisRef.current.scrollTo(target, { offset: -72, duration: 1.05, ...options });
      return;
    }
    if (typeof target === 'number') {
      window.scrollTo({ top: target, behavior: 'auto' });
    } else if (typeof target === 'string') {
      const el = document.querySelector(target);
      el?.scrollIntoView({ behavior: 'auto' });
    }
  }, []);

  return { lenisRef, velocityRef, scrollTo };
}
