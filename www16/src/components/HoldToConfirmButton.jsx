import React, { useRef, useState } from 'react';

// Emil Kowalski's Asymmetric Hold-to-Confirm / Hold-to-Launch pattern:
// - Hold phase: 1600ms linear (honest visualization of elapsed time)
// - Release before completion: 180ms cubic-bezier(0.23, 1, 0.32, 1) instant snap-back
export function HoldToConfirmButton({ onComplete, label = 'Przytrzymaj, aby uruchomić Showreel 2026' }) {
  const [holding, setHolding] = useState(false);
  const [completed, setCompleted] = useState(false);
  const timerRef = useRef(null);

  const startHold = () => {
    if (completed) {
      setCompleted(false);
      return;
    }
    setHolding(true);
    clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => {
      setHolding(false);
      setCompleted(true);
      onComplete?.();
    }, 1600);
  };

  const cancelHold = () => {
    clearTimeout(timerRef.current);
    setHolding(false);
  };

  return (
    <button
      type="button"
      data-cursor="HOLD 1.6S"
      className={`hold-btn ${holding ? 'is-holding' : ''} ${completed ? 'is-completed' : ''}`}
      onPointerDown={startHold}
      onPointerUp={cancelHold}
      onPointerLeave={cancelHold}
      onPointerCancel={cancelHold}
      onKeyDown={(e) => {
        if ((e.key === 'Enter' || e.key === ' ') && !e.repeat) startHold();
      }}
      onKeyUp={(e) => {
        if (e.key === 'Enter' || e.key === ' ') cancelHold();
      }}
    >
      <span className="hold-btn__fill" aria-hidden="true" />
      <span className="hold-btn__text">
        {completed ? '✓ Showreel Aktywowany — Kliknij, aby zresetować' : label}
      </span>
    </button>
  );
}
