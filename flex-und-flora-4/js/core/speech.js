// Web Speech API wrapper for clear German (de-DE) read-aloud TTS

let activeBtn = null;
let cachedVoice = null;
let voicesLoaded = false;

export function isSpeechSupported() {
  return typeof window !== 'undefined' && 'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window;
}

function pickGermanVoice() {
  if (!isSpeechSupported()) return null;
  const voices = window.speechSynthesis.getVoices() || [];
  if (!voices.length) return null;
  voicesLoaded = true;

  const deDE = voices.filter((v) => /^de[-_]DE$/i.test(v.lang));
  const anyDe = voices.filter((v) => /^de/i.test(v.lang));
  const pool = deDE.length ? deDE : anyDe;
  if (!pool.length) return null;

  // Prefer natural/neural/local crisp voices
  const preferred = pool.find((v) => /anna|petra|katja|amala|markus|viktor|google deutsch|helena|conrad/i.test(v.name));
  return preferred || pool.find((v) => v.localService) || pool[0];
}

if (isSpeechSupported()) {
  pickGermanVoice();
  window.speechSynthesis.onvoiceschanged = () => {
    cachedVoice = pickGermanVoice();
  };
}

export function stopSpeaking() {
  if (isSpeechSupported()) {
    try {
      window.speechSynthesis.cancel();
    } catch {
      // ignore
    }
  }
  if (activeBtn) {
    activeBtn.classList.remove('is-speaking');
    activeBtn = null;
  }
}

export function speakGerman(text, { rate = 0.94, button = null, onEnd = null, onError = null } = {}) {
  const clean = String(text || '').replace(/___+/g, ' ... ').trim();
  if (!clean) return false;

  if (!isSpeechSupported()) {
    if (onError) onError('Twoja przeglądarka nie obsługuje czytania na głos (Web Speech API).');
    return false;
  }

  // Clicking the same currently speaking button stops it
  if (button && activeBtn === button && window.speechSynthesis.speaking) {
    stopSpeaking();
    return true;
  }

  stopSpeaking();

  const utter = new SpeechSynthesisUtterance(clean);
  utter.lang = 'de-DE';
  utter.rate = Math.max(0.55, Math.min(1.25, rate));
  utter.pitch = 1.02;

  if (!cachedVoice || !voicesLoaded) cachedVoice = pickGermanVoice();
  if (cachedVoice) utter.voice = cachedVoice;

  if (button) {
    activeBtn = button;
    button.classList.add('is-speaking');
  }

  utter.onend = () => {
    if (button) button.classList.remove('is-speaking');
    if (activeBtn === button) activeBtn = null;
    if (onEnd) onEnd();
  };

  utter.onerror = (ev) => {
    if (button) button.classList.remove('is-speaking');
    if (activeBtn === button) activeBtn = null;
    if (ev.error !== 'interrupted' && ev.error !== 'canceled' && onError) {
      onError('Nie udało się odtworzyć głosu DE. Sprawdź dźwięk lub głos niemiecki w systemie.');
    }
  };

  window.speechSynthesis.speak(utter);
  return true;
}

export function speakLinesSequentially(lines, { rate = 0.92, onLine = null, onDone = null, onError = null } = {}) {
  if (!isSpeechSupported()) {
    if (onError) onError('Przeglądarka nie obsługuje czytania na głos (Web Speech API).');
    return () => {};
  }
  stopSpeaking();
  let cancelled = false;
  let idx = 0;

  const next = () => {
    if (cancelled || idx >= lines.length) {
      if (onLine) onLine(-1);
      if (onDone) onDone();
      return;
    }
    const lineText = lines[idx];
    if (onLine) onLine(idx);
    const u = new SpeechSynthesisUtterance(lineText);
    u.lang = 'de-DE';
    u.rate = rate;
    if (!cachedVoice) cachedVoice = pickGermanVoice();
    if (cachedVoice) u.voice = cachedVoice;
    u.onend = () => {
      idx += 1;
      next();
    };
    u.onerror = () => {
      if (onLine) onLine(-1);
      if (onDone) onDone();
    };
    window.speechSynthesis.speak(u);
  };

  next();
  return () => {
    cancelled = true;
    stopSpeaking();
    if (onLine) onLine(-1);
  };
}
