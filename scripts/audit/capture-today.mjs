// "Today" for audit tests: the newest capture day of the labs under test, not a pinned date.
// A new live capture never breaks the future-date rule, and the rule still runs against real dates.
// Sidecars come from the capture tool, so they are read first. Labs with no sidecars (samples and
// fixtures) fall back to their steps' capture dates. Either way the day must not be later than the
// real clock allows, with one day of slack for time zones, so a future date cannot hide itself.
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { parse } from 'yaml';

const DAY = 24 * 60 * 60 * 1000;
const ISO = /^\d{4}-\d{2}-\d{2}$/;

export function newestCaptureDay(slugs, { root = '.' } = {}) {
  let fromSidecars = '';
  let fromSteps = '';
  for (const slug of slugs) {
    const dir = join(root, 'public', 'screenshots', slug);
    if (existsSync(dir)) {
      for (const f of readdirSync(dir).filter((n) => n.endsWith('.json'))) {
        const at = JSON.parse(readFileSync(join(dir, f), 'utf8')).captured_at;
        if (ISO.test(String(at)) && at > fromSidecars) fromSidecars = at;
      }
    }
    const file = join(root, 'src', 'content', 'labs', `${slug}.md`);
    if (existsSync(file)) {
      const lab = parse(/^---\r?\n([\s\S]*?)\r?\n---/.exec(readFileSync(file, 'utf8'))[1]);
      for (const s of (lab.exercises ?? []).flatMap((e) => e.steps ?? [])) {
        const at = s.screenshot?.captured ? new Date(s.screenshot.captured).toISOString().slice(0, 10) : '';
        if (at > fromSteps) fromSteps = at;
      }
    }
  }
  return fromSidecars || fromSteps;
}

export function captureToday(slugs, { now = new Date(), slackDays = 1, root = '.' } = {}) {
  const day = newestCaptureDay(slugs, { root });
  if (!day) throw new Error(`No capture day found for ${slugs.join(', ')}`);
  const latest = new Date(now.getTime() + slackDays * DAY).toISOString().slice(0, 10);
  if (day > latest) throw new Error(`A capture is dated ${day}, later than the real clock allows (${latest}, with ${slackDays} day of slack).`);
  return new Date(`${day}T00:00:00Z`);
}
