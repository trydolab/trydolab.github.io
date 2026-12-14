// Monday Inbox: one tiny inbox puzzle a week. Picked from the date, so there is no server and no network.
import { isoWeek, mondayOf, pickCall, runLine, scenarioIndex, weekIndex, weeklyRun } from '../lib/monday.mjs';
import { load, update } from './progress';
import { displayDay } from '../lib/dates';

type Mail = { from: string; subject: string; body: string; category: string; question: string; choices: string[]; right: number; why: string };
type Scenario = { id: string; title: string; intro: string; lesson: string; emails: Mail[] };

const SECONDS = 180;
const LETTERS = ['A', 'B', 'C'];
const MARK_TEXT: Record<string, string> = { played: 'You played', rest: 'Week off', gap: 'Quiet week', now: 'This week, still open' };

export function startMonday(now = new Date()) {
  const root = document.querySelector<HTMLElement>('[data-monday]');
  const raw = document.getElementById('monday-data')?.textContent;
  if (!root || !raw) return;
  const sets = JSON.parse(raw) as Scenario[];
  const $ = <T extends HTMLElement = HTMLElement>(s: string) => root.querySelector<T>(s)!;
  const thisIndex = weekIndex(now);
  const thisKey = mondayOf(thisIndex);
  const pick = (index: number) => sets[scenarioIndex(new Date(`${mondayOf(index)}T12:00:00`), sets.length)];

  root.hidden = false;
  document.querySelector<HTMLElement>('[data-archive]')!.hidden = true;
  const practiceNote = document.querySelector<HTMLElement>('[data-practice]')!;

  let set = pick(thisIndex);
  let activeIndex = thisIndex;
  let practice = false;
  let at = 0;
  let score = 0;
  /** Which emails were right in this round, so the card can lead with a real call. Never stored. */
  let rights: number[] = [];
  let answered = false;
  let timer = 0;
  let left = SECONDS;

  const ring = $<HTMLElement>('[data-timer-ring]');
  const timerText = $('[data-timer-text]');
  const timerView = $('[data-timer]');
  const timerToggle = $<HTMLButtonElement>('[data-timer-toggle]');
  timerToggle.addEventListener('click', () => {
    timerView.hidden = !timerView.hidden;
    timerToggle.textContent = timerView.hidden ? 'Show timer' : 'Hide timer';
    timerToggle.setAttribute('aria-expanded', String(!timerView.hidden));
  });
  function tick() {
    left = Math.max(0, left - 1);
    const m = Math.floor(left / 60);
    timerText.textContent = left ? `${m}:${String(left % 60).padStart(2, '0')}` : 'Done';
    ring.style.strokeDashoffset = String(119.4 * (1 - left / SECONDS));
    if (!left) {
      clearInterval(timer);
      timerView.dataset.state = 'over';
      timerView.setAttribute('aria-label', 'Three minutes are up. Take as long as you like.');
    }
  }
  function startTimer() {
    clearInterval(timer);
    left = SECONDS + 1;
    timerView.dataset.state = '';
    timerView.setAttribute('aria-label', 'Time left. There is no penalty.');
    tick();
    timer = window.setInterval(tick, 1000);
  }

  function heading(index: number, label: string) {
    const w = isoWeek(new Date(`${mondayOf(index)}T12:00:00`));
    $('[data-week]').textContent = `${label} · Week ${w.week}, ${w.year}`;
    $('[data-title]').textContent = set.title;
    $('[data-intro]').textContent = set.intro;
  }

  function dots() {
    root.querySelectorAll<HTMLElement>('[data-dot]').forEach((d, i) => {
      d.dataset.state = i < at ? 'done' : i === at ? 'now' : '';
      if (i === at) d.setAttribute('aria-current', 'step');
      else d.removeAttribute('aria-current');
    });
  }

  function show(focus: boolean) {
    const mail = set.emails[at];
    answered = false;
    $('[data-from]').textContent = mail.from;
    $('[data-subject]').textContent = mail.subject;
    $('[data-body]').textContent = mail.body;
    $('[data-question]').textContent = mail.question;
    const feedback = $('[data-feedback]');
    feedback.textContent = '';
    feedback.dataset.state = '';
    const options = $('[data-options]');
    options.replaceChildren(...mail.choices.map((text, i) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'mi-option';
      b.dataset.choice = String(i);
      const letter = document.createElement('span');
      letter.className = 'mi-letter';
      letter.setAttribute('aria-hidden', 'true');
      letter.textContent = LETTERS[i];
      b.append(letter, document.createTextNode(text));
      return b;
    }));
    $('[data-next]').hidden = true;
    dots();
    if (focus) $('[data-subject]').focus();
  }

  $('[data-options]').addEventListener('click', (e) => {
    const b = (e.target as HTMLElement).closest<HTMLButtonElement>('[data-choice]');
    if (!b || answered) return;
    answered = true;
    const mail = set.emails[at];
    const chosen = Number(b.dataset.choice);
    const right = chosen === mail.right;
    if (right) {
      score++;
      rights.push(at);
    }
    root.querySelectorAll<HTMLButtonElement>('[data-choice]').forEach((o) => {
      const i = Number(o.dataset.choice);
      o.setAttribute('aria-disabled', 'true');
      if (i === mail.right) o.dataset.state = 'right';
      else if (i === chosen) o.dataset.state = 'wrong';
      if (i === chosen) o.setAttribute('aria-pressed', 'true');
    });
    const feedback = $('[data-feedback]');
    feedback.dataset.state = right ? 'right' : 'wrong';
    const strong = document.createElement('strong');
    strong.textContent = right ? 'Yes, nice sorting. ' : `Not quite. The best answer is ${LETTERS[mail.right]}. `;
    feedback.replaceChildren(strong, document.createTextNode(mail.why));
    const next = $<HTMLButtonElement>('[data-next]');
    next.textContent = at < set.emails.length - 1 ? 'Next email' : 'See my result';
    next.hidden = false;
  });

  $('[data-next]').addEventListener('click', () => {
    at++;
    if (at < set.emails.length) show(true);
    else finish();
  });

  function weeks() {
    const p = load();
    const played = Object.keys(p.monday ?? {}).map((k) => weekIndex(new Date(`${k}T12:00:00`)));
    const run = weeklyRun(played, thisIndex);
    $('[data-weeks]').replaceChildren(...run.marks.map((m: { monday: string; mark: string }) => {
      const li = document.createElement('li');
      li.dataset.mark = m.mark;
      const d = new Date(`${m.monday}T12:00:00`);
      const dot = document.createElement('span');
      dot.className = 'mi-week-dot';
      dot.setAttribute('aria-hidden', 'true');
      const label = document.createElement('span');
      label.className = 'mi-week-date';
      label.textContent = `${d.getDate()} ${d.toLocaleDateString('en', { month: 'short' })}`;
      const sr = document.createElement('span');
      sr.className = 'bb-visually-hidden';
      sr.textContent = `Week of ${displayDay(d)}: ${MARK_TEXT[m.mark]}`;
      li.append(dot, label, sr);
      return li;
    }));
    $('[data-run]').textContent = runLine(run);
    return run;
  }

  function finish(saved?: { score: number; total: number }) {
    clearInterval(timer);
    const total = set.emails.length;
    if (saved) score = saved.score;
    else if (!practice) {
      update((p) => {
        const old = p.monday?.[thisKey];
        p.monday = { ...p.monday, [thisKey]: { id: set.id, score: Math.max(old?.score ?? 0, score), total, at: new Date().toISOString() } };
      });
    }
    $('[data-stage]').hidden = true;
    $('[data-dots]').hidden = true;
    $('[data-clock]').hidden = true;
    const done = $('[data-done]');
    done.hidden = false;
    done.dataset.perfect = String(score === total);
    const kind = score === total ? 'All right. Lovely sorting.' : score === 0 ? 'A tricky one. Read the answers and try again.' : 'Good work. Every try teaches you something.';
    $('[data-score]').textContent = `${practice ? 'Practice: you' : 'You'} got ${score} of ${total}. ${kind}`;
    $('[data-lesson]').textContent = set.lesson;
    weeks();
    $<HTMLButtonElement>('[data-last]').hidden = practice;
    $('[data-share]').hidden = true;
    if (!saved) $('[data-score]').focus();
  }

  function begin(index: number, asPractice: boolean, focus: boolean) {
    clearTimeout(drawWait);
    activeIndex = index;
    practice = asPractice;
    practiceNote.hidden = !practice;
    set = pick(index);
    at = 0;
    score = 0;
    rights = [];
    heading(index, practice ? 'Practice' : 'This week');
    $('[data-stage]').hidden = false;
    $('[data-dots]').hidden = false;
    $('[data-clock]').hidden = false;
    $('[data-done]').hidden = true;
    startTimer();
    show(focus);
  }

  $('[data-again]').addEventListener('click', () => begin(activeIndex, practice, true));
  $('[data-last]').addEventListener('click', () => begin(thisIndex - 1, true, true));

  /* ---------- result card: drawn here, never uploaded ---------- */
  const nameBox = $<HTMLInputElement>('[data-card-name]');
  const cardDownload = $<HTMLAnchorElement>('[data-card-download]');
  const cardPrint = $<HTMLButtonElement>('[data-card-print]');
  let drawWait = 0;
  async function drawCard() {
    const { cardWords, drawMondayCard } = await import('./monday-card');
    const p = load();
    const played = Object.keys(p.monday ?? {}).map((k) => weekIndex(new Date(`${k}T12:00:00`)));
    const w = isoWeek(new Date(`${mondayOf(activeIndex)}T12:00:00`));
    const week = `${practice ? 'Practice: ' : ''}Week ${w.week}, ${w.year}`;
    const name = nameBox.value.trim();
    const card = {
      title: set.title,
      week,
      practice,
      score,
      total: set.emails.length,
      weeks: weeklyRun(played, thisIndex).weeks,
      name,
      call: pickCall(set, rights),
    };
    const url = drawMondayCard(card);
    const words = cardWords(card);
    $('[data-card-lead]').textContent = rights.length
      ? 'The card leads with one call you got right, and why. Your score sits small at the bottom.'
      : 'The card shows the rule for this set. Your score sits small at the bottom.';
    const img = $<HTMLImageElement>('[data-card-img]');
    img.src = url;
    // Same order as the picture: the call and its reason first, the score last.
    img.alt = `Practice result card. ${words.week}. ${words.label}: ${words.decision.replace(/[.!?]$/, '')}. ${words.why ? `${words.why} ` : ''}${words.small} ${words.foot}`;
    cardDownload.href = url;
    cardPrint.disabled = false;
    cardDownload.download = `monday-inbox-${mondayOf(activeIndex)}${practice ? '-practice' : ''}.png`;
    $('[data-share]').hidden = false;
  }
  $('[data-card-make]').addEventListener('click', async () => {
    await drawCard();
    nameBox.focus();
  });
  cardPrint.addEventListener('click', () => {
    document.documentElement.dataset.miPrinting = 'card';
    window.print();
  });
  window.addEventListener('afterprint', () => { delete document.documentElement.dataset.miPrinting; });
  nameBox.addEventListener('input', () => {
    cardDownload.removeAttribute('href');
    cardPrint.disabled = true;
    clearTimeout(drawWait);
    drawWait = window.setTimeout(drawCard, 250);
  });

  const saved = load().monday?.[thisKey];
  if (saved && sets.some((s) => s.id === saved.id)) {
    set = sets.find((s) => s.id === saved.id)!;
    heading(thisIndex, 'This week');
    finish(saved);
  } else begin(thisIndex, false, false);
}
