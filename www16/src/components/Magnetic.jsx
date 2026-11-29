import React, { useRef } from 'react';
import { motion, useMotionValue, useSpring } from 'motion/react';

// React Bits-inspired Magnet component.
// Uses MotionValues + Spring so pointer tracking never triggers React re-renders.
export function Magnetic({ children, strength = 0.28, enabled = true, className = '' }) {
  const wrapRef = useRef(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);

  const springX = useSpring(x, { stiffness: 240, damping: 19, mass: 0.45 });
  const springY = useSpring(y, { stiffness: 240, damping: 19, mass: 0.45 });

  const handleMove = (e) => {
    if (!enabled || !wrapRef.current) return;
    const rect = wrapRef.current.getBoundingClientRect();
    const dx = e.clientX - (rect.left + rect.width / 2);
    const dy = e.clientY - (rect.top + rect.height / 2);
    x.set(dx * strength);
    y.set(dy * strength);
  };

  const handleLeave = () => {
    x.set(0);
    y.set(0);
  };

  return (
    <motion.div
      ref={wrapRef}
      className={`magnetic-wrap ${className}`}
      style={enabled ? { x: springX, y: springY } : undefined}
      onPointerMove={handleMove}
      onPointerLeave={handleLeave}
    >
      {children}
    </motion.div>
  );
}
