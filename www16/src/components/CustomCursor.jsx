import React, { useEffect, useState } from 'react';
import { motion, useMotionValue, useSpring } from 'motion/react';

export function CustomCursor({ enabled = true }) {
  const [cursorLabel, setCursorLabel] = useState('');
  const [isPressed, setIsPressed] = useState(false);

  const rawX = useMotionValue(-120);
  const rawY = useMotionValue(-120);

  // Outer follower tracks with a crisp physical spring; inner dot tracks 1:1
  const ringX = useSpring(rawX, { stiffness: 390, damping: 28, mass: 0.4 });
  const ringY = useSpring(rawY, { stiffness: 390, damping: 28, mass: 0.4 });

  useEffect(() => {
    if (!enabled) return undefined;

    const onMove = (e) => {
      rawX.set(e.clientX);
      rawY.set(e.clientY);

      const target = e.target instanceof Element ? e.target.closest('[data-cursor]') : null;
      const nextLabel = target ? target.getAttribute('data-cursor') || '' : '';
      setCursorLabel((prev) => (prev === nextLabel ? prev : nextLabel));
    };

    const onDown = () => setIsPressed(true);
    const onUp = () => setIsPressed(false);

    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerdown', onDown, { passive: true });
    window.addEventListener('pointerup', onUp, { passive: true });

    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointerup', onUp);
    };
  }, [enabled, rawX, rawY]);

  if (!enabled) return null;

  const hasLabel = Boolean(cursorLabel);

  return (
    <>
      <motion.div
        className="aether-cursor-dot"
        aria-hidden="true"
        style={{ x: rawX, y: rawY }}
      />
      <motion.div
        className={`aether-cursor-ring ${hasLabel ? 'has-label' : ''} ${isPressed ? 'is-pressed' : ''}`}
        aria-hidden="true"
        style={{ x: ringX, y: ringY }}
      >
        <span className="aether-cursor-ring__circle" />
        <span className="aether-cursor-ring__pill">
          <span className="aether-cursor-ring__text">{cursorLabel}</span>
        </span>
      </motion.div>
    </>
  );
}
