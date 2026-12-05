import { useMemo, useState } from 'react';
import { useStudio } from '../store/studio';
import { ANIM_ASPECTS, CAMERA_MOVES, DURATIONS, EFFECTS, cameraMoveById, effectById, type AnimAspect, type Duration } from '../data/animation';
import { buildAnimationPrompt } from '../lib/prompts';
import { Card, CopyButton, Empty, Field, Modal, PromptBox, fmtDate } from '../components/ui';
import { VariantThumb } from '../components/Thumb';
import type { Variant } from '../lib/types';
import { downloadUrl } from '../lib/images';

const strengthOf = { subtle: 'Subtle', natural: 'Natural', bold: 'Bold' } as const;

export function Animation() {
  const { variants, animations, activeProjectId, addAnimation, deleteAnimation, notify } = useStudio();
  const projectVariants = variants.filter((v) => v.projectId === activeProjectId);
  const [variantId, setVariantId] = useState<string | null>(null);
  const variant: Variant | undefined = projectVariants.find((v) => v.id === variantId) ?? projectVariants[0];

  const [camera, setCamera] = useState('slow-zoom-in');
  const [effects, setEffects] = useState<string[]>(['clouds', 'light-rays']);
  const [duration, setDuration] = useState<Duration>(8);
  const [aspect, setAspect] = useState<AnimAspect>('16:9');
  const [strength, setStrength] = useState<'subtle' | 'natural' | 'bold'>('natural');
  const [extra, setExtra] = useState('');
  const [saved, setSaved] = useState(false);
  const [openPrompt, setOpenPrompt] = useState<string | null>(null);

  const cam = cameraMoveById(camera) ?? CAMERA_MOVES[0];
  const fx = useMemo(() => effects.map((id) => effectById(id)).filter((e): e is NonNullable<typeof e> => !!e), [effects]);
  const prompt = useMemo(() => buildAnimationPrompt({
    imageName: variant?.name ?? 'selected frame',
    camera: cam,
    effects: fx,
    duration,
    aspect,
    motionStrength: strength,
    extra,
  }), [variant?.name, cam, fx, duration, aspect, strength, extra]);

  const toggleFx = (id: string) => setEffects((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id]));

  const save = async () => {
    if (!variant) return;
    await addAnimation({
      projectId: variant.projectId,
      sourceId: variant.sourceId,
      variantId: variant.id,
      imageName: variant.name || variant.styleName,
      cameraId: cam.id,
      effectIds: effects,
      duration,
      aspect,
      prompt,
    });
    setSaved(true);
    notify('Animation prompt saved to the project');
    window.setTimeout(() => setSaved(false), 1800);
  };

  const projectAnims = animations.filter((a) => a.projectId === activeProjectId);

  return (
    <>
      <div className="row" style={{ justifyContent: 'space-between' }}>
        <div>
          <h1>Animation preparation</h1>
          <p className="hint" style={{ marginTop: 4 }}>Turn a finished frame into a complete Google Flow prompt — camera move, atmosphere, duration and format.</p>
        </div>
        <span className="chip accent">Google Flow ready</span>
      </div>

      {projectVariants.length === 0 ? (
        <Empty icon="🎞" title="No images to animate yet" text="Any styled image or camera frame can become an animation prompt. Create one in the Style generator first." />
      ) : (
        <div className="split">
          <div className="stack">
            <Card title="Choose the frame" sub="The still image that will be animated">
              <div className="thumb-grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(112px, 1fr))' }}>
                {projectVariants.slice(0, 18).map((v) => (
                  <div
                    key={v.id}
                    style={{ outline: v.id === variant?.id ? '2px solid var(--accent)' : 'none', borderRadius: 13, outlineOffset: 2 }}
                    onClick={() => setVariantId(v.id)}
                  >
                    <VariantThumb variant={v} />
                  </div>
                ))}
              </div>
            </Card>

            <Card title="Camera movement">
              <div className="grid-3">
                {CAMERA_MOVES.map((c) => (
                  <button key={c.id} className={`style-card ${camera === c.id ? 'on' : ''}`} onClick={() => setCamera(c.id)} aria-pressed={camera === c.id}>
                    <span className="pick" aria-hidden>✓</span>
                    <b>{c.name}</b>
                    <small>{c.text}</small>
                  </button>
                ))}
              </div>
            </Card>

            <Card title="Atmosphere & effects" sub="Select any combination — each one is written into the prompt">
              <div className="grid-3" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))' }}>
                {EFFECTS.map((e) => (
                  <button key={e.id} className={`check ${effects.includes(e.id) ? 'on' : ''}`} onClick={() => toggleFx(e.id)} style={{ textAlign: 'left', cursor: 'pointer' }} aria-pressed={effects.includes(e.id)}>
                    <input type="checkbox" readOnly checked={effects.includes(e.id)} tabIndex={-1} />
                    <span><b>{e.name}</b><br /><span className="hint">{e.text}</span></span>
                  </button>
                ))}
              </div>
            </Card>

            <Card title="Generated prompt" sub="Full English prompt for Google Flow">
              <div className="row" style={{ marginBottom: 8 }}>
                <CopyButton text={prompt} label="Copy for Google Flow" />
                <button className="btn" onClick={() => void save()}>{saved ? '✓ Saved' : '💾 Save to project'}</button>
              </div>
              <PromptBox text={prompt} />
            </Card>
          </div>

          <div className="stack">
            <Card tight title="Timing & format">
              <div className="stack">
                <Field label="Duration">
                  <div className="seg">
                    {DURATIONS.map((d) => (
                      <button key={d} className={duration === d ? 'on' : ''} onClick={() => setDuration(d)}>{d}s</button>
                    ))}
                  </div>
                </Field>
                <Field label="Format">
                  <div className="seg">
                    {ANIM_ASPECTS.map((a) => (
                      <button key={a} className={aspect === a ? 'on' : ''} onClick={() => setAspect(a)}>{a}</button>
                    ))}
                  </div>
                </Field>
                <Field label="Motion strength">
                  <div className="seg">
                    {(['subtle', 'natural', 'bold'] as const).map((s) => (
                      <button key={s} className={strength === s ? 'on' : ''} onClick={() => setStrength(s)}>{strengthOf[s]}</button>
                    ))}
                  </div>
                </Field>
                <Field label="Extra direction (optional)">
                  <textarea className="textarea" placeholder="e.g. keep the trams, add a slow flock of birds" value={extra} onChange={(e) => setExtra(e.target.value)} />
                </Field>
              </div>
            </Card>

            <Card title="Saved animation prompts" sub={`${projectAnims.length} in this project`}>
              {projectAnims.length === 0
                ? <p className="hint">Saved prompts appear here and can be re-copied any time.</p>
                : (
                  <div className="stack" style={{ gap: 4 }}>
                    {projectAnims.map((a) => (
                      <div key={a.id} className="list-row">
                        <span aria-hidden>🎞</span>
                        <div style={{ minWidth: 0 }}>
                          <div className="name" style={{ fontSize: 12.5 }}>{cameraMoveById(a.cameraId)?.name ?? a.cameraId} · {a.duration}s · {a.aspect}</div>
                          <div className="sub">{a.imageName} · {fmtDate(a.createdAt)}</div>
                        </div>
                        <div className="spacer" />
                        <button className="btn small" onClick={() => setOpenPrompt(a.prompt)} title="View prompt">👁</button>
                        <button className="btn small" onClick={async () => { await downloadUrl(URL.createObjectURL(new Blob([a.prompt], { type: 'text/plain' })), `${a.imageName}-${a.cameraId}.txt`); }} title="Download .txt">⤓</button>
                        <button className="btn small danger" onClick={() => { void deleteAnimation(a.id); notify('Prompt deleted'); }} title="Delete">✕</button>
                      </div>
                    ))}
                  </div>
                )}
            </Card>
          </div>
        </div>
      )}

      {openPrompt && (
        <Modal title="Animation prompt" onClose={() => setOpenPrompt(null)}>
          <PromptBox text={openPrompt} />
          <div className="row"><CopyButton text={openPrompt} /></div>
        </Modal>
      )}
    </>
  );
}
