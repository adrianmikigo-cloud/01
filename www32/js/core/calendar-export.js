import { downloadFile } from './format.js';

const TIME_ZONE = 'Europe/Warsaw';

function icsEscape(value = '') {
  return String(value)
    .replace(/\\/g, '\\\\')
    .replace(/;/g, '\\;')
    .replace(/,/g, '\\,')
    .replace(/\r?\n/g, '\\n');
}

function compactDate(value) {
  return String(value || '').replaceAll('-', '').slice(0, 8);
}

function nextDate(value) {
  const [year, month, day] = String(value).slice(0, 10).split('-').map(Number);
  const date = new Date(Date.UTC(year, month - 1, day + 1));
  return date.toISOString().slice(0, 10);
}

function eventEnd(event) {
  if (event.endTime) return { date: event.endDate || event.startDate, time: event.endTime };
  if (event.endDate && event.endDate !== event.startDate) return { date: event.endDate, time: '23:59' };
  const [hour, minute] = String(event.startTime || '00:00').slice(0, 5).split(':').map(Number);
  const total = hour * 60 + minute + 120;
  const date = total >= 1440 ? nextDate(event.startDate) : event.startDate;
  const clock = `${String(Math.floor(total % 1440 / 60)).padStart(2, '0')}:${String(total % 60).padStart(2, '0')}`;
  return { date, time: clock };
}

function compactTime(value, fallback = '00:00') {
  return `${String(value || fallback).slice(0, 5).replace(':', '')}00`;
}

function makeEvent(event) {
  const startDate = compactDate(event.startDate);
  const endDate = compactDate(event.endDate || event.startDate);
  const allDay = !event.startTime;
  const uid = `${event.slug || event.id}@kociewie-live`;
  const lines = [
    'BEGIN:VEVENT',
    `UID:${icsEscape(uid)}`,
    `DTSTAMP:${new Date().toISOString().replaceAll('-', '').replaceAll(':', '').replace(/\.\d{3}/, '')}`,
    `SUMMARY:${icsEscape(event.title)}`,
    `DESCRIPTION:${icsEscape(`${event.shortDescription || event.description || ''}${event.sourceUrl ? `\nŹródło: ${event.sourceUrl}` : ''}`)}`,
    `LOCATION:${icsEscape([event.venue, event.address, event.city].filter(Boolean).join(', '))}`,
  ];
  if (allDay) {
    lines.push(`DTSTART;VALUE=DATE:${startDate}`);
    lines.push(`DTEND;VALUE=DATE:${compactDate(nextDate(event.endDate || event.startDate))}`);
  } else {
    lines.push(`DTSTART;TZID=${TIME_ZONE}:${startDate}T${compactTime(event.startTime)}`);
    const end = eventEnd(event);
    lines.push(`DTEND;TZID=${TIME_ZONE}:${compactDate(end.date)}T${compactTime(end.time)}`);
  }
  if (event.sourceUrl) lines.push(`URL:${icsEscape(event.sourceUrl)}`);
  lines.push('END:VEVENT');
  return lines.join('\r\n');
}

export function buildEventsICS(events, name = 'KOCIEWIE LIVE') {
  const header = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//KOCIEWIE LIVE//Kalendarz wydarzen//PL',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    `X-WR-CALNAME:${icsEscape(name)}`,
    `X-WR-TIMEZONE:${TIME_ZONE}`,
    'BEGIN:VTIMEZONE',
    `TZID:${TIME_ZONE}`,
    `X-LIC-LOCATION:${TIME_ZONE}`,
    'BEGIN:DAYLIGHT',
    'TZOFFSETFROM:+0100',
    'TZOFFSETTO:+0200',
    'TZNAME:CEST',
    'DTSTART:19700329T020000',
    'RRULE:FREQ=YEARLY;BYMONTH=3;BYDAY=-1SU',
    'END:DAYLIGHT',
    'BEGIN:STANDARD',
    'TZOFFSETFROM:+0200',
    'TZOFFSETTO:+0100',
    'TZNAME:CET',
    'DTSTART:19701025T030000',
    'RRULE:FREQ=YEARLY;BYMONTH=10;BYDAY=-1SU',
    'END:STANDARD',
  ];
  const body = events.map(makeEvent);
  return `${[...header, 'END:VTIMEZONE', ...body, 'END:VCALENDAR'].join('\r\n')}\r\n`;
}

export function downloadEventsICS(events, filename = 'kociewie-live-wydarzenia.ics') {
  const valid = (events || []).filter((event) => event?.startDate && event?.title);
  if (!valid.length) return false;
  downloadFile(filename, buildEventsICS(valid), 'text/calendar;charset=utf-8');
  return true;
}

export function googleCalendarUrl(event) {
  if (!event?.startDate) return '';
  const start = `${compactDate(event.startDate)}${event.startTime ? `T${compactTime(event.startTime)}` : ''}`;
  let end;
  if (!event.startTime) {
    end = compactDate(nextDate(event.endDate || event.startDate));
  } else {
    const eventEndDate = eventEnd(event);
    end = `${compactDate(eventEndDate.date)}T${compactTime(eventEndDate.time)}`;
  }
  const params = new URLSearchParams({
    action: 'TEMPLATE',
    text: event.title,
    dates: `${start}/${end}`,
    details: [event.shortDescription || event.description, event.sourceUrl ? `Źródło: ${event.sourceUrl}` : ''].filter(Boolean).join('\n\n'),
    location: [event.venue, event.address, event.city].filter(Boolean).join(', '),
    ctz: TIME_ZONE,
  });
  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}
