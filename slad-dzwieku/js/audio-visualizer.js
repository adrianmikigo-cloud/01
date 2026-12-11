import { audioEffects, drawAudioEffect } from './audio-effects.js';
const prefersReducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

// Four bars of synthesized kick, bass and percussion; no audio asset required.
function makeDemo(context) {
  const rate = context.sampleRate;
  const beat = 60 / 106;
  const buffer = context.createBuffer(1, Math.round(rate * beat * 16), rate);
  const samples = buffer.getChannelData(0);
  let seed = 123456;
  for (let i = 0; i < samples.length; i++) {
    const t = i / rate;
    const step = Math.floor(t / beat);
    const phase = t - step * beat;
    const halfBeat = phase % (beat / 2);
    const note = [55, 65.41, 49, 73.42][Math.min(3, step >> 2)];
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    const noise = seed / 2147483648 - 1;
    const kick = .42 * Math.sin(2 * Math.PI * (47 * phase + 1.5 * (1 - Math.exp(-45 * phase)))) * Math.exp(-16 * phase);
    const bass = .22 * (Math.sin(2 * Math.PI * note * halfBeat) + .25 * Math.sin(4 * Math.PI * note * halfBeat)) * Math.exp(-8 * halfBeat) * Math.min(1, halfBeat * 230, (beat / 2 - halfBeat) * 230);
    const hat = noise * Math.exp(-85 * halfBeat) * (phase < beat / 2 ? .06 : .17);
    const snare = step % 2 ? noise * Math.exp(-23 * phase) * .16 : 0;
    const fade = Math.min(1, i / (rate * .005), (samples.length - i - 1) / (rate * .008));
    samples[i] = (kick + bass + hat + snare) * fade;
  }
  return buffer;
}

const panel = document.querySelector('[data-audio-visualizer]');
if (panel) {
  const button = panel.querySelector('button');
  const status = panel.querySelector('[role="status"]');
  const effect = panel.querySelector('select');
  const description = panel.querySelector('[data-effect-description]');

  const canvas = panel.querySelector('canvas');
  const pen = canvas.getContext('2d');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let context, analyser, buffer, gain, source;
  let offset = 0, started = 0, frame = null, visible = true;
  let width = 0, height = 0, accent = '#64e9ff', secondary = '#a49bff';
  const spectrum = new Uint8Array(512);
  const wave = new Uint8Array(1024);

  function palette() {
    const css = getComputedStyle(panel);
    accent = css.getPropertyValue('--accent').trim() || '#64e9ff';
    secondary = css.getPropertyValue('--accent-2').trim() || '#a49bff';
  }

  function paint(active = false) {
    if (!pen || !width || !height) return;
    if (active) {
      analyser.getByteFrequencyData(spectrum);
      analyser.getByteTimeDomainData(wave);
    }
    const bass = active ? (spectrum[1] + spectrum[2] + spectrum[3]) / 765 : 0;
    const x = width / 2, y = height / 2;
    const radius = Math.min(width, height) * (.26 + .045 * bass);
    pen.clearRect(0, 0, width, height);
    const mode = effect.value;
    if (mode !== 'pulse') {
      drawAudioEffect(mode, {
        pen, width, height, accent, secondary, bass,
        band: (t) => active ? spectrum[1 + Math.floor(t * t * 205)] / 255 : (.32 + .27 * Math.cos(t * 26) ** 2) * (1 - .68 * t),
        sample: (t) => active ? (wave[Math.floor(t * (wave.length - 1))] - 128) / 128 : .44 * Math.sin(t * 37) * Math.sin(t * Math.PI)
      });
      return;
    }
    for (let ring = 1; ring <= 4; ring++) {
      pen.beginPath();
      pen.globalAlpha = .11 + ring * .025;
      pen.strokeStyle = ring % 2 ? accent : secondary;
      pen.lineWidth = 1;
      pen.arc(x, y, radius * (.62 + ring * .19), 0, Math.PI * 2);
      pen.stroke();
    }
    for (let i = 0; i < 96; i++) {
      const angle = i / 96 * Math.PI * 2;
      const bin = 1 + Math.floor(Math.pow((i < 48 ? i : 95 - i) / 47, 2) * 140);
      const level = active ? spectrum[bin] / 255 : 0;
      const end = radius * (1.04 + level * .48);
      pen.beginPath();
      pen.globalAlpha = .26 + .68 * level;
      pen.strokeStyle = i < 48 ? accent : secondary;
      pen.lineWidth = 1.8;
      pen.moveTo(x + Math.cos(angle) * radius, y + Math.sin(angle) * radius);
      pen.lineTo(x + Math.cos(angle) * end, y + Math.sin(angle) * end);
      pen.stroke();
    }
    pen.beginPath();
    pen.globalAlpha = .92;
    pen.strokeStyle = accent;
    for (let i = 0; i <= 100; i++) {
      const sample = active ? (wave[i * 9] - 128) / 128 : 0;
      const px = x + (i / 50 - 1) * radius * .75;
      const py = y + sample * radius * .58 * Math.sin(i / 100 * Math.PI);
      if (i === 0) pen.moveTo(px, py); else pen.lineTo(px, py);
    }
    pen.stroke();
    pen.globalAlpha = 1;
  }

  const shouldDraw = () => source && visible && !document.hidden && !prefersReducedMotion() && pen;
  function tick() {
    frame = null;
    if (!shouldDraw()) return;
    paint(true);
    frame = requestAnimationFrame(tick);
  }
  function sync() {
    palette();
    if (!shouldDraw()) {
      if (frame !== null) cancelAnimationFrame(frame);
      frame = null;
      paint();
    } else if (frame === null) {
      frame = requestAnimationFrame(tick);
    }
  }
  function resize() {
    ({ width, height } = canvas.getBoundingClientRect());
    const ratio = Math.min(devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    pen?.setTransform(ratio, 0, 0, ratio, 0, 0);
    paint();
  }
  if ('ResizeObserver' in window) new ResizeObserver(resize).observe(canvas);
  else window.addEventListener('resize', resize);
  resize();
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; sync(); }).observe(canvas);
  }
  reduced.addEventListener('change', sync);
  document.addEventListener('visibilitychange', sync);
  new MutationObserver(sync).observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['data-variant', 'data-palette', 'data-motion', 'data-preview-reduced-motion']
  });

  function updateEffect() {
    description.textContent = audioEffects[effect.value] || 'Ślad dźwięku — bas rozszerza pierścień, a fala w środku pokazuje przebieg sygnału.';
    palette();
    paint(Boolean(shouldDraw()));
    sync();
  }
  effect.addEventListener('input', updateEffect);
  effect.addEventListener('change', updateEffect);
  window.addEventListener('pageshow', updateEffect);
  updateEffect();

  button.addEventListener('click', async () => {
    if (source) {
      offset = (offset + context.currentTime - started) % buffer.duration;
      source.stop();
      source.disconnect();
      source = null;
      button.textContent = 'Wznów próbkę';
      status.textContent = 'Odtwarzanie wstrzymane.';
      sync();
      return;
    }
    button.disabled = true;
    try {
      const Audio = window.AudioContext || window.webkitAudioContext;
      if (!Audio) throw new Error('Web Audio not supported');
      if (!context) context = new Audio();
      await context.resume();
      if (!buffer) {
        buffer = makeDemo(context);
        analyser = context.createAnalyser();
        analyser.fftSize = 1024;
        analyser.smoothingTimeConstant = .72;
        gain = context.createGain();
        gain.gain.value = .35;
        analyser.connect(gain).connect(context.destination);
      }
      const playback = context.createBufferSource();
      playback.buffer = buffer;
      playback.loop = true;
      playback.connect(analyser);
      started = context.currentTime;
      playback.start(0, offset);
      source = playback;
      button.textContent = 'Wstrzymaj próbkę';
      status.textContent = 'Odtwarzanie próbki w pętli.';
      sync();
    } catch {
      status.textContent = 'Nie udało się uruchomić dźwięku w tej przeglądarce.';
    } finally {
      button.disabled = false;
    }
  });
}
