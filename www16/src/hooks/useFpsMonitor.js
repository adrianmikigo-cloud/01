import { useEffect } from 'react';

// Updates a DOM node directly via ref every ~650ms — zero React re-renders.
export function useFpsMonitor(nodeRef, enabled = true) {
  useEffect(() => {
    if (!enabled) return undefined;
    let rafId = 0;
    let frames = 0;
    let lastSample = performance.now();

    const tick = (now) => {
      frames += 1;
      const elapsed = now - lastSample;
      if (elapsed >= 650) {
        const fps = Math.min(144, Math.round((frames * 1000) / elapsed));
        if (nodeRef.current) {
          nodeRef.current.textContent = `${fps} FPS`;
        }
        frames = 0;
        lastSample = now;
      }
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [nodeRef, enabled]);
}
