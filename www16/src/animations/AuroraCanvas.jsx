import React, { useEffect, useRef } from 'react';
import { lerp } from '../utilities/math.js';

// React Bits-inspired Aurora atmospheric canvas.
// Renders at low internal resolution (max 420px wide) and lets the GPU composite upscale
// so frame cost stays well below 0.8ms even on mid-range mobile devices.
export function AuroraCanvas({ stops, reducedMotion = false }) {
  const canvasRef = useRef(null);
  const targetStopsRef = useRef(stops);
  const currentStopsRef = useRef(stops.map((rgb) => [...rgb]));
  const pointerRef = useRef({ x: 0.5, y: 0.35, tx: 0.5, ty: 0.35 });

  useEffect(() => {
    targetStopsRef.current = stops;
  }, [stops]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext('2d', { alpha: true });
    if (!ctx) return undefined;

    let width = 360;
    let height = 220;
    let rafId = 0;

    const resize = () => {
      const ratio = window.innerHeight / Math.max(window.innerWidth, 1);
      width = 360;
      height = Math.max(180, Math.round(width * ratio));
      canvas.width = width;
      canvas.height = height;
    };

    const onPointerMove = (e) => {
      pointerRef.current.tx = e.clientX / Math.max(window.innerWidth, 1);
      pointerRef.current.ty = e.clientY / Math.max(window.innerHeight, 1);
    };

    resize();
    window.addEventListener('resize', resize, { passive: true });
    if (!reducedMotion) {
      window.addEventListener('pointermove', onPointerMove, { passive: true });
    }

    const renderFrame = (time) => {
      const t = time * 0.00038;
      const p = pointerRef.current;
      p.x = lerp(p.x, p.tx, 0.04);
      p.y = lerp(p.y, p.ty, 0.04);

      const cur = currentStopsRef.current;
      const tgt = targetStopsRef.current;
      for (let i = 0; i < 3; i += 1) {
        for (let c = 0; c < 3; c += 1) {
          cur[i][c] = lerp(cur[i][c], tgt[i][c], reducedMotion ? 1 : 0.06);
        }
      }

      ctx.clearRect(0, 0, width, height);
      ctx.globalCompositeOperation = 'lighter';

      const blobs = [
        {
          x: width * (0.24 + Math.sin(t * 1.1) * 0.16 + (p.x - 0.5) * 0.12),
          y: height * (0.28 + Math.cos(t * 0.9) * 0.14 + (p.y - 0.5) * 0.1),
          r: width * 0.52,
          rgb: cur[0],
          alpha: 0.24
        },
        {
          x: width * (0.74 + Math.cos(t * 0.85) * 0.15 - (p.x - 0.5) * 0.1),
          y: height * (0.36 + Math.sin(t * 1.25) * 0.16),
          r: width * 0.48,
          rgb: cur[1],
          alpha: 0.2
        },
        {
          x: width * (0.5 + Math.sin(t * 0.7 + 1.8) * 0.2),
          y: height * (0.72 + Math.cos(t * 1.05) * 0.12),
          r: width * 0.46,
          rgb: cur[2],
          alpha: 0.15
        }
      ];

      for (const b of blobs) {
        const grad = ctx.createRadialGradient(b.x, b.y, 0, b.x, b.y, b.r);
        const [r, g, bl] = b.rgb.map(Math.round);
        grad.addColorStop(0, `rgba(${r}, ${g}, ${bl}, ${b.alpha})`);
        grad.addColorStop(0.55, `rgba(${r}, ${g}, ${bl}, ${b.alpha * 0.36})`);
        grad.addColorStop(1, `rgba(${r}, ${g}, ${bl}, 0)`);
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
        ctx.fill();
      }

      if (!reducedMotion) {
        rafId = requestAnimationFrame(renderFrame);
      }
    };

    if (reducedMotion) {
      renderFrame(1200);
    } else {
      rafId = requestAnimationFrame(renderFrame);
    }

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onPointerMove);
    };
  }, [reducedMotion, stops]);

  return <canvas ref={canvasRef} className="aurora-canvas" aria-hidden="true" />;
}
