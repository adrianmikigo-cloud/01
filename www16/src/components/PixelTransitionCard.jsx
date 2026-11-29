import React, { useMemo, useState } from 'react';

const COLS = 8;
const ROWS = 5;

// Genuine interruptible React Bits PixelTransition:
// Each mosaic cell renders its exact slice of the CAD wireframe over the Liquid Chrome render,
// transitioning ONLY transform + opacity via CSS transitions (100% interruptible mid-flight!).
export function PixelTransitionCard({ finePointer = true, reducedMotion = false }) {
  const [revealed, setRevealed] = useState(false);

  const cells = useMemo(() => {
    const arr = [];
    const cx = (COLS - 1) / 2;
    const cy = (ROWS - 1) / 2;
    for (let r = 0; r < ROWS; r += 1) {
      for (let c = 0; c < COLS; c += 1) {
        const dist = Math.hypot(c - cx, r - cy);
        const delayMs = reducedMotion ? 0 : Math.round(dist * 24);
        const bgX = COLS > 1 ? (c / (COLS - 1)) * 100 : 0;
        const bgY = ROWS > 1 ? (r / (ROWS - 1)) * 100 : 0;
        arr.push({
          id: `${r}-${c}`,
          delayMs,
          bgPos: `${bgX.toFixed(2)}% ${bgY.toFixed(2)}%`
        });
      }
    }
    return arr;
  }, [reducedMotion]);

  return (
    <div
      className={`pixel-card ${revealed ? 'is-revealed' : ''}`}
      data-cursor="CAD ⇄ CHROME"
      onPointerEnter={() => finePointer && setRevealed(true)}
      onPointerLeave={() => finePointer && setRevealed(false)}
      onClick={() => setRevealed((v) => !v)}
      role="button"
      tabIndex={0}
      aria-pressed={revealed}
      aria-label="Przełącz podgląd między siatką CAD a odlewem z ciekłego chromu"
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          setRevealed((v) => !v);
        }
      }}
    >
      <div className="pixel-card__stage">
        <img
          src="./media/pixel-rendered.jpg"
          alt="Fotorealistyczny odlew węzła toroidalnego z ciekłego chromu"
          className="pixel-card__img"
          loading="lazy"
        />

        <div
          className="pixel-card__grid"
          style={{
            gridTemplateColumns: `repeat(${COLS}, 1fr)`,
            gridTemplateRows: `repeat(${ROWS}, 1fr)`
          }}
          aria-hidden="true"
        >
          {cells.map((cell) => (
            <span
              key={cell.id}
              className="pixel-card__cell"
              style={{
                backgroundImage: "url('./media/pixel-wireframe.jpg')",
                backgroundSize: `${COLS * 100}% ${ROWS * 100}%`,
                backgroundPosition: cell.bgPos,
                transitionDelay: `${cell.delayMs}ms`
              }}
            />
          ))}
        </div>

        <div className="pixel-card__hud">
          <span className="mono-tag">
            {revealed ? 'STATE B // LIQUID CHROME RENDER' : 'STATE A // CAD TOPOLOGY MESH'}
          </span>
          <span className="pixel-card__hint">
            {finePointer ? 'Najedź lub kliknij' : 'Dotknij, aby odsłonić'}
          </span>
        </div>
      </div>
    </div>
  );
}
