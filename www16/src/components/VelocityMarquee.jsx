import React, { useEffect, useRef } from 'react';
import { clamp } from '../utilities/math.js';

// Magic UI-inspired Marquee modulated smoothly by Lenis scroll velocity.
// Animates pure translate3d on a single ref — zero layout recalculation.
export function VelocityMarquee({ items, velocityRef, reducedMotion = false }) {
  const trackRef = useRef(null);

  useEffect(() => {
    if (reducedMotion || !trackRef.current) return undefined;

    let rafId = 0;
    let xPercent = 0;
    let direction = -1;

    const tick = () => {
      const rawVel = velocityRef?.current || 0;
      if (Math.abs(rawVel) > 0.25) {
        direction = rawVel > 0 ? -1 : 1;
      }
      const speedBoost = clamp(Math.abs(rawVel) * 0.018, 0, 0.28);
      xPercent += direction * (0.032 + speedBoost);

      if (xPercent <= -50) xPercent += 50;
      if (xPercent > 0) xPercent -= 50;

      if (trackRef.current) {
        trackRef.current.style.transform = `translate3d(${xPercent}%, 0, 0)`;
      }
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [reducedMotion, velocityRef]);

  const doubled = [...items, ...items];

  return (
    <div className="velocity-marquee" aria-label="Technologie i filary studia">
      <div ref={trackRef} className="velocity-marquee__track">
        {doubled.map((label, idx) => (
          <div key={`${label}-${idx}`} className="velocity-marquee__item">
            <span className="velocity-marquee__dot" aria-hidden="true" />
            <span>{label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
