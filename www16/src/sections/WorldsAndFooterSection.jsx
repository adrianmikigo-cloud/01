import React from 'react';
import { ShimmerButton } from '../components/ShimmerButton.jsx';

export function WorldsAndFooterSection({
  theme,
  setTheme,
  variants,
  finePointer,
  reducedMotion,
  onScrollTop,
  onTriggerToast
}) {
  return (
    <section id="worlds" className="worlds-section">
      <div className="container">
        <div className="section-heading-row">
          <div>
            <span className="section-kicker">06 // TRZY ŚWIATY WIZUALNE · LIVE DESIGN SYSTEM</span>
            <h2 className="section-title">Jeden silnik ruchu, trzy kompletne osobowości estetyczne.</h2>
          </div>
          <p className="section-lead">
            Przełączaj warianty jednym kliknięciem lub natychmiastowo klawiszami <code>1</code>, <code>2</code>, <code>3</code> (0 ms opóźnienia zgodnie ze standardem Emila Kowalskiego).
          </p>
        </div>

        <div className="worlds-grid">
          {variants.map((v) => {
            const isActive = v.id === theme;
            return (
              <article
                key={v.id}
                data-cursor={`THEME ${v.keyHint}`}
                className={`world-card ${isActive ? 'is-active' : ''}`}
                onClick={() => setTheme(v.id)}
                role="button"
                tabIndex={0}
                aria-pressed={isActive}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setTheme(v.id);
                  }
                }}
              >
                <div
                  className="world-card__swatch"
                  style={{ background: v.previewBg }}
                  aria-hidden="true"
                >
                  <span
                    className="world-card__orb"
                    style={{ background: v.accentHex }}
                  />
                  <span
                    className="world-card__orb world-card__orb--sec"
                    style={{ background: v.secondaryHex }}
                  />
                  <span className="world-card__key">KLAWISZ [{v.keyHint}]</span>
                </div>

                <div className="world-card__body">
                  <span className="mono-tag">{v.index} // {v.fontLabel}</span>
                  <h3>{v.name}</h3>
                  <p className="world-card__sub">{v.subtitle}</p>
                  <p className="world-card__desc">{v.description}</p>
                  <span className="world-card__state">
                    {isActive ? '● Aktywny wariant' : 'Aktywuj ten wariant →'}
                  </span>
                </div>
              </article>
            );
          })}
        </div>

        {/* Studio Finale Callout */}
        <div className="finale-banner">
          <div className="finale-banner__copy">
            <span className="mono-tag">AETHER / 16 · WARSAW · ZURICH · TOKYO</span>
            <h2>Zbudujmy doświadczenie, które zapada w pamięć w pierwszych trzech sekundach.</h2>
            <p>
              Architektura gotowa pod produkcyjne wdrożenia: modularne sekcje, czyste hooki, pełna dostępność i udokumentowana dyscyplina wydajności.
            </p>
          </div>

          <div className="finale-banner__actions">
            <ShimmerButton
              variant="primary"
              finePointer={finePointer}
              cursorLabel="CONTACT"
              onClick={() =>
                onTriggerToast?.(
                  'Studio AETHER / 16 — skopiowano kontakt: hello@aether16.studio (tryb demonstracyjny).'
                )
              }
            >
              Rozpocznij projekt · hello@aether16.studio
            </ShimmerButton>

            <ShimmerButton
              variant="ghost"
              finePointer={finePointer}
              onClick={onScrollTop}
            >
              Powrót na szczyt ↑
            </ShimmerButton>
          </div>
        </div>

        <footer className="site-footer">
          <div className="site-footer__meta">
            <strong>AETHER / 16 — Motion Engineering Showcase (www16)</strong>
            <span>
              GSAP 3.15 · Motion 14.14 · Lenis 1.3 · React Bits &amp; Magic UI Patterns · Emil Kowalski Craft Standards
            </span>
          </div>
          <div className="site-footer__status">
            <span className="mono-tag">
              TRYB RUCHU: {reducedMotion ? 'REDUCED MOTION (ŁAGODNY)' : 'FULL 120HZ CHOREOGRAPHY'}
            </span>
          </div>
        </footer>
      </div>
    </section>
  );
}
