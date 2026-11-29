import React, { useState, useEffect, useRef } from 'react';
import { gsap } from './gsapSetup.js';
import { MORPH_EMBLEM_STATES } from '../utilities/svgPaths.js';

// Genuine GSAP MorphSVGPlugin stage.
// Interruptible (overwrite: 'auto'), supports direct click selection and auto-harmonic cycle
// that pauses immediately on user interaction per Emil Kowalski's choreograph skill.
export function MorphEmblem({ reducedMotion = false }) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [userInteracted, setUserInteracted] = useState(false);
  const outerPathRef = useRef(null);
  const innerPathRef = useRef(null);
  const orbitGroupRef = useRef(null);

  useEffect(() => {
    const state = MORPH_EMBLEM_STATES[activeIndex];
    if (!outerPathRef.current || !innerPathRef.current) return;

    if (reducedMotion) {
      outerPathRef.current.setAttribute('d', state.outerPath);
      innerPathRef.current.setAttribute('d', state.innerPath);
      return;
    }

    gsap.to(outerPathRef.current, {
      duration: 0.68,
      morphSVG: state.outerPath,
      ease: 'emilInOut',
      overwrite: 'auto'
    });

    gsap.to(innerPathRef.current, {
      duration: 0.68,
      morphSVG: state.innerPath,
      ease: 'emilOut',
      overwrite: 'auto'
    });

    if (orbitGroupRef.current) {
      gsap.to(orbitGroupRef.current, {
        rotation: activeIndex * 45,
        transformOrigin: '100px 100px',
        duration: 0.68,
        ease: 'emilInOut',
        overwrite: 'auto'
      });
    }
  }, [activeIndex, reducedMotion]);

  // Rare idle attention loop: waits 3.2s, cycles gently every 4.8s, stops permanently once user clicks
  useEffect(() => {
    if (reducedMotion || userInteracted) return undefined;
    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % MORPH_EMBLEM_STATES.length);
    }, 4800);
    return () => clearInterval(timer);
  }, [reducedMotion, userInteracted]);

  const current = MORPH_EMBLEM_STATES[activeIndex];

  const handleSelect = (idx) => {
    setUserInteracted(true);
    setActiveIndex(idx);
  };

  return (
    <div className="morph-stage" data-cursor="MORPH">
      <div className="morph-stage__visual">
        <svg
          viewBox="0 0 200 200"
          className="morph-stage__svg"
          role="img"
          aria-label={`Sygnet MorphSVG: ${current.title}`}
        >
          <defs>
            <linearGradient id="aetherMorphGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="var(--accent)" />
              <stop offset="100%" stopColor="var(--accent-secondary)" />
            </linearGradient>
          </defs>

          <circle
            cx="100"
            cy="100"
            r="88"
            fill="none"
            stroke="var(--border-subtle)"
            strokeDasharray="3 5"
          />

          <g ref={orbitGroupRef}>
            <path
              ref={outerPathRef}
              d={MORPH_EMBLEM_STATES[0].outerPath}
              fill="var(--surface-glass)"
              stroke="url(#aetherMorphGrad)"
              strokeWidth="2.2"
            />
            <path
              ref={innerPathRef}
              d={MORPH_EMBLEM_STATES[0].innerPath}
              fill="none"
              stroke="var(--text-primary)"
              strokeOpacity="0.68"
              strokeWidth="1.4"
            />
          </g>

          <circle cx="100" cy="100" r="5" fill="var(--accent)" />
        </svg>

        <div className="morph-stage__meta">
          <span className="mono-tag">{current.code} · GSAP MorphSVGPlugin</span>
          <h4>{current.title}</h4>
          <p>{current.caption}</p>
        </div>
      </div>

      <div className="morph-stage__controls" role="tablist" aria-label="Stany wektorowe MorphSVG">
        {MORPH_EMBLEM_STATES.map((item, idx) => (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={idx === activeIndex}
            className={`morph-pill ${idx === activeIndex ? 'is-active' : ''}`}
            onClick={() => handleSelect(idx)}
          >
            <span>0{idx + 1}</span>
            {item.title}
          </button>
        ))}
      </div>
    </div>
  );
}
