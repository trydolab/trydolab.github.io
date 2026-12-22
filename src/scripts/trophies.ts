// Trophy shelf extras: points, skill badges, weekly rhythm, calm settings and the share card.
import { weeklyIcs } from '../lib/ics.mjs';
import { sortedEmails } from '../lib/practice-marks.mjs';
import { displayDay, localDay } from '../lib/dates';
import { load, receipts, rhythm, update, xp, type Progress, type WeekMark } from './progress';
import type { CertKind } from '../lib/cert-words.mjs';

const $ = <T extends HTMLElement = HTMLElement>(s: string) => document.querySelector<T>(s)!;
const MARK_TEXT: Record<WeekMark, string> = {
  learn: 'You learned',
  rest: 'Week off',
  pause: 'On a break',
  gap: 'Quiet week',
  now: 'This week, still open',
};
const short = (iso: string) => {
  const d = new Date(`${iso}T12:00:00`);
  return `${d.getDate()}\n${d.toLocaleDateString('en', { month: 'short' })}`;
};
const long = (iso: string) => displayDay(new Date(`${iso}T12:00:00`));
const isoDay = localDay;

function download(name: string, href: string) {
  const a = document.createElement('a');
  a.href = href;
  a.download = name;
  a.click();
}

async function copyText(box: HTMLTextAreaElement) {
  try {
    await navigator.clipboard.writeText(box.value);
    return true;
  } catch {
    box.select();
    return document.execCommand('copy');
  }
}

export function earnedSkills(p: Progress, inboxSize: number, trapsRight: number[]) {
  const sorted = sortedEmails(p.sim?.items, inboxSize);
  return {
    inbox: inboxSize > 0 && sorted === inboxSize,
    traps: trapsRight.every((r, i) => p.sim?.traps?.[i] === r),
    log: !!p.selfCheckAt,
    pilot: !!p.pilotAt,
    coach: !!p.coachAt,
    briefing: !!p.briefingAt,
    starter: !!p.skillStarterAt,
  } as Record<string, boolean>;
}

export function startTrophyExtras(p: Progress, printCert: (kind: CertKind, what: string, at: string) => void) {
  const points = $('[data-points]');
  const inboxSize = Number(points.dataset.inboxSize);
  const trapsRight = points.dataset.trapsRight!.split(',').map(Number);

  /* ---------- points ---------- */
  const exerciseCounts = Object.fromEntries([...document.querySelectorAll<HTMLElement>('[data-slot]')]
    .map(slot => [slot.dataset.slot!, (slot.dataset.required ?? '').split(' ').filter(Boolean)]));
  const x = xp(p, inboxSize, exerciseCounts);
  points.hidden = false;
  $('[data-xp]').textContent = String(x.total);
  $('[data-rank]').textContent = x.rank;
  $('[data-meter]').style.width = `${Math.round(x.toNext * 100)}%`;
  $('[data-next]').textContent = x.next
    ? `Your next shop rank: ${x.next.name}.`
    : 'Top rank. You know this shop inside out.';
  const did = receipts(p, inboxSize);
  $('[data-receipts]').replaceChildren(
    ...(did.length ? did : ["No saved receipts yet. Checking Priya's email leaves no record."]).map((r) => {
      const li = document.createElement('li');
      li.textContent = r;
      return li;
    }),
  );
  const sums = new Map<string, number>();
  for (const part of x.parts) sums.set(part.what, (sums.get(part.what) ?? 0) + part.points);
  const list = $('[data-parts]');
  list.replaceChildren(
    ...(sums.size ? [...sums] : [['Nothing yet. Sort one email to start.', 0] as const]).map(([what, n]) => {
      const li = document.createElement('li');
      li.textContent = n ? `${what}: ${n} points` : what;
      return li;
    }),
  );

  /* ---------- skill badges ---------- */
  const skills = earnedSkills(p, inboxSize, trapsRight);
  const won: string[] = [];
  for (const li of document.querySelectorAll<HTMLElement>('[data-skill]')) {
    const id = li.dataset.skill!;
    const name = li.querySelector('.tr-skill-name')!.textContent!;
    li.dataset.state = skills[id] ? 'earned' : 'locked';
    li.querySelector('[data-skill-state]')!.textContent = skills[id] ? 'Won.' : 'Not yet won.';
    if (skills[id]) won.push(name);
  }
  const inboxCert = $<HTMLButtonElement>('[data-inbox-cert]');
  if (skills.inbox) {
    inboxCert.hidden = false;
    const traps = trapsRight.filter((r, i) => p.sim?.traps?.[i] === r).length;
    inboxCert.addEventListener('click', () =>
      printCert(
        'inbox',
        `${inboxSize} emails by hand, ${traps} of ${trapsRight.length} traps spotted`,
        p.sim?.finishedAt ?? new Date().toISOString(),
      ),
    );
  }

  /* ---------- weekly rhythm ---------- */
  const box = $('[data-rhythm]');
  box.hidden = false;
  const breakBtn = $<HTMLButtonElement>('[data-break]');
  const endBtn = $<HTMLButtonElement>('[data-break-end]');
  const breakStatus = $('[data-break-status]');
  const drawRhythm = (q: Progress) => {
    const r = rhythm(q);
    $('[data-weeks]').replaceChildren(
      ...r.marks.map(({ week, mark }) => {
        const li = document.createElement('li');
        li.dataset.mark = mark;
        li.innerHTML = '<span class="tr-week-dot" aria-hidden="true"></span><span class="tr-week-date"></span><span class="bb-visually-hidden"></span>';
        li.querySelector('.tr-week-date')!.textContent = short(week);
        li.querySelector('.bb-visually-hidden')!.textContent = `: ${MARK_TEXT[mark]}`;
        li.title = MARK_TEXT[mark];
        return li;
      }),
    );
    const s = (n: number) => (n === 1 ? '' : 's');
    $('[data-rhythm-line]').textContent = r.paused
      ? `You are on a break until ${long(q.pause!.to)}. Your rhythm waits for you.`
      : r.weeks === 0
        ? 'Do one lab step this week to start your rhythm.'
        : r.thisWeek
          ? `${r.weeks} week${s(r.weeks)} in your rhythm. This week is done. Well ridden.`
          : `${r.weeks} week${s(r.weeks)} in your rhythm. One small step this week adds another.`;
    breakBtn.hidden = r.paused;
    endBtn.hidden = !r.paused;
  };
  drawRhythm(p);
  breakBtn.addEventListener('click', () => {
    const to = new Date();
    to.setDate(to.getDate() + 13);
    const q = update((pp) => (pp.pause = { from: isoDay(new Date()), to: isoDay(to) }), false);
    drawRhythm(q);
    breakStatus.textContent = `Break saved until ${long(q.pause!.to)}. Enjoy it.`;
    endBtn.focus();
  });
  endBtn.addEventListener('click', () => {
    const q = update((pp) => delete pp.pause, false);
    drawRhythm(q);
    breakStatus.textContent = 'Welcome back. Your break has ended.';
    breakBtn.focus();
  });

  $('[data-ics]').addEventListener('click', () => {
    const ics = weeklyIcs(Number($<HTMLSelectElement>('[data-remind-day]').value), $<HTMLInputElement>('[data-remind-time]').value);
    const url = URL.createObjectURL(new Blob([ics], { type: 'text/calendar' }));
    download('copilot-skills-labs-weekly.ics', url);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    $('[data-ics-status]').textContent = 'Downloaded. Open the file to add it to your calendar.';
  });

  for (const c of document.querySelectorAll<HTMLInputElement>('[data-calm]')) {
    const key = c.dataset.calm as 'quiet' | 'sound';
    c.checked = !!p.settings?.[key];
    c.addEventListener('change', () => update((pp) => ((pp.settings ??= {})[key] = c.checked), false));
  }

  /* ---------- share card (drawn on demand, the drawing code loads only then) ---------- */
  const share = $('[data-share]');
  share.hidden = false;
  const labs = [...document.querySelectorAll<HTMLElement>('[data-coin][data-state="earned"]')].map((c) => `Quiz passed: ${c.dataset.title!}`);
  const badges = [...labs, ...won];
  const text = $<HTMLTextAreaElement>('[data-share-text]');
  text.value = [
    'I am practising inbox sorting with an AI helper in Bright Bikes Labs.',
    did.length ? `What I did: ${did.map((r) => r.toLowerCase()).join('; ')}.` : 'I have just started.',
    badges.length ? `Badges: ${badges.join(', ')}.` : 'First badge coming soon.',
    'Made-up shop, made-up emails. A person checks every reply before it goes.',
  ].join('\n');
  const drawCard = async () => {
    const { drawShareCard } = await import('./share-card');
    const first = $<HTMLInputElement>('[data-share-name]').checked ? (load().name ?? '').split(/\s+/)[0] : '';
    const url = drawShareCard({ receipts: did, badges, name: first });
    const img = $<HTMLImageElement>('[data-share-img]');
    img.src = url;
    img.alt = `Share card. ${first ? `${first}. ` : ''}${did.length ? `What I did: ${did.slice(0, 3).join('. ')}. ` : ''}${badges.length} badge${badges.length === 1 ? '' : 's'}${badges.length ? `: ${badges.join(', ')}` : ''}.`;
    $<HTMLAnchorElement>('[data-share-download]').href = url;
    $('[data-share-out]').hidden = false;
    return img;
  };
  $('[data-share-make]').addEventListener('click', async () => {
    const img = await drawCard();
    img.scrollIntoView({ block: 'nearest', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  });
  // A card already on screen must follow the name choice, so an unticked name never stays in the file.
  for (const s of ['[data-share-name]', '#cert-name']) {
    $(s).addEventListener('change', () => !$('[data-share-out]').hidden && void drawCard());
  }
  $('[data-share-copy]').addEventListener('click', async () => {
    $('[data-share-status]').textContent = (await copyText(text)) ? 'Copied. Paste it with your picture.' : 'Select the words and copy them yourself.';
  });
}
