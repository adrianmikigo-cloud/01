import React, { useEffect, useRef } from 'react';
import { gsap, SplitText } from '../animations/gsapSetup.js';
import { VelocityMarquee } from '../components/VelocityMarquee.jsx';
import { MorphEmblem } from '../animations/MorphEmblem.jsx';
import { MARQUEE_ITEMS } from '../utilities/studioData.js';

export function ManifestoSection({ velocityRef, reducedMotion }) {
  const sectionRef = useRef(null);
  const quoteRef = useRef(null);

  useEffect(() => {
    const quoteEl = quoteRef.current;
    if (!quoteEl) return undefined;

    if (reducedMotion) {
      gsap.set(quoteEl, { opacity: 1 });
      return undefined;
    }

    let split = null;
    let ctx = null;
    let cancelled = false;

    const setup = () => {
      if (cancelled || !quoteRef.current) return;
      ctx = gsap.context(() => {
        split = SplitText.create(quoteEl, {
          type: 'words',
          wordsClass: 'manifesto-word'
        });

        gsap.fromTo(
          split.words,
          { opacity: 0.2 },
          {
            opacity: 1,
            stagger: 0.06,
            ease: 'none',
            scrollTrigger: {
              trigger: quoteEl,
              start: 'top 80%',
              end: 'bottom 48%',
              scrub: 0.45
            }
          }
        );
      }, sectionRef.current);
    };

    if (document.fonts?.ready) {
      document.fonts.ready.then(setup);
    } else {
      setup();
    }

    return () => {
      cancelled = true;
      if (ctx) ctx.revert();
      if (split) split.revert();
    };
  }, [reducedMotion]);

  return (
    <section id="manifesto" ref={sectionRef} className="manifesto-section">
      <VelocityMarquee
        items={MARQUEE_ITEMS}
        velocityRef={velocityRef}
        reducedMotion={reducedMotion}
      />

      <div className="container manifesto-grid">
        <div className="manifesto-copy">
          <span className="section-kicker">01 // FILOZOFIA PROJEKTOWANIA (70% MOTION / 30% TREŚĆ)</span>
          <h2 ref={quoteRef} className="manifesto-statement">
            Nie traktujemy animacji jako dekoracji doklejonej na końcu. Projektujemy układy, w których pęd, światło, sprężystość i powściągliwość prowadzą wzrok zanim użytkownik przeczyta pierwsze zdanie.
          </h2>

          <div className="manifesto-pillars">
            <div className="manifesto-pillar">
              <span className="mono-tag">ZASADA 01</span>
              <h3>Cel ponad efekciarstwo</h3>
              <p>
                Każde przejście ma nazwany powód: spójność przestrzenna, potwierdzenie dotyku lub płynny most między stanami.
              </p>
            </div>
            <div className="manifesto-pillar">
              <span className="mono-tag">ZASADA 02</span>
              <h3>Przerwanie w dowolnej klatce</h3>
              <p>
                Sprężyny Motion i przejścia CSS pozwalają złapać, odwrócić lub zamknąć ruch bez skoku do klatki zerowej.
              </p>
            </div>
          </div>
        </div>

        <div className="manifesto-emblem-col">
          <MorphEmblem reducedMotion={reducedMotion} />
        </div>
      </div>
    </section>
  );
}
