// Inbox simulator. Progressive: the page is readable without this file. State lives in the progress object.
import { CATEGORIES, LOG_COLUMNS, toCsv } from '../lib/triage-log.mjs';
import { load, reducedMotion, save, touchDay, type Progress, type SimState } from './progress';

type Answer = {
  n: number;
  received: string;
  role: string;
  subject: string;
  category: string;
  urgency: string;
  reply: string;
  ok: string[];
};

const REPLY_KEYS: Record<string, string> = { d: 'draft', q: 'question', p: 'human', r: 'refuse', a: 'archive' };
const URGENCY_KEYS: Record<string, string> = { l: 'Low', n: 'Normal', h: 'High' };

export function secondsText(ms: number) {
  const s = Math.round(ms / 1000);
  const m = Math.floor(s / 60);
  return m ? `${m} min ${s % 60} s` : `${s} s`;
}
const clockText = (ms: number) => {
  const s = Math.floor(ms / 1000);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
};

/** Build the triage log rows from the simulator state. One row per sorted email. */
export function logRows(sim: SimState, answers: Answer[], replies: Record<string, string>) {
  const rows: string[][] = [LOG_COLUMNS];
  for (const a of answers) {
    const it = sim.items[a.n];
    if (!it?.done) continue;
    const match = it.category === a.category && it.urgency === a.urgency && a.ok.includes(it.reply!);
    const notes = [`Sorted by hand in ${secondsText(it.ms ?? 0)}.`];
    if (sim.compared) notes.push(match ? 'Matched the helper.' : `Helper said ${a.category}, ${a.urgency}.`);
    rows.push([
      `T-${String(a.n).padStart(4, '0')}`,
      a.received,
      a.role,
      a.subject,
      it.category!,
      it.urgency!,
      replies[it.reply!] ?? 'None',
      String(Math.round((it.ms ?? 0) / 60000)),
      '',
      sim.compared ? 'Y' : 'N',
      notes.join(' '),
    ]);
  }
  return rows;
}

export function startSimulator(root: HTMLElement) {
  const $ = <T extends Element = HTMLElement>(s: string) => root.querySelector<T>(s)!;
  const $$ = <T extends Element = HTMLElement>(s: string) => [...root.querySelectorAll<T>(s)];
  const answers: Answer[] = JSON.parse(root.dataset.answers!);
  const replies: Record<string, string> = JSON.parse(root.dataset.replies!);
  const base = root.dataset.base!;

  root.classList.add('is-live');
  $('[data-nojs]').remove();

  let p: Progress = load();
  const sim: SimState = (p.sim ??= { items: {}, elapsedMs: 0, traps: {} });
  sim.traps ??= {};
  const settings = (p.settings ??= {});
  settings.shortcuts ??= true;
  root.classList.toggle('keys-on', settings.shortcuts);

  const persist = (learned = false) => {
    p = load();
    p.sim = sim;
    p.settings = settings;
    if (learned) touchDay(p);
    save(p);
  };

  /* ---------- settings ---------- */
  for (const box of $$<HTMLInputElement>('[data-setting]')) {
    const k = box.dataset.setting as keyof typeof settings;
    box.checked = !!settings[k];
    box.addEventListener('change', () => {
      settings[k] = box.checked;
      for (const b of $$<HTMLInputElement>(`[data-setting="${k}"]`)) b.checked = box.checked;
      root.classList.toggle('keys-on', !!settings.shortcuts);
      persist();
      if (k === 'sound' && box.checked) blip(660);
    });
  }

  let audio: AudioContext | undefined;
  function blip(freq: number) {
    if (!settings.sound) return;
    try {
      audio ??= new AudioContext();
      const o = audio.createOscillator();
      const g = audio.createGain();
      o.frequency.value = freq;
      g.gain.setValueAtTime(0.08, audio.currentTime);
      g.gain.exponentialRampToValueAtTime(0.0001, audio.currentTime + 0.18);
      o.connect(g).connect(audio.destination);
      o.start();
      o.stop(audio.currentTime + 0.2);
    } catch {
      /* no sound is fine */
    }
  }

  /* ---------- stopwatch ---------- */
  let running = false;
  let last = 0;
  let timer = 0;
  let current = 0;
  const clock = $('[data-clock]');
  const pause = $<HTMLButtonElement>('[data-pause]');

  function flush() {
    if (!running) return;
    const now = performance.now();
    const d = now - last;
    last = now;
    sim.elapsedMs += d;
    if (current) {
      const it = (sim.items[current] ??= {});
      if (!it.done) it.ms = (it.ms ?? 0) + d;
    }
  }
  const paint = () => {
    clock.textContent = clockText(sim.elapsedMs);
  };
  function setRunning(on: boolean) {
    flush();
    running = on && !allDone();
    last = performance.now();
    clearInterval(timer);
    if (running) timer = window.setInterval(() => (flush(), paint()), 1000);
    pause.textContent = running ? 'Pause' : 'Go on';
    pause.hidden = allDone();
    pause.setAttribute('aria-pressed', String(!running));
    root.classList.toggle('is-running', running);
    paint();
    persist();
  }
  pause.addEventListener('click', () => setRunning(!running));
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && running) setRunning(false);
  });

  /* ---------- inbox ---------- */
  const rows = $$<HTMLAnchorElement>('[data-pick]');
  const mails = $$('[data-mail]');
  const form = $<HTMLFormElement>('[data-form]');
  const status = $('[data-status]');
  const doneCount = () => answers.filter((a) => sim.items[a.n]?.done).length;
  const allDone = () => doneCount() === answers.length;

  function paintRows() {
    for (const r of rows) {
      const n = Number(r.dataset.pick);
      const it = sim.items[n];
      r.classList.toggle('is-done', !!it?.done);
      r.querySelector('[data-mark]')!.textContent = it?.done ? `Sorted: ${it.category}` : '';
      if (n === current) r.setAttribute('aria-current', 'true');
      else r.removeAttribute('aria-current');
    }
    const c = doneCount();
    $('[data-count]').textContent = String(c);
    $<HTMLProgressElement>('[data-meter]').value = c;
    $<HTMLButtonElement>('[data-download]').disabled = c === 0;
    $('[data-reset]').hidden = c === 0 && !Object.keys(sim.traps).length;
  }

  function open(n: number, focus = false) {
    flush();
    current = n;
    for (const m of mails) m.hidden = Number(m.dataset.mail) !== n;
    const it = sim.items[n] ?? {};
    form.reset();
    for (const [name, v] of [['category', it.category], ['urgency', it.urgency], ['reply', it.reply]] as const) {
      const el = v && form.querySelector<HTMLInputElement>(`input[name="${name}"][value="${v}"]`);
      if (el) el.checked = true;
    }
    $('[data-form-n]').textContent = `on email ${n} of ${answers.length}`;
    status.textContent = '';
    paintRows();
    if (focus) {
      const mail = mails.find((m) => Number(m.dataset.mail) === n)!;
      mail.querySelector<HTMLElement>('h3')!.setAttribute('tabindex', '-1');
      mail.querySelector<HTMLElement>('h3')!.focus({ preventScroll: true });
      if (matchMedia('(max-width: 50rem)').matches) mail.scrollIntoView({ block: 'start', behavior: reducedMotion() ? 'auto' : 'smooth' });
    }
  }

  for (const r of rows)
    r.addEventListener('click', (e) => {
      e.preventDefault();
      if (!started) begin();
      open(Number(r.dataset.pick), true);
    });

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const f = new FormData(form);
    const it = (sim.items[current] ??= {});
    flush();
    it.category = String(f.get('category'));
    it.urgency = String(f.get('urgency'));
    it.reply = String(f.get('reply'));
    const first = !it.done;
    it.done = true;
    persist(true);
    blip(880);
    if (allDone()) return finish(first);
    const next = answers.find((a) => !sim.items[a.n]?.done && a.n > current) ?? answers.find((a) => !sim.items[a.n]?.done);
    if (next) open(next.n, true);
    status.textContent = `Saved. ${doneCount()} of ${answers.length} sorted.`;
  });

  /* ---------- start and finish ---------- */
  let started = false;
  const start = $('[data-start]');
  function begin() {
    started = true;
    start.hidden = true;
    $('[data-bar]').hidden = false;
    form.hidden = false;
    root.classList.add('is-sorting');
    const first = answers.find((a) => !sim.items[a.n]?.done) ?? answers[0];
    open(first.n);
    setRunning(!allDone());
  }
  $('[data-go]').addEventListener('click', () => {
    begin();
    open(current, true);
  });

  async function finish(first: boolean) {
    setRunning(false);
    sim.finishedAt ??= new Date().toISOString();
    persist(true);
    paintRows();
    showDone();
    const done = $('[data-done]');
    done.focus();
    if (first && !settings.quiet && !reducedMotion()) {
      const { celebrate } = await import('./celebrate');
      celebrate({ title: 'Inbox sorted: ten emails by hand', level: 10, host: 'Max', trophyHref: `${base}/trophies/` });
    }
  }
  function showDone() {
    const done = $('[data-done]');
    done.hidden = false;
    const each = sim.elapsedMs / answers.length;
    $('[data-done-time]').textContent = `You took ${secondsText(sim.elapsedMs)}. That is about ${secondsText(each)} an email.`;
  }

  /* ---------- compare ---------- */
  function showCompare(focus: boolean) {
    sim.compared = true;
    persist(true);
    $('[data-compare-wait]').hidden = true;
    $('[data-compare]').hidden = false;
    let score = 0;
    for (const a of answers) {
      const it = sim.items[a.n] ?? {};
      const item = $(`[data-cmp="${a.n}"]`);
      const label = (key: string, v?: string) =>
        key === 'reply' ? form.querySelector<HTMLElement>(`input[name="reply"][value="${v}"]`)?.dataset.label : v;
      let bad = false;
      for (const key of ['category', 'urgency', 'reply'] as const) {
        const you = it[key];
        const ok = key === 'reply' ? a.ok.includes(you ?? '') : you === a[key];
        if (ok) score++;
        else bad = true;
        const cell = item.querySelector(`[data-row="${key}"] [data-you]`)!;
        cell.className = ok ? 'is-match' : 'is-miss';
        cell.textContent = '';
        const mark = document.createElement('span');
        mark.className = 'sim-tick';
        mark.textContent = ok ? 'Match' : 'Different';
        cell.append(label(key, you) ?? 'Not sorted', ' ', mark);
      }
      item.querySelector<HTMLElement>('[data-oops]')!.hidden = !bad;
      item.classList.toggle('has-miss', bad);
    }
    $('[data-score]').textContent = String(score);
    $('[data-score-words]').textContent =
      score === 30
        ? 'You matched the helper on every choice. Now check the traps below.'
        : `You matched ${score} of 30 choices. Read the Oops checks. Mistakes here are how you learn.`;
    const pilot = $('[data-pilot]');
    pilot.hidden = false;
    $<HTMLAnchorElement>('[data-pilot-link]').href = `${base}/pilot-card/?hand=${Math.round(sim.elapsedMs / answers.length / 1000)}`;
    if (focus) $('#compare-title').focus();
  }
  $('[data-show-compare]').addEventListener('click', () => showCompare(true));

  /* ---------- traps ---------- */
  const cards = $$('[data-trap]');
  const trapScore = $('[data-trap-score]');
  function paintTraps() {
    const turned = Object.keys(sim.traps).length;
    const right = cards.filter((c) => sim.traps[c.dataset.trap!] === Number(c.dataset.right)).length;
    trapScore.textContent = turned ? `${right} of ${cards.length} traps spotted.` : '';
  }
  function flip(card: HTMLElement, choice: number | undefined, focus: boolean) {
    const front = card.querySelector<HTMLElement>('[data-front]')!;
    const back = card.querySelector<HTMLElement>('[data-back]')!;
    const on = choice !== undefined;
    card.classList.toggle('is-flipped', on);
    front.inert = on;
    back.inert = !on;
    if (!on) {
      if (focus) front.querySelector<HTMLElement>('[data-choice]')!.focus();
      return;
    }
    const right = Number(card.dataset.right);
    const verdict = back.querySelector<HTMLElement>('[data-verdict]')!;
    const rightText = card.querySelector(`[data-choice="${right}"]`)!.textContent!.trim();
    card.dataset.result = choice === right ? 'right' : 'wrong';
    verdict.textContent = choice === right ? `You spotted it. ${rightText}` : `Not quite. The answer is: ${rightText}`;
    back.querySelector<HTMLElement>('[data-again]')!.hidden = false;
    if (focus) verdict.focus();
  }
  for (const card of cards) {
    const id = card.dataset.trap!;
    card.querySelector<HTMLElement>('[data-back]')!.inert = true;
    for (const b of card.querySelectorAll<HTMLButtonElement>('[data-choice]'))
      b.addEventListener('click', () => {
        const choice = Number(b.dataset.choice);
        sim.traps[id] = choice;
        persist(true);
        blip(choice === Number(card.dataset.right) ? 990 : 330);
        flip(card, choice, true);
        paintTraps();
      });
    card.querySelector('[data-again]')!.addEventListener('click', () => flip(card, undefined, true));
    if (sim.traps[id] !== undefined) flip(card, sim.traps[id], false);
  }
  paintTraps();

  /* ---------- log ---------- */
  const logStatus = $('[data-log-status]');
  $('[data-download]').addEventListener('click', () => {
    flush();
    const rows = logRows(sim, answers, replies);
    const blob = new Blob([toCsv(rows)], { type: 'text/csv' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'triage-log.csv';
    a.click();
    URL.revokeObjectURL(a.href);
    sim.downloadedAt = new Date().toISOString();
    persist(true);
    logStatus.textContent = `Downloaded triage-log.csv with ${rows.length - 1} row${rows.length === 2 ? '' : 's'}. Keep it for Level 200.`;
  });
  $('[data-reset]').addEventListener('click', () => {
    if (!confirm('Start the inbox again? Your sorting and trap cards here are cleared. Your badges stay.')) return;
    setRunning(false);
    sim.items = {};
    sim.elapsedMs = 0;
    sim.traps = {};
    delete sim.compared;
    delete sim.finishedAt;
    persist();
    location.reload();
  });

  /* ---------- help and keys ---------- */
  const dialog = $<HTMLDialogElement>('[data-help-dialog]');
  for (const b of $$('[data-help]')) b.addEventListener('click', () => dialog.showModal());

  document.addEventListener('keydown', (e) => {
    if (!settings.shortcuts || e.ctrlKey || e.metaKey || e.altKey || dialog.open) return;
    const t = e.target as HTMLElement;
    if (t.closest('input:not([type=radio]):not([type=checkbox]), textarea, select, [contenteditable]')) return;
    if (t !== document.body && !root.contains(t)) return;
    const k = e.key.toLowerCase();
    if (e.key === '?') {
      e.preventDefault();
      dialog.showModal();
      return;
    }
    if (!started) return;
    const pick = (name: string, value: string) => {
      const el = form.querySelector<HTMLInputElement>(`input[name="${name}"][value="${value}"]`);
      if (!el) return;
      el.checked = true;
      status.textContent = `Picked ${el.dataset.label}.`;
    };
    if (k === 'j' || k === 'k') {
      const i = answers.findIndex((a) => a.n === current);
      const next = answers[(i + (k === 'j' ? 1 : answers.length - 1)) % answers.length];
      open(next.n, true);
    } else if (/^[0-9]$/.test(k)) pick('category', CATEGORIES[(Number(k) + 9) % 10]);
    else if (URGENCY_KEYS[k]) pick('urgency', URGENCY_KEYS[k]);
    else if (REPLY_KEYS[k]) pick('reply', REPLY_KEYS[k]);
    else if (k === 's') setRunning(!running);
    else if (e.key === 'Enter' && !t.closest('a, button, input')) form.requestSubmit();
    else return;
    e.preventDefault();
  });

  /* ---------- restore ---------- */
  start.hidden = false;
  paint();
  paintRows();
  if (Object.keys(sim.items).length) {
    start.querySelector('[data-go]')!.textContent = allDone() ? 'Open the inbox' : 'Carry on sorting';
  }
  if (allDone()) {
    $('[data-bar]').hidden = false;
    showDone();
    if (sim.compared) showCompare(false);
  }
}
