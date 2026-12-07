import { BusinessHour } from '../types';

export function formatTime12h(hhmm: string): string {
  const [hStr, mStr] = hhmm.split(':');
  const h = Number(hStr);
  const m = Number(mStr);
  if (Number.isNaN(h) || Number.isNaN(m)) return hhmm;
  const period = h >= 12 ? 'PM' : 'AM';
  const hour12 = h % 12 === 0 ? 12 : h % 12;
  return `${hour12}:${m.toString().padStart(2, '0')} ${period}`;
}

export function formatBusinessHoursSummary(hours: BusinessHour[]): string[] {
  if (!hours || hours.length === 0) {
    return ['Mon–Sat: 9:00 AM - 9:00 PM'];
  }

  const openDays = hours.filter((h) => !h.isClosed);
  if (openDays.length === 0) {
    return ['Currently Closed'];
  }

  const groups: Array<{ start: string; end: string; label: string }> = [];
  for (const h of hours) {
    const timeLabel = h.isClosed
      ? 'Closed'
      : `${formatTime12h(h.open)} - ${formatTime12h(h.close)}`;
    const prev = groups[groups.length - 1];
    if (prev && prev.label === timeLabel) {
      prev.end = h.day;
    } else {
      groups.push({ start: h.day, end: h.day, label: timeLabel });
    }
  }

  return groups.map((g) =>
    g.start === g.end ? `${g.start}: ${g.label}` : `${g.start}–${g.end}: ${g.label}`,
  );
}
