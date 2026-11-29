import React, { useEffect, useRef, useState } from 'react';
import { gsap } from '../animations/gsapSetup.js';
import { STORYTELLING_ACTS } from '../utilities/studioData.js';
import { STORY_ORBIT_PATH } from '../utilities/svgPaths.js';

export function StorytellingSection({ reducedMotion }) {
  const [activeAct, setActiveAct] = useState(0);
  const sectionRef = useRef(null);
  const orbitCarrierRef = useRef(null);
  const orbitPathRef = useRef(null);
  const actRefs = useRef([]);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return undefined;

    const ctx = gsap.context(() => {
      // Activate matching overlapping masked photo as each narrative chapter crosses center
      actRefs.current.forEach((node, idx) => {
        if (!node) return;
        gsap.timeline({
          scrollTrigger: {
            trigger: node,
            start: 'top 62%',
            end: 'bottom 42%',
            onEnter: () => setActiveAct(idx),
            onEnterBack: () => setActiveAct(idx)
          }
        });
      });

      // Genuine GSAP MotionPathPlugin: telemetry satellite glides along custom cubic Bézier orbit
      if (!reducedMotion && orbitCarrierRef.current && orbitPathRef.current) {
        gsap.to(orbitCarrierRef.current, {
          motionPath: {
            path: orbitPathRef.current,
            align: orbitPathRef.current,
            alignOrigin: [0.5, 0.5],
            autoRotate: true
          },
          ease: 'none',
          scrollTrigger: {
            trigger: section,
            start: 'top bottom',
            end: 'bottom top',
            scrub: 0.6
          }
        });
      }
    }, section);

    return () => ctx.revert();
  }, [reducedMotion]);

  const current = STORYTELLING_ACTS[activeAct] || STORYTELLING_ACTS[0];

  return (
    <section id="story" ref={sectionRef} className="story-section">
      <div className="container story-layout">
        <div className="story-sticky-col">
          <div className="story-visual-stage">
            {STORYTELLING_ACTS.map((act, idx) => {
              const isVisible = idx <= activeAct;
              const isCurrent = idx === activeAct;
              return (
                <figure
                  key={act.id}
                  className={`story-frame ${isVisible ? 'is-revealed' : ''} ${isCurrent ? 'is-current' : ''}`}
                  style={{ zIndex: idx + 1 }}
                >
                  <img src={act.image} alt={act.title} loading="lazy" />
                </figure>
              );
            })}

            {/* GSAP MotionPathPlugin Orbital Telemetry Overlay */}
            <svg
              viewBox="0 0 360 360"
              className="story-orbit-svg"
              aria-hidden="true"
            >
              <path
                id="story-orbit-curve"
                ref={orbitPathRef}
                d={STORY_ORBIT_PATH}
                fill="none"
                stroke="rgba(255,255,255,0.28)"
                strokeWidth="1.2"
                strokeDasharray="4 6"
              />
              <g ref={orbitCarrierRef}>
                <circle r="7" fill="var(--accent)" />
                <circle r="14" fill="none" stroke="var(--accent)" strokeOpacity="0.55" />
              </g>
            </svg>

            <div className="story-stage-hud">
              <span className="mono-tag">ROZDZIAŁ {current.step} / 04 · MOTIONPATH ORBIT</span>
              <strong>{current.metric}</strong>
            </div>
          </div>
        </div>

        <div className="story-chapters-col">
          <div className="story-intro-head">
            <span className="section-kicker">03 // MOTION STORYTELLING · STICKY MASKED STAGE</span>
            <h2 className="section-title">Anatomia ruchu, który nie męczy po pięćdziesiątym użyciu.</h2>
          </div>

          {STORYTELLING_ACTS.map((act, idx) => (
            <article
              key={act.id}
              ref={(el) => {
                actRefs.current[idx] = el;
              }}
              className={`story-act-card ${idx === activeAct ? 'is-active' : ''}`}
            >
              <div className="story-act-card__top">
                <span className="story-act-card__num">{act.step}</span>
                <span className="mono-tag">{act.tag}</span>
              </div>
              <h3>{act.title}</h3>
              <p>{act.body}</p>
              <div className="story-act-card__metric">{act.metric}</div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
