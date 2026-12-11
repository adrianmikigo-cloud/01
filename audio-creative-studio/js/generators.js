import { drawAudioEffect } from './audio-effects.js';

const colors = {
  cyan: ['#080e20', '#63eaff', '#b29bff'],
  sunset: ['#170c20', '#ffac70', '#ff65a9'],
  lime: ['#0c1610', '#dbff74', '#6de1b0']
};

function publish(link, blob, filename) {
  if (link.dataset.url) URL.revokeObjectURL(link.dataset.url);
  link.dataset.url = URL.createObjectURL(blob);
  link.href = link.dataset.url;
  link.download = filename;
  link.hidden = false;
}

// One peak per time window, taken from all available channels.
function envelope(buffer, count) {
  const channels = Array.from({ length: buffer.numberOfChannels }, (_, i) => buffer.getChannelData(i));
  return Array.from({ length: count }, (_, i) => {
    const start = Math.floor(i * buffer.length / count);
    const end = Math.min(buffer.length, Math.max(start + 1, Math.floor((i + 1) * buffer.length / count)));
    let peak = 0;
    for (const samples of channels) {
      const stride = Math.max(1, Math.floor((end - start) / 1024));
      for (let j = start; j < end; j += stride) peak = Math.max(peak, Math.abs(samples[j]));
    }
    return Math.min(1, peak);
  });
}

export function initGenerators({ getBuffer, getEffect, stopPlayback }) {
  const poster = document.querySelector('[data-poster]');
  const video = document.querySelector('[data-video]');
  const posterCanvas = poster.querySelector('canvas');
  const filmCanvas = video.querySelector('canvas');
  const posterStatus = poster.querySelector('[role=status]');
  const filmStatus = video.querySelector('[role=status]');
  const title = poster.querySelector('input');
  const palette = poster.querySelector('select');
  const posterButton = poster.querySelector('button');
  const filmButton = video.querySelector('button');
  const format = video.querySelector('[data-format]');
  const duration = video.querySelector('[data-duration]');
  const sound = video.querySelector('[type=checkbox]');

  posterButton.addEventListener('click', () => {
    try {
      const buffer = getBuffer();
      const peaks = envelope(buffer, 160);
      const max = Math.max(.035, ...peaks);
      const [bg, accent, secondary] = colors[palette.value];
      const c = posterCanvas.getContext('2d');
      c.fillStyle = bg;
      c.fillRect(0, 0, 1080, 1350);
      const light = c.createRadialGradient(630, 730, 0, 630, 730, 770);
      light.addColorStop(0, `${secondary}37`);
      light.addColorStop(1, `${secondary}00`);
      c.fillStyle = light;
      c.fillRect(0, 0, 1080, 1350);
      c.strokeStyle = '#ffffff22';
      c.strokeRect(48, 48, 984, 1254);
      c.fillStyle = accent;
      c.font = '26px monospace';
      c.fillText('ŚLAD DŹWIĘKU / AUDIO PRINT', 93, 153);
      c.fillStyle = '#f6f6ff';
      c.font = '700 78px system-ui';
      c.fillText(title.value.trim() || 'Ślad dźwięku', 88, 300, 900);
      const wave = c.createLinearGradient(95, 0, 985, 0);
      wave.addColorStop(0, accent);
      wave.addColorStop(1, secondary);
      c.fillStyle = wave;
      peaks.forEach((value, i) => {
        const h = 4 + (value / max) * 490;
        c.fillRect(95 + i * 5.55, 750 - h / 2, 3.4, h);
      });
      c.fillStyle = accent;
      c.font = '25px monospace';
      c.fillText(`01 / FALA SYGNAŁU     ${buffer.duration.toFixed(1)} s`, 93, 1205);
      posterCanvas.hidden = false;
      posterButton.disabled = true;
      posterCanvas.toBlob((blob) => {
        posterButton.disabled = false;
        if (!blob) { posterStatus.textContent = 'Nie udało się zapisać PNG.'; return; }
        publish(poster.querySelector('[download]'), blob, 'slad-dzwieku-plakat.png');
        posterStatus.textContent = 'Plakat gotowy: PNG, 1080 × 1350.';
      }, 'image/png');
    } catch (error) {
      posterButton.disabled = false;
      posterStatus.textContent = `Nie udało się wygenerować plakatu. ${error.message}`;
    }
  });

  filmButton.addEventListener('click', async () => {
    if (!window.MediaRecorder || !filmCanvas.captureStream) {
      filmStatus.textContent = 'Ta przeglądarka nie obsługuje eksportu wideo z Canvas. Spróbuj w aktualnej wersji Chrome lub Edge.';
      return;
    }
    filmButton.disabled = true;
    let ctx, stream, frameTimer, stopTimer, recorder, input;
    try {
      const buffer = getBuffer();
      stopPlayback();
      const withSound = sound.checked;
      const length = Math.min(Number(duration.value), buffer.duration);
      const mode = getEffect();
      const [bg, accent, secondary] = colors[palette.value];
      const [w, h] = format.value === 'vertical' ? [720, 1280] : [1280, 720];
      filmCanvas.width = w;
      filmCanvas.height = h;
      filmCanvas.hidden = false;
      const pen = filmCanvas.getContext('2d');
      const Audio = window.AudioContext || window.webkitAudioContext;
      ctx = new Audio();
      await ctx.resume();
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 1024;
      const spectrum = new Uint8Array(512), wave = new Uint8Array(1024);
      const destination = ctx.createMediaStreamDestination();
      analyser.connect(destination); // Analysis stays active without playing through speakers.
      input = ctx.createBufferSource();
      input.buffer = buffer;
      input.connect(analyser);
      const shade = pen.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, Math.max(w, h) * .65);
      shade.addColorStop(0, `${secondary}35`);
      shade.addColorStop(1, `${secondary}00`);
      const paint = () => {
        analyser.getByteFrequencyData(spectrum);
        analyser.getByteTimeDomainData(wave);
        pen.fillStyle = bg;
        pen.fillRect(0, 0, w, h);
        pen.fillStyle = shade;
        pen.fillRect(0, 0, w, h);
        drawAudioEffect(mode, { pen, width: w, height: h, accent, secondary,
          bass: (spectrum[1] + spectrum[2] + spectrum[3]) / 765,
          band: t => spectrum[1 + Math.floor(t * t * 205)] / 255,
          sample: t => (wave[Math.floor(t * 1023)] - 128) / 128 });
      };
      paint();
      stream = filmCanvas.captureStream(30);
      if (withSound) destination.stream.getAudioTracks().forEach(track => stream.addTrack(track));
      const candidates = withSound
        ? ['video/webm;codecs=vp9,opus', 'video/webm;codecs=vp8,opus', 'video/mp4']
        : ['video/webm;codecs=vp9', 'video/webm;codecs=vp8', 'video/mp4'];
      const mimeType = candidates.find(type => MediaRecorder.isTypeSupported(type));
      recorder = new MediaRecorder(stream, mimeType ? { mimeType } : undefined);
      const chunks = [];
      const result = new Promise((resolve, reject) => {
        recorder.ondataavailable = event => { if (event.data.size) chunks.push(event.data); };
        recorder.onerror = () => reject(new Error('Błąd nagrywania.'));
        recorder.onstop = () => resolve(new Blob(chunks, { type: recorder.mimeType || chunks[0]?.type || 'video/webm' }));
      });
      const started = ctx.currentTime;
      filmStatus.textContent = `Nagrywanie ${length.toFixed(1)} s… Nie przełączaj karty.`;
      recorder.start();
      input.start(0, 0, length);
      const stopRecording = () => { if (recorder.state === 'recording') recorder.stop(); };
      input.onended = stopRecording;
      stopTimer = setTimeout(stopRecording, length * 1000 + 500);
      frameTimer = setInterval(() => {
        paint();
        const elapsed = Math.min(length, ctx.currentTime - started);
        const label = `Nagrywanie ${Math.floor(elapsed)} / ${Math.ceil(length)} s…`;
        if (filmStatus.textContent !== label) filmStatus.textContent = label;
      }, 1000 / 30);
      const blob = await result;
      if (!blob.size) throw new Error('Przeglądarka nie zwróciła nagrania.');
      const ext = blob.type.includes('mp4') ? 'mp4' : 'webm';
      publish(video.querySelector('[download]'), blob, `slad-dzwieku-${withSound ? 'teledysk' : 'animacja'}.${ext}`);
      filmStatus.textContent = `Gotowe: ${ext.toUpperCase()}, ${w} × ${h}${withSound ? ' z dźwiękiem' : ' bez dźwięku'}.`;
    } catch (error) {
      filmStatus.textContent = `Nie udało się wygenerować wideo. ${error.message}`;
    } finally {
      clearInterval(frameTimer);
      clearTimeout(stopTimer);
      if (recorder?.state === 'recording') recorder.stop();
      input?.disconnect();
      stream?.getTracks().forEach(track => track.stop());
      if (ctx && ctx.state !== 'closed') ctx.close().catch(() => {});
      filmButton.disabled = false;
    }
  });
}
