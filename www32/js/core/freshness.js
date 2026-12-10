import { daysBetween, formatDate, todayISO } from './format.js';

export function freshnessInfo(event, today = todayISO()) {
  const checkedAt = event?.verifiedAt;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(String(checkedAt || ''))) {
    return { label: 'Data niezweryfikowana', state: 'unknown', title: 'Brak daty ostatniej weryfikacji.' };
  }
  const age = daysBetween(checkedAt, today);
  const date = formatDate(checkedAt, 'short');
  if (age < 0) return { label: `Sprawdzone ${date}`, state: 'unknown', title: 'Data weryfikacji jest w przyszłości; wymaga kontroli.' };
  if (age <= 7) {
    return {
      label: age === 0 ? 'Sprawdzone dziś' : `Sprawdzone ${age} ${age === 1 ? 'dzień' : 'dni'} temu`,
      state: 'fresh',
      title: `Ostatnia weryfikacja: ${date}.`,
    };
  }
  if (age <= 30) return { label: `Sprawdzone ${date}`, state: 'recent', title: `Ostatnia weryfikacja: ${date}.` };
  return {
    label: `Do ponownego sprawdzenia · ${date}`,
    state: 'stale',
    title: `Wydarzenie było ostatnio weryfikowane ${date}, ponad 30 dni temu. Sprawdź szczegóły u organizatora.`,
  };
}
