import React, { useState } from 'react';
import { motion } from 'motion/react';
import { SpotlightBentoCard } from '../components/SpotlightBentoCard.jsx';
import { AnimatedBeamMatrix } from '../animations/AnimatedBeamMatrix.jsx';
import { PixelTransitionCard } from '../components/PixelTransitionCard.jsx';

export function MagicBentoSection({ allow3DTilt, finePointer, reducedMotion }) {
  const [curveRun, setCurveRun] = useState(false);

  return (
    <section id="systems" className="bento-section">
      <div className="container">
        <div className="section-heading-row">
          <div>
            <span className="section-kicker">04 // REACT BITS &amp; MAGIC UI · CURATED ARCHITECTURE</span>
            <h2 className="section-title">Wybrane komponenty wprzęgnięte w jeden spójny system.</h2>
          </div>
          <p className="section-lead">
            Zamiast przypadkowego katalogu efektów wybraliśmy pięć wzorców — SpotlightCard, BorderBeam, AnimatedBeam, PixelTransition i Spring Curves — tworzących rdzeń wizualny AETHER / 16.
          </p>
        </div>

        <div className="magic-bento-grid">
          {/* Featured Span-7 Cell with BorderBeam + AnimatedBeamMatrix */}
          <SpotlightBentoCard
            className="bento-cell bento-cell--wide"
            borderBeam={!reducedMotion}
            tilt={true}
            allow3DTilt={allow3DTilt}
            finePointer={finePointer}
            cursorLabel="PIPELINE"
          >
            <div className="bento-cell__head">
              <span className="mono-tag">MAGIC UI // BORDERBEAM + ANIMATEDBEAM</span>
              <h3>Potok renderowania 120 Hz bez blokowania głównego wątku</h3>
              <p>
                Cztery warstwy architektury łączą się w jednym kompozytorze GPU: GSAP prowadzi oś czasu i geometrię, Motion odpowiada za fizykę sprężyn i współdzielony layout, a Lenis synchronizuje bezwładność kółka z zegarem klatek.
              </p>
            </div>
            <AnimatedBeamMatrix reducedMotion={reducedMotion} />
          </SpotlightBentoCard>

          {/* Span-5 Cell with PixelTransition */}
          <SpotlightBentoCard
            className="bento-cell bento-cell--tall"
            tilt={true}
            allow3DTilt={allow3DTilt}
            finePointer={finePointer}
          >
            <div className="bento-cell__head">
              <span className="mono-tag">REACT BITS // PIXELTRANSITION</span>
              <h3>Od topologii CAD do odlewu z ciekłego chromu</h3>
              <p>
                Interaktywna migawka mozaikowa oparta na akcelerowanym kryciu i skali 0.92 → 1.00.
              </p>
            </div>
            <PixelTransitionCard finePointer={finePointer} reducedMotion={reducedMotion} />
          </SpotlightBentoCard>

          {/* Span-6 Cell: Interactive Easing & Spring Comparator */}
          <SpotlightBentoCard
            className="bento-cell bento-cell--half"
            finePointer={finePointer}
            cursorLabel="TEST CURVE"
          >
            <div className="bento-cell__head">
              <span className="mono-tag">EMIL KOWALSKI // CURVE &amp; SPRING LAB</span>
              <h3>Porównanie krzywych w czasie rzeczywistym</h3>
              <p>
                Sprawdź różnicę między natychmiastowym startem <code>--ease-out</code> a naturalną sprężyną Apple-style (<code>duration: 0.5, bounce: 0.2</code>).
              </p>
            </div>

            <div className="curve-lab">
              <div className="curve-lab__lane">
                <span className="mono-tag">CSS --ease-out (220ms)</span>
                <div className="curve-lab__track">
                  <span className={`curve-puck curve-puck--bezier ${curveRun ? 'is-end' : ''}`} />
                </div>
              </div>

              <div className="curve-lab__lane">
                <span className="mono-tag">Motion Spring (0.5s, bounce 0.2)</span>
                <div className="curve-lab__track">
                  <motion.span
                    className="curve-puck curve-puck--spring"
                    animate={{ x: curveRun ? 188 : 0 }}
                    transition={
                      reducedMotion
                        ? { duration: 0.15 }
                        : { type: 'spring', duration: 0.5, bounce: 0.2 }
                    }
                  />
                </div>
              </div>

              <button
                type="button"
                className="ghost-action-btn"
                onClick={() => setCurveRun((v) => !v)}
              >
                Wyzwól impuls porównawczy ⇄
              </button>
            </div>
          </SpotlightBentoCard>

          {/* Span-6 Cell: Studio Performance Discipline */}
          <SpotlightBentoCard
            className="bento-cell bento-cell--half"
            finePointer={finePointer}
          >
            <div className="bento-cell__head">
              <span className="mono-tag">AUDYT // ANIMATION-PERFORMANCE</span>
              <h3>Twarde reguły jakości w całym kodzie źródłowym</h3>
            </div>

            <div className="kpi-matrix">
              <div className="kpi-box">
                <strong>0</strong>
                <span>wystąpień <code>transition: all</code> oraz <code>ease-in</code></span>
              </div>
              <div className="kpi-box">
                <strong>0</strong>
                <span>wejść z nienaturalnego <code>scale(0)</code></span>
              </div>
              <div className="kpi-box">
                <strong>0 ms</strong>
                <span>opóźnienia skrótów klawiatury <code>1–3</code> i <code>Esc</code></span>
              </div>
              <div className="kpi-box">
                <strong>100%</strong>
                <span>ochrony <code>prefers-reduced-motion</code> i <code>hover: hover</code></span>
              </div>
            </div>
          </SpotlightBentoCard>
        </div>
      </div>
    </section>
  );
}
