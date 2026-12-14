// A weekly calendar reminder as an .ics file. Made in the browser. Nothing is sent anywhere.
// Plain JavaScript with no imports, so the unit tests can use it too.

const pad = (n) => String(n).padStart(2, '0');
const stamp = (d) =>
  `${d.getUTCFullYear()}${pad(d.getUTCMonth() + 1)}${pad(d.getUTCDate())}T${pad(d.getUTCHours())}${pad(d.getUTCMinutes())}00Z`;

/**
 * weekday: 1 is Monday ... 5 is Friday. time: "HH:MM" in the learner's own time zone (floating time).
 * The first reminder is the next such day, today included when the time has not passed yet.
 */
export function weeklyIcs(weekday, time, now = new Date()) {
  const [h, m] = /^\d{2}:\d{2}$/.test(time) ? time.split(':').map(Number) : [9, 0];
  const first = new Date(now.getFullYear(), now.getMonth(), now.getDate(), h, m);
  while (first.getDay() !== weekday % 7 || first < now) first.setDate(first.getDate() + 1);
  const start = `${first.getFullYear()}${pad(first.getMonth() + 1)}${pad(first.getDate())}T${pad(h)}${pad(m)}00`;
  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//DoLab//Weekly rhythm//EN',
    'CALSCALE:GREGORIAN',
    'BEGIN:VEVENT',
    `UID:weekly-${stamp(now)}@copilot-skills-labs.invalid`,
    `DTSTAMP:${stamp(now)}`,
    `DTSTART:${start}`,
    'DURATION:PT20M',
    'RRULE:FREQ=WEEKLY',
    'SUMMARY:DoLab: 20 minutes',
    'DESCRIPTION:One lab step or one round of the practice inbox. Skipping a week is fine.',
    'TRANSP:TRANSPARENT',
    'END:VEVENT',
    'END:VCALENDAR',
    '',
  ].join('\r\n');
}
