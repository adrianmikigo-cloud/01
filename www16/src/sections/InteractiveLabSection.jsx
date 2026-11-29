import React, { useState, useRef, useLayoutEffect } from 'react';
import { motion, useMotionValue, useTransform, animate } from 'motion/react';
import { Flip } from '../animations/gsapSetup.js';
import { ARCHIVE_ITEMS, GESTURE_CARDS } from '../utilities/studioData.js';
import { HoldToConfirmButton } from '../components/HoldToConfirmButton.jsx';

const CATEGORIES = ['Wszystkie', 'Spatial', 'Kinetic', 'Shaders', 'Editorial'];
const LAYOUT_MODES = [
  { id: 'grid', label: 'Siatka 3×2' },
  { id: 'list', label: 'Indeks studyjny' }
];

export function InteractiveLabSection({ reducedMotion, onTriggerToast }) {
  // --- Playground A: Genuine GSAP Flip Archive ---
  const [filterCat, setFilterCat] = useState('Wszystkie');
  const [layoutMode, setLayoutMode] = useState('grid');
  const archiveGridRef = useRef(null);
  const flipStateRef = useRef(null);

  const captureBeforeChange = (updater) => {
    if (!reducedMotion && archiveGridRef.current) {
      const targets = archiveGridRef.current.querySelectorAll('.flip-item');
      flipStateRef.current = Flip.getState(targets);
    }
    updater();
  };

  useLayoutEffect(() => {
    if (!flipStateRef.current || reducedMotion) return;
    const state = flipStateRef.current;
    flipStateRef.current = null;

    Flip.from(state, {
      duration: 0.46,
      ease: 'emilInOut',
      scale: true,
      stagger: 0.022,
      simple: true,
      onEnter: (elements) =>
        Flip.gsap?.fromTo?.(
          elements,
          { opacity: 0, scale: 0.94 },
          { opacity: 1, scale: 1, duration: 0.32 }
        )
    });
  }, [filterCat, layoutMode, reducedMotion]);

  const visibleArchive =
    filterCat === 'Wszystkie'
      ? ARCHIVE_ITEMS
      : ARCHIVE_ITEMS.filter((item) => item.discipline === filterCat);

  // --- Playground B: Motion 1:1 Gesture Deck ---
  const [deck, setDeck] = useState(GESTURE_CARDS);
  const dragX = useMotionValue(0);
  const dragRotate = useTransform(dragX, [-220, 0, 220], [-8, 0, 8]);
  const cardScaleHint = useTransform(dragX, [-180, 0, 180], [0.98, 1, 0.98]);

  const cycleTopCard = () => {
    dragX.set(0);
    setDeck((prev) => {
      if (prev.length <= 1) return prev;
      const [first, ...rest] = prev;
      return [...rest, first];
    });
  };

  const handleDragEnd = (_event, info) => {
    const passedDistance = Math.abs(info.offset.x) > 108;
    const passedVelocity = Math.abs(info.velocity.x) > 430;

    if (passedDistance || passedVelocity) {
      cycleTopCard();
    } else {
      animate(dragX, 0, {
        type: 'spring',
        duration: 0.48,
        bounce: reducedMotion ? 0 : 0.2,
        velocity: info.velocity.x
      });
    }
  };

  return (
    <section id="lab" className="lab-section">
      <div className="container">
        <div className="section-heading-row">
          <div>
            <span className="section-kicker">05 // INTERACTIVE MOTION LAB · GSAP FLIP &amp; GESTURES</span>
            <h2 className="section-title">Przetestuj inwersję layoutu oraz fizykę bezpośredniego dotyku.</h2>
          </div>
          <p className="section-lead">
            Po lewej: algorytm GSAP Flip płynnie przemieszczający elementy archiwum między układami. Po prawej: talia gestów Motion z prowadzeniem 1:1 i sprężyną uwzględniającą prędkość odrzutu.
          </p>
        </div>

        <div className="lab-split">
          {/* Left Column: GSAP Flip Archive */}
          <div className="lab-panel">
            <div className="lab-panel__top">
              <div>
                <span className="mono-tag">PLAYGROUND A // GSAP FLIP PLUGIN</span>
                <h3>Choreografia Archiwum</h3>
              </div>

              <div className="flip-mode-toggle" role="group" aria-label="Układ archiwum">
                {LAYOUT_MODES.map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    className={`mini-chip ${layoutMode === m.id ? 'is-active' : ''}`}
                    onClick={() => captureBeforeChange(() => setLayoutMode(m.id))}
                  >
                    {m.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="flip-filter-bar" role="tablist" aria-label="Filtruj dyscypliny">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  role="tab"
                  aria-selected={filterCat === cat}
                  className={`filter-pill ${filterCat === cat ? 'is-active' : ''}`}
                  onClick={() => captureBeforeChange(() => setFilterCat(cat))}
                >
                  {cat}
                </button>
              ))}
            </div>

            <div
              ref={archiveGridRef}
              className={`flip-archive flip-archive--${layoutMode}`}
            >
              {visibleArchive.map((item) => (
                <div
                  key={item.id}
                  data-flip-id={item.id}
                  className="flip-item"
                >
                  <img src={item.image} alt={item.title} className="flip-item__thumb" loading="lazy" />
                  <div className="flip-item__info">
                    <span className="mono-tag">{item.code} · {item.discipline}</span>
                    <strong>{item.title}</strong>
                    <small>{item.year} · {item.duration}</small>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Right Column: Motion 1:1 Drag Deck + Asymmetric Hold */}
          <div className="lab-panel">
            <div className="lab-panel__top">
              <div>
                <span className="mono-tag">PLAYGROUND B // MOTION GESTURES &amp; SPRINGS</span>
                <h3>Talia Fizyki 1:1</h3>
              </div>
              <button type="button" className="mini-chip" onClick={cycleTopCard}>
                Następna karta ↻
              </button>
            </div>

            <div className="gesture-deck" data-cursor="DRAG ↔">
              {deck.slice(0, 3).reverse().map((card, revIdx, arr) => {
                const stackIndex = arr.length - 1 - revIdx;
                const isTop = stackIndex === 0;

                return (
                  <motion.article
                    key={card.id}
                    layout
                    className={`gesture-card ${isTop ? 'is-top' : ''}`}
                    style={
                      isTop
                        ? {
                            x: dragX,
                            rotate: reducedMotion ? 0 : dragRotate,
                            scale: cardScaleHint,
                            zIndex: 10
                          }
                        : {
                            zIndex: 10 - stackIndex
                          }
                    }
                    animate={
                      isTop
                        ? { y: 0, opacity: 1 }
                        : {
                            y: stackIndex * 14,
                            scale: 1 - stackIndex * 0.045,
                            opacity: 1 - stackIndex * 0.22
                          }
                    }
                    transition={{ type: 'spring', duration: 0.45, bounce: 0.14 }}
                    drag={isTop ? 'x' : false}
                    dragConstraints={{ left: 0, right: 0 }}
                    dragElastic={0.22}
                    dragMomentum={false}
                    onDragEnd={isTop ? handleDragEnd : undefined}
                  >
                    <div className="gesture-card__media">
                      <img src={card.image} alt={card.title} draggable={false} />
                      <span className="gesture-card__badge">{card.badge}</span>
                    </div>
                    <div className="gesture-card__content">
                      <h4>{card.title}</h4>
                      <p>{card.detail}</p>
                      <span className="mono-tag">{card.spec}</span>
                    </div>
                  </motion.article>
                );
              })}
            </div>

            <div className="hold-action-row">
              <HoldToConfirmButton
                onComplete={() =>
                  onTriggerToast?.(
                    'Showreel 2026 gotowy — asymetryczny gest Hold-to-Launch zakończony sukcesem.'
                  )
                }
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
