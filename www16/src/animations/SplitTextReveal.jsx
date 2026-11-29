import React, { useEffect, useRef } from 'react';
import { gsap, SplitText } from './gsapSetup.js';

// Genuine GSAP 3.15 SplitText masked wave reveal.
// Honors Emil Kowalski's choreograph rules: non-uniform stagger (power2.out distribution),
// never blocks pointer events, and cleanly reverts DOM wrappers under prefers-reduced-motion.
export function SplitTextReveal({
  as: Tag = 'h1',
  children,
  className = '',
  triggerOnScroll = false,
  delay = 0,
  reducedMotion = false
}) {
  const elRef = useRef(null);

  useEffect(() => {
    const el = elRef.current;
    if (!el) return undefined;

    if (reducedMotion) {
      gsap.set(el, { opacity: 1, clearProps: 'transform' });
      return undefined;
    }

    let splitInstance = null;
    let ctx = null;
    let cancelled = false;

    const buildAnimation = () => {
      if (cancelled || !elRef.current) return;
      ctx = gsap.context(() => {
        splitInstance = SplitText.create(el, {
          type: 'lines,words',
          mask: 'lines',
          linesClass: 'split-line',
          wordsClass: 'split-word'
        });

        const targets = splitInstance.words?.length ? splitInstance.words : splitInstance.lines;

        const animVars = {
          yPercent: 108,
          opacity: 0,
          duration: 0.72,
          ease: 'emilOut',
          delay,
          stagger: {
            amount: 0.28,
            ease: 'power2.out'
          }
        };

        if (triggerOnScroll) {
          animVars.scrollTrigger = {
            trigger: el,
            start: 'top 84%',
            toggleActions: 'play none none none'
          };
        }

        gsap.from(targets, animVars);
      }, el);
    };

    if (document.fonts?.ready) {
      document.fonts.ready.then(buildAnimation);
    } else {
      buildAnimation();
    }

    return () => {
      cancelled = true;
      if (ctx) ctx.revert();
      if (splitInstance) splitInstance.revert();
    };
  }, [children, delay, triggerOnScroll, reducedMotion]);

  return (
    <Tag ref={elRef} className={className}>
      {children}
    </Tag>
  );
}
