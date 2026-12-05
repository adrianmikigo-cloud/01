import { useCallback, useEffect, useRef, useState } from 'react';
import { shotSize, type CameraState, type EasingId } from '../lib/cinema';
import { planShot, type PlanContext } from '../lib/cinemaPlan';
import type { ShotPreset } from '../data/cinema';
import { paintFrame } from '../lib/cinemaRender';
import { CopyButton } from './ui';

export interface CardShotConfig {
  duration: number;
  aspect: '16:9' | '9:16' | '4:3' | '1:1';
  easing: EasingId;
  zoomStart: number;
  zoomEnd: number;
  effects: string[];
}

interface Props {
  preset: ShotPreset;
  image: HTMLImageElement | null;
  imageW: number;
  imageH: number;
  context: PlanContext;
  config: CardShotConfig;
  framePrompt: string;
  videoPrompt: string;
  active: boolean;
  onPreview: () => void;
  onEdit: () => void;
  onFlow: () => void;
  onCopyVideo: () => void;
  onCopyFrame: () => void;
}

const ratioNum = (a: CardShotConfig['aspect']): number =>
  a === '16:9' ? 16 / 9 : a === '9:16' ? 9 / 16 : a === '4:3' ? 4 / 3 : 1;

/**
 * Draws the opening or closing frame of a shot from the source photograph.
 * Every card therefore shows a crop of the SAME photo — never a new image.
 */
export function ShotThumb({ image, imageW, imageH, cam, ratio, effects, label }: {
  image: HTMLImageElement | null; imageW: number; imageH: number;
  cam: CameraState; ratio: number; effects: string[]; label: string;
}) {
  const ref = useRef<HTMLCanvasElement>(null);

  const paint = useCallback(() => {
    const canvas = ref.current;
    if (!canvas || !image) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    paintFrame(ctx, {
      img: image, imageW, imageH, cam, frameRatio: ratio,
      width: canvas.width, height: canvas.height, effects, chrome: false,
    });
  }, [image, imageW, imageH, cam, ratio, effects]);

  useEffect(() => { paint(); }, [paint]);

  return (
    <div className="shot-thumb" aria-label={label}>
      <canvas ref={ref} width={260} height={Math.round(260 / ratio)} />
      <span>{label}</span>
    </div>
  );
}

export function ShotCard(p: Props) {
  const ratio = ratioNum(p.config.aspect);
  const plan = planShot(p.preset, p.context, {
    aspect: p.config.aspect, duration: p.config.duration, easing: p.config.easing,
    zoomStart: p.config.zoomStart, zoomEnd: p.config.zoomEnd,
  });
  const sizeEnd = shotSize(plan.end.zoom);
  const [copied, setCopied] = useState<'frame' | 'video' | null>(null);
  const stamp = (kind: 'frame' | 'video') => {
    setCopied(kind);
    window.setTimeout(() => setCopied(null), 1500);
  };

  return (
    <article className={`shot-card ${p.active ? 'active' : ''}`} style={{ ['--shot-accent' as string]: p.preset.accent }}>
      <header className="shot-card-head">
        <span className="shot-num">{String(p.preset.index).padStart(2, '0')}</span>
        <div className="shot-title">
          <b>{p.preset.name}</b>
          <small>{p.preset.summary}</small>
        </div>
      </header>

      <div className="shot-thumbs">
        <ShotThumb
          image={p.image} imageW={p.imageW} imageH={p.imageH}
          cam={plan.start} ratio={ratio} effects={p.config.effects} label="START"
        />
        <span className="shot-arrow" aria-hidden>→</span>
        <ShotThumb
          image={p.image} imageW={p.imageW} imageH={p.imageH}
          cam={plan.end} ratio={ratio} effects={p.config.effects} label="END"
        />
      </div>

      <dl className="shot-meta">
        <div><dt>Czas</dt><dd>{p.config.duration}s</dd></div>
        <div><dt>Zbliżenie</dt><dd>{Math.round(p.config.zoomStart * 100)} → {Math.round(p.config.zoomEnd * 100)} %</dd></div>
        <div><dt>Kadr</dt><dd>{p.config.aspect}</dd></div>
        <div><dt>Plan</dt><dd>{sizeEnd.replace('-', ' ')}</dd></div>
        <div><dt>Start/koniec</dt><dd>{(plan.start.zoom * 100).toFixed(0)}%</dd></div>
        <div><dt>Easing</dt><dd>{p.config.easing}</dd></div>
      </dl>

      <p className="shot-cam">{p.preset.cameraText}</p>

      <div className="shot-actions">
        <button className="btn small primary" onClick={p.onPreview} title="Odtwórz ruch kamery">▶ Podgląd</button>
        <button className="btn small" onClick={p.onEdit} title="Edytuj ustawienia tego ujęcia">✎ Edytuj</button>
        <button className="btn small" onClick={() => { p.onCopyVideo(); stamp('video'); }} title="Kopiuj prompt wideo (Google Flow)">
          {copied === 'video' ? '✓ skopiowano' : '⧉ KOPIUJ PROMPT'}
        </button>
        <button className="btn small flux" onClick={() => { p.onFlow(); stamp('frame'); }} title="Prompt i instrukcja dla Google Flow">
          {copied === 'frame' ? '✓ gotowe' : '▶ GOOGLE FLOW'}
        </button>
      </div>
      <div className="shot-actions-secondary">
        <button className="btn small ghost" onClick={() => { p.onCopyFrame(); stamp('frame'); }}>⧉ prompt klatki</button>
        <CopyButton small text={p.framePrompt} label="prompt PNG" />
      </div>
    </article>
  );
}

export { ratioNum };
