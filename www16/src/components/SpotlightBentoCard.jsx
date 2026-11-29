import React, { useRef } from 'react';

// React Bits SpotlightCard + Magic UI BorderBeam + GPU 3D Tilt.
// Writes directly to leaf overlay style & card transform — ZERO inherited CSS variable storms
// and ZERO React state updates per pointermove!
export function SpotlightBentoCard({
  children,
  className = '',
  borderBeam = false,
  tilt = false,
  allow3DTilt = false,
  finePointer = false,
  cursorLabel
}) {
  const cardRef = useRef(null);
  const spotlightRef = useRef(null);

  const handlePointerMove = (e) => {
    if (!finePointer || !cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    if (spotlightRef.current) {
      spotlightRef.current.style.opacity = '1';
      spotlightRef.current.style.background = `radial-gradient(380px circle at ${x}px ${y}px, var(--spotlight-glow), transparent 70%)`;
    }

    if (tilt && allow3DTilt) {
      const nx = (x / rect.width - 0.5) * 2;
      const ny = (y / rect.height - 0.5) * 2;
      const rotX = (-ny * 4.5).toFixed(2);
      const rotY = (nx * 5.5).toFixed(2);
      cardRef.current.style.transform = `perspective(960px) rotateX(${rotX}deg) rotateY(${rotY}deg) scale3d(1.01, 1.01, 1.01)`;
    }
  };

  const handlePointerLeave = () => {
    if (spotlightRef.current) {
      spotlightRef.current.style.opacity = '0';
    }
    if (cardRef.current && tilt) {
      cardRef.current.style.transform = 'perspective(960px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)';
    }
  };

  return (
    <article
      ref={cardRef}
      data-cursor={cursorLabel}
      className={`spotlight-card ${borderBeam ? 'has-border-beam' : ''} ${className}`}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
    >
      {borderBeam && <div className="border-beam-track" aria-hidden="true" />}
      <div ref={spotlightRef} className="spotlight-card__glow" aria-hidden="true" />
      <div className="spotlight-card__inner">{children}</div>
    </article>
  );
}
