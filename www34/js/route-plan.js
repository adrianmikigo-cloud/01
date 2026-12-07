/* ==========================================================================
   www34 — Silnik planu dnia trasy (v2.1)
   Czyste funkcje: harmonogram przejazdów (godziny przyjazdu, dojazdy, powrót
   do bazy), diagnostyka planu (kolizje, godziny otwarcia, długie odcinki)
   oraz optymalizacja kolejności (Nearest-Neighbor + 2-opt).
   Zero zależności od DOM — wszystko testowalne w Node.
   ========================================================================== */

import { roadKm } from './utils.js';

/** Domyślne parametry planowania dnia (nadpisywane w Ustawieniach). */
export const PLAN_DEFAULTS = Object.freeze({
  dayStart: '08:30',
  dayEnd: '17:00',
  avgSpeedKmh: 42,
  gapMin: 0,
  maxLegKm: 35,
  returnToStart: true,
  lateToleranceMin: 10,
});

const SEVERITY_ORDER = { danger: 0, warning: 1, info: 2 };

function clampNumber(value, min, max, fallback) {
  const n = Number(value);
  if (!Number.isFinite(n)) return fallback;
  return Math.min(max, Math.max(min, n));
}

export function isHM(value) {
  return /^([01]?\d|2[0-3]):[0-5]\d$/.test(String(value || '').trim());
}

export function hmToMin(hm) {
  const [h = 0, m = 0] = String(hm || '00:00').split(':').map(Number);
  if (!Number.isFinite(h) || !Number.isFinite(m)) return 0;
  return h * 60 + m;
}

export function minToHM(minutes) {
  const total = Math.round(Number(minutes) || 0);
  const wrapped = ((total % 1440) + 1440) % 1440;
  const h = Math.floor(wrapped / 60);
  const m = wrapped % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

export function minutesBetweenHM(from, to) {
  return hmToMin(to) - hmToMin(from);
}

/** Normalizuje parametry planu z ustawień (z bezpiecznymi domyślnymi). */
export function getPlanSettings(settings = {}) {
  const s = settings || {};
  return {
    dayStart: isHM(s.dayStart) ? s.dayStart : PLAN_DEFAULTS.dayStart,
    dayEnd: isHM(s.dayEnd) ? s.dayEnd : PLAN_DEFAULTS.dayEnd,
    avgSpeedKmh: clampNumber(s.avgSpeedKmh, 10, 120, PLAN_DEFAULTS.avgSpeedKmh),
    gapMin: Math.round(clampNumber(s.gapMin, 0, 120, PLAN_DEFAULTS.gapMin)),
    maxLegKm: clampNumber(s.maxLegKm, 5, 400, PLAN_DEFAULTS.maxLegKm),
    returnToStart: s.returnToStart !== false,
    lateToleranceMin: Math.round(clampNumber(s.lateToleranceMin, 0, 120, PLAN_DEFAULTS.lateToleranceMin)),
  };
}

/** Czas jazdy w minutach dla dystansu (min. 1 min dla niezerowego odcinka). */
export function driveMinutesFor(km, avgSpeedKmh = PLAN_DEFAULTS.avgSpeedKmh) {
  const distance = Number(km);
  if (!Number.isFinite(distance) || distance <= 0) return 0;
  const speed = clampNumber(avgSpeedKmh, 10, 120, PLAN_DEFAULTS.avgSpeedKmh);
  return Math.max(1, Math.round((distance / speed) * 60));
}

function normalizePoint(point) {
  if (!point || typeof point !== 'object') return null;
  const lat = Number(point.lat);
  const lng = Number(point.lng);
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) return null;
  return { lat, lng };
}

function clientLookup(clients) {
  if (clients instanceof Map) return (id) => clients.get(id) || null;
  if (clients && typeof clients === 'object') return (id) => clients[id] || null;
  return () => null;
}

/**
 * Buduje listę punktów do optymalizacji. Współrzędne mogą być zapisane na
 * wizycie (lat/lng), na kliencie albo w polu `coords` (np. import z CSV).
 * Dzięki temu ten sam silnik obsługuje też dane spoza bazy klientów.
 */
function collectPlannedPoints(visits, lookup) {
  const withPoints = [];
  const withoutPoints = [];
  visits.forEach((v) => {
    const client = lookup(v.clientId);
    const point = coordsOf(v, client) || normalizePoint(v.coords);
    if (point) withPoints.push({ visit: v, point, __client: client });
    else withoutPoints.push({ visit: v, point: null, __client: client });
  });
  return { withPoints, withoutPoints };
}

/** Pozwala przekazać do silnika zarówno `clientOf(visit)`, jak i `clientOf(id)`. */
function resolveClient(clientOf, visit) {
  if (typeof clientOf !== 'function' || !visit) return null;
  const byVisit = clientOf(visit);
  if (byVisit && typeof byVisit === 'object') return byVisit;
  if (visit.clientId == null) return null;
  const byId = clientOf(visit.clientId);
  return byId && typeof byId === 'object' ? byId : null;
}

function coordsOf(visit, client) {
  const direct = normalizePoint(visit);
  if (direct) return direct;
  return normalizePoint(client);
}

export function clientAddressOf(client) {
  if (!client) return '';
  const street = String(client.street || '').trim();
  const cityLine = [client.postal, client.city].filter(Boolean).join(' ').trim();
  return [street, cityLine].filter(Boolean).join(', ');
}

function roundKm(km) {
  return Math.round((Number(km) || 0) * 10) / 10;
}

/** Tolerancyjne parsowanie godzin otwarcia, np. „06:30–21:00” albo „6:00-22.00”. */
export function parseOpeningHours(raw) {
  const text = String(raw || '').toLowerCase();
  if (!text) return null;
  if (/24\s*h|całodob|calodob|non[- ]?stop/.test(text)) return null;
  const match = text.match(/(\d{1,2})[:.](\d{2})\s*[–\-—]\s*(\d{1,2})[:.](\d{2})/);
  if (!match) return null;
  const open = Number(match[1]) * 60 + Number(match[2]);
  const close = Number(match[3]) * 60 + Number(match[4]);
  if (!(open >= 0 && open < 1440 && close > 0 && close <= 1440) || close <= open) return null;
  return { open, close, label: `${match[1]}:${match[2]}–${match[3]}:${match[4]}` };
}

/**
 * Buduje harmonogram dnia: dla każdego przystanku liczy dojazd (km i minuty),
 * godzinę przyjazdu, faktyczny start (z uwzględnieniem umówionej godziny),
 * oczekiwanie, koniec spotkania oraz powrót do bazy.
 */
export function buildDayPlan({
  visits = [],
  clients = new Map(),
  startCoords = null,
  plan = {},
  mileageRate = 1.15,
  ignorePlannedTime = false,
} = {}) {
  const p = getPlanSettings(plan);
  const lookup = clientLookup(clients);
  const home = normalizePoint(startCoords);
  const ordered = [...visits].sort(
    (a, b) => String(a.time || '').localeCompare(String(b.time || '')) || (a.order ?? 0) - (b.order ?? 0),
  );

  let cursor = hmToMin(p.dayStart);
  let prev = home;
  const stops = [];

  ordered.forEach((v, index) => {
    const client = lookup(v.clientId);
    const point = coordsOf(v, client);
    const fixed = v.status === 'done' || v.status === 'in_progress';
    const plannedStartMin = isHM(v.time) ? hmToMin(v.time) : cursor;
    const respectsPlanned = fixed || !ignorePlannedTime;

    let legKm = null;
    if (point && prev) legKm = roundKm(roadKm(prev, point));
    if (legKm == null && Number(v.km) > 0) legKm = roundKm(v.km);

    const driveMin = legKm != null ? driveMinutesFor(legKm, p.avgSpeedKmh) : 0;
    const arriveMin = cursor + driveMin;
    const startMin = respectsPlanned ? Math.max(arriveMin, plannedStartMin) : arriveMin;
    const waitMin = Math.max(0, startMin - arriveMin);
    const lateMin = respectsPlanned ? Math.max(0, arriveMin - plannedStartMin) : 0;
    const durationMin = Math.max(5, Number(v.durationMin) || 35);
    const endMin = startMin + durationMin;
    const hours = parseOpeningHours(client?.meta?.hours);

    stops.push({
      index,
      visitId: v.id,
      clientId: v.clientId,
      clientName: client?.name || 'Punkt bez nazwy',
      city: client?.city || '',
      address: String(v.address || clientAddressOf(client) || '').trim(),
      phone: client?.phone || '',
      contactPerson: client?.contactPerson || '',
      purpose: v.purpose || '',
      status: v.status || 'planned',
      isFixed: fixed,
      plannedTime: isHM(v.time) ? v.time : minToHM(plannedStartMin),
      plannedStartMin,
      arriveMin,
      arriveAt: minToHM(arriveMin),
      startMin,
      startAt: minToHM(startMin),
      endMin,
      endAt: minToHM(endMin),
      durationMin,
      waitMin,
      lateMin,
      driveMin,
      legKm,
      coordsKnown: Boolean(point),
      hasAddress: Boolean(String(v.address || clientAddressOf(client) || '').trim()),
      hours,
      openingHours: client?.meta?.hours || '',
      auditScore: v.auditScore ?? null,
    });

    cursor = endMin + p.gapMin;
    if (point) prev = point;
  });

  const routeKm = roundKm(stops.reduce((sum, stop) => sum + (stop.legKm || 0), 0));
  const returnKm = p.returnToStart && prev && home ? roundKm(roadKm(prev, home)) : 0;
  const returnMin = driveMinutesFor(returnKm, p.avgSpeedKmh);
  const lastEnd = stops.length ? stops[stops.length - 1].endMin : hmToMin(p.dayStart);
  const finishMin = lastEnd + returnMin;
  const dayStartMin = hmToMin(p.dayStart);
  const dayEndMin = hmToMin(p.dayEnd);
  const totalKm = roundKm(routeKm + returnKm);
  const driveMin = stops.reduce((sum, stop) => sum + stop.driveMin, 0) + returnMin;
  const waitMin = stops.reduce((sum, stop) => sum + stop.waitMin, 0);
  const serviceMin = stops.reduce((sum, stop) => sum + stop.durationMin, 0);
  const doneCount = stops.filter((s) => s.status === 'done').length;
  const inProgressCount = stops.filter((s) => s.status === 'in_progress').length;
  const plannedCount = stops.filter((s) => s.status === 'planned').length;
  const rate = Number(mileageRate) > 0 ? Number(mileageRate) : 1.15;

  return {
    date: null,
    plan: p,
    dayStartMin,
    dayEndMin,
    stops,
    totals: {
      stops: stops.length,
      doneCount,
      inProgressCount,
      plannedCount,
      completionPct: stops.length ? Math.round((doneCount / stops.length) * 100) : 0,
      routeKm,
      returnKm,
      totalKm,
      driveMin,
      waitMin,
      serviceMin,
      workMin: stops.length ? finishMin - dayStartMin : 0,
      finishMin,
      finishAt: minToHM(finishMin),
      mileageCost: Math.round(totalKm * rate * 100) / 100,
      startsAt: minToHM(dayStartMin),
      endsAt: minToHM(dayEndMin),
      overrunMin: Math.max(0, finishMin - dayEndMin),
    },
  };
}

/**
 * Diagnostyka planu dnia: kolizje, spóźnienia, godziny otwarcia punktów,
 * brak adresu, długie przejazdy, duplikaty i przekroczenie czasu pracy.
 */
export function detectPlanIssues(result) {
  const issues = [];
  const stops = result?.stops || [];
  const plan = getPlanSettings(result?.plan || {});
  const dayEndMin = hmToMin(plan.dayEnd);
  const dayStartMin = hmToMin(plan.dayStart);
  const push = (issue) => issues.push(issue);

  if (!stops.length) {
    push({
      id: 'empty',
      type: 'empty',
      severity: 'info',
      visitId: null,
      title: 'Pusty plan dnia',
      detail: 'Dodaj przystanek ręcznie albo wygeneruj trasę z priorytetowych punktów.',
    });
    return issues;
  }

  stops.forEach((stop, idx) => {
    const prevStop = idx > 0 ? stops[idx - 1] : null;

    if (prevStop) {
      const plannedOverlap = stop.plannedStartMin < prevStop.plannedStartMin + prevStop.durationMin - 1;
      const actualOverlap = stop.startMin < prevStop.endMin - 1;
      if (plannedOverlap || actualOverlap) {
        push({
          id: `overlap:${stop.visitId}`,
          type: 'overlap',
          severity: 'danger',
          visitId: stop.visitId,
          title: `Kolizja: ${prevStop.clientName} i ${stop.clientName}`,
          detail: `Umówione godziny nachodzą na siebie (${prevStop.plannedTime}–${prevStop.endAt} vs ${stop.plannedTime}). Przesuń godzinę albo użyj „Optymalizuj trasę”.`,
        });
      }
    }

    if (!stop.isFixed && stop.lateMin > plan.lateToleranceMin) {
      push({
        id: `late:${stop.visitId}`,
        type: 'late',
        severity: 'warning',
        visitId: stop.visitId,
        title: `Dojazd o ${stop.arriveAt} — ${stop.lateMin} min po planie`,
        detail: `${stop.clientName}: zaplanowano na ${stop.plannedTime}, a sam przejazd kończy się o ${stop.arriveAt}.`,
      });
    }

    if (stop.hours && (stop.startMin < stop.hours.open || stop.endMin > stop.hours.close)) {
      push({
        id: `hours:${stop.visitId}`,
        type: 'outside-hours',
        severity: 'warning',
        visitId: stop.visitId,
        title: `Poza godzinami otwarcia: ${stop.clientName}`,
        detail: `Punkt pracuje ${stop.openingHours}, a wizyta wypada ${stop.startAt}–${stop.endAt}.`,
      });
    }

    if (!stop.hasAddress || !stop.coordsKnown) {
      push({
        id: `address:${stop.visitId}`,
        type: 'missing-address',
        severity: 'warning',
        visitId: stop.visitId,
        title: `Brak adresu/GPS: ${stop.clientName}`,
        detail: 'Uzupełnij adres i współrzędne w karcie punktu, aby nawigacja i kilometrówka były policzone prawidłowo.',
      });
    }

    if (stop.legKm != null && stop.legKm > plan.maxLegKm) {
      push({
        id: `leg:${stop.visitId}`,
        type: 'long-leg',
        severity: 'info',
        visitId: stop.visitId,
        title: `Długi przejazd: ${stop.legKm} km`,
        detail: `Odcinek do ${stop.clientName} przekracza limit ${plan.maxLegKm} km — rozważ inny dzień lub punkt pośredni.`,
      });
    }

    if (!stop.isFixed && stop.startMin < dayStartMin) {
      push({
        id: `early:${stop.visitId}`,
        type: 'before-start',
        severity: 'info',
        visitId: stop.visitId,
        title: `Start przed ${plan.dayStart}: ${stop.clientName}`,
        detail: `Przystanek zaczyna się o ${stop.startAt} — wcześniej niż początek dnia pracy.`,
      });
    }
  });

  const lastEnd = stops[stops.length - 1].endMin;
  if (lastEnd > dayEndMin) {
    push({
      id: 'late-finish',
      type: 'late-finish',
      severity: 'danger',
      visitId: stops[stops.length - 1].visitId,
      title: `Koniec dnia o ${minToHM(lastEnd)} — poza planem ${plan.dayEnd}`,
      detail: 'Skróć liczbę przystanków, zmniejsz czas spotkań lub zacznij dzień wcześniej.',
    });
  } else if (result.totals.finishMin > dayEndMin) {
    push({
      id: 'late-return',
      type: 'late-return',
      severity: 'warning',
      visitId: null,
      title: `Powrót do bazy o ${result.totals.finishAt}`,
      detail: `Ostatnie spotkanie kończy się o ${minToHM(lastEnd)}, a powrót (${result.totals.returnKm} km) przekracza ${plan.dayEnd}.`,
    });
  }

  const seenClients = new Map();
  stops.forEach((stop) => {
    if (!stop.clientId) return;
    if (seenClients.has(stop.clientId)) {
      push({
        id: `duplicate:${stop.visitId}`,
        type: 'duplicate',
        severity: 'warning',
        visitId: stop.visitId,
        title: `Punkt w planie dwa razy: ${stop.clientName}`,
        detail: `Wizyty o ${seenClients.get(stop.clientId)} i ${stop.plannedTime} — połącz je w jedno spotkanie.`,
      });
    } else {
      seenClients.set(stop.clientId, stop.plannedTime);
    }
  });

  return issues.sort((a, b) => (SEVERITY_ORDER[a.severity] ?? 9) - (SEVERITY_ORDER[b.severity] ?? 9));
}

export function countIssuesBySeverity(issues = []) {
  return issues.reduce(
    (acc, issue) => {
      acc[issue.severity] = (acc[issue.severity] || 0) + 1;
      return acc;
    },
    { danger: 0, warning: 0, info: 0 },
  );
}

/** Łączny dystans sekwencji przystanków (opcjonalnie z powrotem do bazy). */
export function sequenceKm(sequence, clientOf, startPoint, returnToStart = false, preResolved = null) {
  let prev = normalizePoint(startPoint);
  let sum = 0;
  sequence.forEach((visit, idx) => {
    const resolved = preResolved && preResolved[idx] ? preResolved[idx].point : null;
    const point = resolved || coordsOf(visit, resolveClient(clientOf, visit)) || normalizePoint(visit.coords);
    if (point && prev) sum += roadKm(prev, point);
    else if (!point && Number(visit.km) > 0) sum += Number(visit.km);
    if (point) prev = point;
  });
  const start = normalizePoint(startPoint);
  if (returnToStart && prev && start) sum += roadKm(prev, start);
  return Math.round(sum * 10) / 10;
}

function nearestNeighbor(points, startPoint, returnToStart) {
  const remaining = [...points];
  const ordered = [];
  let prev = startPoint;
  while (remaining.length) {
    let bestIdx = 0;
    let bestKm = Infinity;
    remaining.forEach((visit, idx) => {
      const km = prev ? roadKm(prev, visit.point) : 0;
      if (km < bestKm) {
        bestKm = km;
        bestIdx = idx;
      }
    });
    const [picked] = remaining.splice(bestIdx, 1);
    ordered.push(picked);
    prev = picked.point;
  }
  return { ordered, km: sequenceKm(ordered.map((x) => x.visit), (v) => v.__client, startPoint, returnToStart, ordered) };
}

function twoOpt(order, startPoint, returnToStart, maxPasses = 30) {
  const seq = [...order];
  const dist = () => sequenceKm(seq.map((x) => x.visit), (v) => v.__client, startPoint, returnToStart, seq);
  let bestKm = dist();
  let improved = true;
  let passes = 0;
  while (improved && passes < maxPasses) {
    improved = false;
    passes += 1;
    for (let i = 1; i < seq.length - 1; i += 1) {
      for (let k = i + 1; k < seq.length; k += 1) {
        const candidate = [
          ...seq.slice(0, i),
          ...seq.slice(i, k + 1).reverse(),
          ...seq.slice(k + 1),
        ];
        const candidateKm = sequenceKm(candidate.map((x) => x.visit), (v) => v.__client, startPoint, returnToStart, candidate);
        if (candidateKm + 0.01 < bestKm) {
          seq.splice(0, seq.length, ...candidate);
          bestKm = candidateKm;
          improved = true;
        }
      }
    }
  }
  return { ordered: seq, km: bestKm };
}

/**
 * Optymalizuje kolejność przystanków (NN + 2-opt) z zachowaniem zakończonych
 * i trwających wizyt na ich pozycjach. Zwraca nową kolejność oraz dystanse
 * przed/po optymalizacji (wraz z powrotem do bazy, jeśli włączony).
 */
export function planOptimizedOrder(visits = [], clients = new Map(), startCoords = null, plan = {}, { fixedIds = [] } = {}) {
  const p = getPlanSettings(plan);
  const lookup = clientLookup(clients);
  const orderedNow = [...visits].sort(
    (a, b) => String(a.time || '').localeCompare(String(b.time || '')) || (a.order ?? 0) - (b.order ?? 0),
  );
  const fixedSet = new Set(fixedIds);
  const fixed = orderedNow.filter((v) => fixedSet.has(v.id));
  const movable = orderedNow.filter((v) => !fixedSet.has(v.id));
  const beforeKm = sequenceKm(orderedNow, lookup, startCoords, p.returnToStart);

  if (movable.length < 2) {
    return { ordered: orderedNow, beforeKm, afterKm: beforeKm, savedKm: 0, changed: false };
  }

  const startPoint = normalizePoint(startCoords);
  let cursorPoint = startPoint;
  fixed.forEach((v) => {
    const point = coordsOf(v, lookup(v.clientId));
    if (point) cursorPoint = point;
  });

  const { withPoints, withoutPoints } = collectPlannedPoints(movable, lookup);

  const nn = nearestNeighbor(withPoints, cursorPoint, false);
  const refined = withPoints.length >= 4 ? twoOpt(nn.ordered, cursorPoint, false) : nn;
  const movableOrder = [...refined.ordered.map((x) => x.visit), ...withoutPoints.map((x) => x.visit)];

  const ordered = [...fixed, ...movableOrder];
  const afterResolved = [...fixed.map((v) => ({ visit: v, point: coordsOf(v, lookup(v.clientId)) || normalizePoint(v.coords) })), ...refined.ordered, ...withoutPoints];
  const afterKm = sequenceKm(ordered, lookup, startCoords, p.returnToStart, afterResolved);

  return {
    ordered,
    beforeKm,
    afterKm,
    savedKm: Math.max(0, Math.round((beforeKm - afterKm) * 10) / 10),
    changed: afterKm + 0.01 < beforeKm,
  };
}
