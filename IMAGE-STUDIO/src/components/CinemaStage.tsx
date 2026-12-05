import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { clamp, visibleRect, type CameraState, type CinemaAspect } from '../lib/cinema';

export type StageTool = 'move' | 'select' | 'focus' | 'foreground';

export type StageRenderer = (ctx: CanvasRenderingContext2D, width: number, height: number, cam: CameraState) => void;

interface Props {
  imageW: number;
  imageH: number;
  aspect: CinemaAspect;
  frameRatio: number;
  cam: CameraState;
  tool: StageTool;
  subject: { x: number; y: number; w: number; h: number };
  focus: { x: number; y: number };
  foreground: Array<{ x: number; y: number }> | null;
  render: StageRenderer;
  /** bumps the canvas even when nothing else changed (e.g. effects toggled) */
  version?: string | number;
  showFrame: boolean;
  showThirds: boolean;
  onCamera: (cam: CameraState) => void;
  onSubject: (rect: { x: number; y: number; w: number; h: number }) => void;
  onFocus: (p: { x: number; y: number }) => void;
  onForeground: (poly: Array<{ x: number; y: number }> | null) => void;
  onEndDrag?: () => void;
}

interface Drag {
  kind: 'pan' | 'select' | 'focus' | 'mask';
  startX: number;
  startY: number;
  cam: CameraState;
  points?: Array<{ x: number; y: number }>;
  moved?: boolean;
}

const clamp01 = (v: number) => clamp(v, 0, 1);

export function CinemaStage(p: Props) {
  const wrap = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [box, setBox] = useState({ w: 0, h: 0 });
  const [drag, setDrag] = useState<Drag | null>(null);
  const pointers = useRef(new Map<number, { x: number; y: number }>());
  const pinch = useRef<{ dist: number; zoom: number } | null>(null);

  useEffect(() => {
    const el = wrap.current;
    if (!el) return;
    const measure = () => setBox({ w: el.clientWidth, h: el.clientHeight });
    measure();
    if (typeof ResizeObserver === 'undefined') {
      // very old browsers: fall back to window resize
      window.addEventListener('resize', measure);
      return () => window.removeEventListener('resize', measure);
    }
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const stage = useMemo(() => {
    const maxW = Math.max(80, box.w - 4);
    const maxH = Math.max(60, box.h - 4);
    let w = maxW;
    let h = w / p.frameRatio;
    if (h > maxH) { h = maxH; w = h * p.frameRatio; }
    return { w: Math.round(w), h: Math.round(h) };
  }, [box.w, box.h, p.frameRatio]);

  /* draw the photograph through the camera */
  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas || stage.w < 4) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const w = Math.round(stage.w * dpr);
    const h = Math.round(stage.h * dpr);
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    p.render(ctx, w, h, p.cam);
  }, [p, stage.w, stage.h]);

  useEffect(() => { draw(); }, [draw, p.cam, p.version]);

  const imageRatio = p.imageW / Math.max(1, p.imageH);
  const rect = visibleRect(p.cam, imageRatio, p.frameRatio);

  const toNorm = (clientX: number, clientY: number, el: HTMLElement) => {
    const r = el.getBoundingClientRect();
    return {
      x: clamp01((clientX - r.left) / Math.max(1, r.width)),
      y: clamp01((clientY - r.top) / Math.max(1, r.height)),
    };
  };

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = e.currentTarget;
    el.setPointerCapture(e.pointerId);
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pointers.current.size === 2) {
      // two fingers: pinch to zoom, no crop edits
      const [a, b] = [...pointers.current.values()];
      pinch.current = { dist: Math.hypot(a.x - b.x, a.y - b.y), zoom: p.cam.zoom };
      setDrag(null);
      return;
    }
    const n = toNorm(e.clientX, e.clientY, el);
    if (p.tool === 'select') {
      p.onSubject({ x: n.x, y: n.y, w: 0, h: 0 });
      setDrag({ kind: 'select', startX: n.x, startY: n.y, cam: p.cam });
    } else if (p.tool === 'foreground') {
      const pts = [...(p.foreground ?? []), n];
      p.onForeground(pts);
      setDrag({ kind: 'mask', startX: n.x, startY: n.y, cam: p.cam, points: pts });
    } else if (p.tool === 'focus') {
      p.onFocus(n);
      setDrag({ kind: 'focus', startX: n.x, startY: n.y, cam: p.cam });
    } else {
      setDrag({ kind: 'pan', startX: n.x, startY: n.y, cam: p.cam });
    }
  };

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (pointers.current.has(e.pointerId)) pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pinch.current && pointers.current.size >= 2) {
      const [a, b] = [...pointers.current.values()];
      const dist = Math.hypot(a.x - b.x, a.y - b.y);
      const factor = dist / Math.max(1, pinch.current.dist);
      p.onCamera({ ...p.cam, zoom: clamp(pinch.current.zoom * factor, 1, 14) });
      return;
    }
    if (!drag) return;
    const el = e.currentTarget;
    const n = toNorm(e.clientX, e.clientY, el);
    const moved = Math.abs(n.x - drag.startX) > 0.003 || Math.abs(n.y - drag.startY) > 0.003;
    if (drag.kind === 'pan') {
      const dx = (n.x - drag.startX) * rect.w;
      const dy = (n.y - drag.startY) * rect.h;
      // dragging the picture moves the camera the other way
      p.onCamera({ ...drag.cam, cx: drag.cam.cx - dx, cy: drag.cam.cy - dy });
    } else if (drag.kind === 'select') {
      p.onSubject({
        x: Math.min(drag.startX, n.x),
        y: Math.min(drag.startY, n.y),
        w: Math.abs(n.x - drag.startX),
        h: Math.abs(n.y - drag.startY),
      });
      if (moved && !drag.moved) setDrag({ ...drag, moved: true });
    } else if (drag.kind === 'focus') {
      p.onFocus(n);
    } else if (drag.kind === 'mask') {
      const pts = [...(drag.points ?? []), n];
      setDrag({ ...drag, points: pts });
      p.onForeground(pts);
    }
  };

  const onPointerUp = (e?: React.PointerEvent<HTMLDivElement>) => {
    if (e) pointers.current.delete(e.pointerId);
    if (pointers.current.size < 2) pinch.current = null;
    if (drag?.kind === 'select' && !drag.moved) {
      // a click without dragging = a default 24 %-wide building box centred there
      const w = 0.24;
      const h = Math.min(0.6, (w * p.imageW) / Math.max(1, p.imageH) * 1.2);
      p.onSubject({ x: clamp01(drag.startX - w / 2), y: clamp01(drag.startY - h / 2), w, h });
    }
    setDrag(null);
    p.onEndDrag?.();
  };

  const onWheel = (e: React.WheelEvent) => {
    e.preventDefault();
    const factor = Math.exp(-e.deltaY * 0.0016);
    p.onCamera({ ...p.cam, zoom: clamp(p.cam.zoom * factor, 1, 14) });
  };

  const pctLeft = rect.x * 100;
  const pctTop = rect.y * 100;

  return (
    <div className="cine-stage-wrap" ref={wrap} data-aspect={p.aspect}>
      <div
        className="cine-stage"
        style={{ width: stage.w, height: stage.h }}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        onWheel={onWheel}
        data-tool={p.tool}
        role="application"
        aria-label="Edytor kadru — przeciągnij, aby przesunąć, kółko myszy, aby przybliżyć"
      >
        <canvas ref={canvasRef} className="cine-canvas" width={stage.w} height={stage.h} />

        <span className="cine-safe" aria-hidden />

        <div
          className="cine-crop"
          aria-hidden
          style={{ clipPath: `inset(${pctTop}% ${100 - pctLeft - rect.w * 100}% ${100 - pctTop - rect.h * 100}% ${pctLeft}%)` }}
        />

        {p.showThirds && (
          <div className="cine-thirds" aria-hidden>
            <i style={{ left: '33.33%' }} /><i style={{ left: '66.66%' }} />
            <b style={{ top: '33.33%' }} /><b style={{ top: '66.66%' }} />
          </div>
        )}

        {p.subject.w > 0.005 && p.subject.h > 0.005 && (
          <div
            className="cine-subject"
            style={{
              left: `${p.subject.x * 100}%`, top: `${p.subject.y * 100}%`,
              width: `${p.subject.w * 100}%`, height: `${p.subject.h * 100}%`,
            }}
          >
            <span className="cine-subject-label">Budynek</span>
            <i className="h tl" /><i className="h tr" /><i className="h bl" /><i className="h br" />
          </div>
        )}

        <span className="cine-focus" style={{ left: `${p.focus.x * 100}%`, top: `${p.focus.y * 100}%` }} aria-hidden />

        {p.foreground && p.foreground.length > 1 && (
          <svg className="cine-fg" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden>
            <polygon
              points={p.foreground.map((pt) => `${pt.x * 100},${pt.y * 100}`).join(' ')}
              fill="rgba(127,214,193,0.16)" stroke="#7fd6c1" strokeWidth="0.35" strokeDasharray="1.2 0.9"
            />
          </svg>
        )}

        <div className="cine-hud">
          <span>{p.aspect}</span>
          <span>{(p.cam.zoom * 100).toFixed(0)} %</span>
          <span>{rect.w < 0.999 ? `${Math.round(rect.w * 100)} % szerokości` : 'pełne zdjęcie'}</span>
        </div>
      </div>
    </div>
  );
}
