import { getFavorites, getReminders, removeReminder, saveReminder } from './store.js';

const TZ = 'Europe/Warsaw';

function zonedTimestamp(date, time = '09:00') {
  const [year, month, day] = date.split('-').map(Number);
  const [hour, minute] = String(time).slice(0, 5).split(':').map(Number);
  const localAsUTC = Date.UTC(year, month - 1, day, hour, minute);
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: TZ,
    year: 'numeric', month: '2-digit', day: '2-digit',
    hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23',
  }).formatToParts(new Date(localAsUTC));
  const values = Object.fromEntries(parts.filter((part) => part.type !== 'literal').map(({ type, value }) => [type, Number(value)]));
  const representedAsUTC = Date.UTC(values.year, values.month - 1, values.day, values.hour, values.minute, values.second);
  return localAsUTC - (representedAsUTC - localAsUTC);
}

export async function requestNotificationPermission() {
  if (!('Notification' in window)) return 'unsupported';
  if (Notification.permission !== 'default') return Notification.permission;
  return Notification.requestPermission();
}

export function reminderTimestamp(event, leadMinutes) {
  return zonedTimestamp(event.startDate, event.startTime || '09:00') - Number(leadMinutes) * 60_000;
}

export async function scheduleReminder(event, leadMinutes) {
  if (!event?.slug || !event?.startDate) return { ok: false, reason: 'invalid' };
  const permission = await requestNotificationPermission();
  if (permission !== 'granted') return { ok: false, reason: permission };
  const triggerAt = reminderTimestamp(event, leadMinutes);
  if (triggerAt <= Date.now()) return { ok: false, reason: 'past' };
  const saved = saveReminder(event.slug, {
    eventId: event.slug,
    title: event.title,
    startDate: event.startDate,
    startTime: event.startTime || '',
    triggerAt,
    leadMinutes: Number(leadMinutes),
    sent: false,
  });
  return saved ? { ok: true } : { ok: false, reason: 'storage' };
}

async function showNotification(registration, reminder) {
  const options = {
    body: `Wkrótce: ${reminder.title}${reminder.startTime ? ` · ${reminder.startTime}` : ''}`,
    icon: new URL('../assets/icons/favicon.svg', import.meta.url).href,
    badge: new URL('../assets/icons/favicon.svg', import.meta.url).href,
    tag: `kl-reminder-${reminder.eventId}`,
    data: { url: new URL(`index.html#/wydarzenie/${encodeURIComponent(reminder.eventId)}`, registration?.scope || new URL('../', import.meta.url)).href },
  };
  if (registration?.showNotification) {
    await registration.showNotification('Przypomnienie · KOCIEWIE LIVE', options);
  } else if ('Notification' in window && Notification.permission === 'granted') {
    new Notification('Przypomnienie · KOCIEWIE LIVE', options);
  }
}

export async function notifyDueReminders(registration = null) {
  if (!('Notification' in window) || Notification.permission !== 'granted') return 0;
  const favorites = new Set(getFavorites());
  const now = Date.now();
  let sent = 0;
  for (const [id, reminder] of Object.entries(getReminders())) {
    if (!favorites.has(id)) {
      removeReminder(id);
      continue;
    }
    if (reminder.sent || Number(reminder.triggerAt) > now) continue;
    try {
      await showNotification(registration, reminder);
      saveReminder(id, { ...reminder, sent: true });
      sent += 1;
    } catch (error) {
      console.warn('[KOCIEWIE LIVE] Nie udało się wyświetlić przypomnienia:', error);
    }
  }
  return sent;
}
