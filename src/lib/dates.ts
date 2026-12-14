export function localDay(date = new Date()): string {
  const pad = (value: number) => String(value).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

export function displayDay(date: Date, options: { year?: boolean; utc?: boolean } = {}): string {
  const parts = new Intl.DateTimeFormat('en', {
    day: 'numeric',
    month: 'long',
    year: options.year ? 'numeric' : undefined,
    timeZone: options.utc ? 'UTC' : undefined,
  }).formatToParts(date);
  return ['day', 'month', 'year']
    .map((type) => parts.find((part) => part.type === type)?.value)
    .filter(Boolean)
    .join(' ');
}
