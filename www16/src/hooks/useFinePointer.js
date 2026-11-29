import { useState, useEffect } from 'react';
import { hasFinePointerNow, prefersReducedMotionNow, isLowPowerDevice } from '../utilities/math.js';

export function useMotionEnvironment() {
  const [finePointer, setFinePointer] = useState(hasFinePointerNow);
  const [reducedMotion, setReducedMotion] = useState(prefersReducedMotionNow);
  const [lowPower] = useState(isLowPowerDevice);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return undefined;

    const pointerMq = window.matchMedia('(hover: hover) and (pointer: fine)');
    const motionMq = window.matchMedia('(prefers-reduced-motion: reduce)');

    const onPointerChange = (e) => setFinePointer(e.matches);
    const onMotionChange = (e) => setReducedMotion(e.matches);

    pointerMq.addEventListener('change', onPointerChange);
    motionMq.addEventListener('change', onMotionChange);

    return () => {
      pointerMq.removeEventListener('change', onPointerChange);
      motionMq.removeEventListener('change', onMotionChange);
    };
  }, []);

  return {
    finePointer,
    reducedMotion,
    lowPower,
    allow3DTilt: finePointer && !reducedMotion && !lowPower
  };
}
