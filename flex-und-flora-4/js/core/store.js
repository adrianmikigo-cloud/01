// LocalStorage state store with daily goal, streak, unit mastery, flashcards, saved texts, backup/restore

import { t } from './i18n.js';

const STORAGE_KEY = 'deutsch4_lernstudio_v1';

function todayKey() {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function yesterdayKey() {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function createDefaultState() {
  return {
    version: 1,
    studentName: '',
    avatarId: 'fuchs',
    settings: {
      langMode: 'bilingual', // 'bilingual' | 'de' — widoczność polskich podpowiedzi treści
      uiLang: 'pl',          // 'pl' | 'de' | 'en' — język interfejsu (menu, przyciski, komunikaty)
      fontSize: 'normal',    // 'normal' | 'large'
      soundOn: true,
      dailyGoal: 10,
    },
    stats: {
      stars: 0,
      points: 0,
      solvedTotal: 0,
      correctTotal: 0,
      streak: 0,
      lastActiveDate: null,
      todayDate: todayKey(),
      todaySolved: 0,
      diktatDone: 0,
      kopfrechnenDone: 0,
      diagnoseDone: 0,
    },
    // unitId -> { bestPct, stars (0-3), attempts, lastDone }
    units: {},
    // textId -> { correct, total, stars, done }
    reading: {},
    // cardId -> 'known' | 'practice'
    flashcards: {},
    // self-check checkboxes in "Das kann ich jetzt!"
    selfCheck: {},
    // saved writings from Heft Texte schreiben 4
    writings: [],
    // recent diagnostic results
    diagnoseHistory: [],
  };
}

let state = loadState();
const listeners = new Set();

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createDefaultState();
    const parsed = JSON.parse(raw);
    const base = createDefaultState();
    const baseStats = { ...base.stats, ...(parsed.stats || {}) };
    const merged = {
      ...base,
      ...parsed,
      avatarId: parsed.avatarId || base.avatarId || 'fuchs',
      settings: { ...base.settings, ...(parsed.settings || {}) },
      stats: {
        ...baseStats,
        points: parsed.stats?.points ?? baseStats.points ?? 0,
      },
      units: { ...(parsed.units || {}) },
      reading: { ...(parsed.reading || {}) },
      flashcards: { ...(parsed.flashcards || {}) },
      selfCheck: { ...(parsed.selfCheck || {}) },
      writings: Array.isArray(parsed.writings) ? parsed.writings : [],
      diagnoseHistory: Array.isArray(parsed.diagnoseHistory) ? parsed.diagnoseHistory : [],
    };
    // Roll over daily counter cleanly if new day
    const today = todayKey();
    if (merged.stats.todayDate !== today) {
      merged.stats.todayDate = today;
      merged.stats.todaySolved = 0;
      if (merged.stats.lastActiveDate && merged.stats.lastActiveDate !== yesterdayKey() && merged.stats.lastActiveDate !== today) {
        merged.stats.streak = 0;
      }
    }
    return merged;
  } catch {
    return createDefaultState();
  }
}

function save() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors gracefully
  }
  for (const fn of listeners) fn(state);
}

export function subscribe(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

export function getState() {
  return state;
}

export function updateSettings(patch) {
  state.settings = { ...state.settings, ...patch };
  save();
}

export function setStudentName(name) {
  state.studentName = String(name || '').trim().slice(0, 48);
  save();
}

function touchActivity(count = 1) {
  const today = todayKey();
  if (state.stats.todayDate !== today) {
    state.stats.todayDate = today;
    state.stats.todaySolved = 0;
  }
  if (state.stats.lastActiveDate !== today) {
    if (state.stats.lastActiveDate === yesterdayKey()) {
      state.stats.streak = (state.stats.streak || 0) + 1;
    } else {
      state.stats.streak = 1;
    }
    state.stats.lastActiveDate = today;
  }
  state.stats.todaySolved += count;
}

export function recordAnswer(isCorrect, opts = {}) {
  touchActivity(1);
  state.stats.solvedTotal += 1;
  if (isCorrect) {
    state.stats.correctTotal += 1;
    state.stats.stars += 1;
    const pts = opts && typeof opts.points === 'number' ? opts.points : 10;
    state.stats.points = (state.stats.points || 0) + pts;
  }
  save();
}

export function addPoints(n) {
  if (!Number.isFinite(n)) return;
  state.stats.points = (state.stats.points || 0) + n;
  save();
}

export function setAvatar(id) {
  if (!id) return;
  state.avatarId = String(id);
  save();
}

export function getLevel(points = state.stats.points || 0) {
  return 1 + Math.floor(points / 100);
}

export function recordUnitComplete(unitId, correct, total) {
  const pct = total > 0 ? Math.round((correct / total) * 100) : 0;
  const earnedStars = pct >= 90 ? 3 : pct >= 70 ? 2 : pct >= 40 ? 1 : 0;
  const prev = state.units[unitId] || { bestPct: 0, stars: 0, attempts: 0 };
  const bonus = earnedStars > prev.stars ? (earnedStars - prev.stars) * 3 : 0;
  state.units[unitId] = {
    bestPct: Math.max(prev.bestPct, pct),
    stars: Math.max(prev.stars, earnedStars),
    attempts: prev.attempts + 1,
    lastDone: todayKey(),
  };
  if (bonus > 0) state.stats.stars += bonus;
  save();
  return { pct, earnedStars, bonus };
}

export function recordDiktatComplete(correct, total) {
  state.stats.diktatDone += 1;
  const pct = total > 0 ? Math.round((correct / total) * 100) : 0;
  const bonus = pct >= 80 ? 5 : pct >= 50 ? 2 : 0;
  state.stats.stars += bonus;
  save();
  return { pct, bonus };
}

export function recordKopfrechnenComplete(correct, total) {
  state.stats.kopfrechnenDone = (state.stats.kopfrechnenDone || 0) + 1;
  const pct = total > 0 ? Math.round((correct / total) * 100) : 0;
  const bonus = pct >= 90 ? 5 : pct >= 70 ? 3 : pct >= 40 ? 1 : 0;
  state.stats.stars += bonus;
  save();
  return { pct, bonus };
}

export function recordReadingComplete(textId, correct, total) {
  const pct = total > 0 ? Math.round((correct / total) * 100) : 0;
  const stars = pct >= 90 ? 3 : pct >= 70 ? 2 : pct >= 40 ? 1 : 0;
  const prev = state.reading[textId] || { correct: 0, total, stars: 0, done: false };
  const bonus = stars > prev.stars ? (stars - prev.stars) * 3 : 0;
  state.reading[textId] = {
    correct: Math.max(prev.correct, correct),
    total,
    stars: Math.max(prev.stars, stars),
    done: true,
    lastDone: todayKey(),
  };
  if (bonus > 0) state.stats.stars += bonus;
  save();
  return { pct, stars, bonus };
}

export function setFlashcardStatus(cardId, status) {
  const prev = state.flashcards[cardId];
  state.flashcards[cardId] = status;
  if (status === 'known' && prev !== 'known') {
    state.stats.stars += 1;
    touchActivity(1);
  }
  save();
}

export function saveWriting(entry) {
  const item = {
    id: `w-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    date: todayKey(),
    type: entry.type,
    typeLabel: entry.typeLabel,
    title: String(entry.title || 'Mein Text').trim().slice(0, 80),
    content: String(entry.content || '').trim(),
  };
  state.writings.unshift(item);
  state.stats.stars += 4;
  touchActivity(1);
  save();
  return item;
}

export function deleteWriting(id) {
  state.writings = state.writings.filter((w) => w.id !== id);
  save();
}

export function toggleSelfCheck(key) {
  state.selfCheck[key] = !state.selfCheck[key];
  save();
}

export function recordDiagnose(summary) {
  state.stats.diagnoseDone += 1;
  state.diagnoseHistory.unshift({
    date: todayKey(),
    ...summary,
  });
  state.diagnoseHistory = state.diagnoseHistory.slice(0, 10);
  if (summary.pct >= 75) state.stats.stars += 6;
  else if (summary.pct >= 50) state.stats.stars += 3;
  save();
}

export function exportProgressJson() {
  return JSON.stringify(state, null, 2);
}

export function importProgressJson(raw) {
  const parsed = JSON.parse(raw);
  if (!parsed || typeof parsed !== 'object' || !parsed.stats) {
    throw new Error(t('store.badBackup'));
  }
  const base = createDefaultState();
  state = {
    ...base,
    ...parsed,
    settings: { ...base.settings, ...(parsed.settings || {}) },
    stats: { ...base.stats, ...(parsed.stats || {}) },
    units: { ...(parsed.units || {}) },
    reading: { ...(parsed.reading || {}) },
    flashcards: { ...(parsed.flashcards || {}) },
    selfCheck: { ...(parsed.selfCheck || {}) },
    writings: Array.isArray(parsed.writings) ? parsed.writings : [],
    diagnoseHistory: Array.isArray(parsed.diagnoseHistory) ? parsed.diagnoseHistory : [],
  };
  save();
}

export function resetAllProgress() {
  const prevSettings = { ...state.settings };
  state = createDefaultState();
  state.settings = prevSettings;
  save();
}
