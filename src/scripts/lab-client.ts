// Lab page behaviour. Every feature here is an extra: the page reads fine without it.
import { labOf, load, record, recordQuiz, reducedMotion, storageWorks, streak } from './progress';
import { exerciseTicks } from '../lib/practice-marks.mjs';
import { watchPicture } from './shot-loader';

const root = document.querySelector<HTMLElement>('[data-lab]');
const slug = root?.dataset.slug ?? '';
// No host on pages outside the Bright Bikes shop: the results then speak plainly.
const host = root?.dataset.host ?? '';
const says = host ? `${host} says: ` : '';
// A draft lab (not walked yet, or a sample) earns no badge, so it never celebrates one.
const draft = root?.dataset.draft === 'yes';
const labTitle = root?.dataset.title ?? '';
const level = Number(root?.dataset.level ?? 0);
const trophyHref = root?.dataset.trophies ?? '#';
// The exercises that count toward "done". An optional stretch is extra and never blocks it.
const requiredIds = () => [...document.querySelectorAll<HTMLElement>('[data-exercise]:not([data-optional])')].map((el) => el.dataset.exercise!);
const optionalCount = () => document.querySelectorAll('[data-exercise][data-optional]').length;


/* ---------- questions ---------- */

type Outcome = { ok: boolean };

function wireQuestion(fs: HTMLFieldSetElement, onChecked: (o: Outcome) => void, allowRetry: boolean) {
  fs.querySelector<HTMLElement>('[data-nojs]')!.hidden = true;
  const actions = fs.querySelector<HTMLElement>('[data-actions]')!;
  actions.hidden = false;
  const checkBtn = fs.querySelector<HTMLButtonElement>('[data-check]')!;
  const retryBtn = fs.querySelector<HTMLButtonElement>('[data-retry]')!;
  const result = fs.querySelector<HTMLElement>('[data-result]')!;
  const inputs = [...fs.querySelectorAll<HTMLInputElement>('input')];
  const rows = [...fs.querySelectorAll<HTMLElement>('li[data-option]')];
  const correct = new Set((fs.dataset.correct ?? '').split(',').filter(Boolean).map(Number));

  const reset = () => {
    for (const i of inputs) {
      i.checked = false;
      i.disabled = false;
    }
    for (const r of rows) {
      r.className = '';
      r.querySelector<HTMLElement>('[data-why]')!.hidden = true;
    }
    result.textContent = '';
    result.className = 'bb-q-result';
    checkBtn.hidden = false;
    retryBtn.hidden = true;
    fs.dataset.state = '';
  };

  checkBtn.addEventListener('click', () => {
    const picked = new Set(inputs.filter((i) => i.checked).map((i) => Number(i.value)));
    if (!picked.size) {
      result.textContent = 'Pick an answer first, then press Check.';
      return;
    }
    const ok = picked.size === correct.size && [...picked].every((p) => correct.has(p));
    // "Also right" only makes sense when the learner already picked a right answer (tester U0-U1).
    const anyRightPicked = [...picked].some((p) => correct.has(p));
    const missedWord = fs.dataset.type === 'single' || !anyRightPicked ? 'The right answer.' : 'Also right.';
    rows.forEach((row, idx) => {
      const isRight = correct.has(idx);
      const isPicked = picked.has(idx);
      row.className = isRight ? (isPicked ? 'is-right' : 'is-missed') : isPicked ? 'is-wrong' : '';
      const why = row.querySelector<HTMLElement>('[data-why]')!;
      why.hidden = false;
      why.querySelector('[data-verdict]')!.textContent = isRight ? (isPicked ? 'Right.' : missedWord) : isPicked ? 'Not this one.' : 'Not right.';
    });
    inputs.forEach((i) => (i.disabled = true));
    result.className = `bb-q-result ${ok ? 'is-right' : 'is-wrong'}`;
    result.textContent = ok ? `${says}That's right.` : `${says}Not quite. Read the notes to see why.`;
    checkBtn.hidden = true;
    retryBtn.hidden = !(allowRetry && !ok);
    fs.dataset.state = ok ? 'right' : 'wrong';
    (retryBtn.hidden ? result : retryBtn).focus();
    onChecked({ ok });
  });

  retryBtn.addEventListener('click', () => {
    reset();
    inputs[0]?.focus();
  });

  return reset;
}

/* ---------- knowledge checks (one per exercise) ---------- */

for (const wrap of document.querySelectorAll<HTMLElement>('[data-check-q]')) {
  const id = wrap.dataset.checkQ!;
  const fs = wrap.querySelector<HTMLFieldSetElement>('fieldset[data-q]')!;
  wireQuestion(fs, ({ ok }) => ok && record(slug, (l) => (l.checks[id] = true)), true);
}

/* ---------- "I can see this" ticks ---------- */

const state = load();
for (const box of document.querySelectorAll<HTMLInputElement>('[data-tick]')) {
  const id = box.dataset.tick!;
  (box.closest('[data-tick-wrap]') as HTMLElement).hidden = false;
  box.checked = !!labOf(state, slug).ticks[id];
  box.addEventListener('change', () => {
    record(slug, (l) => (l.ticks[id] = box.checked));
    showSummary();
  });
}

/* ---------- end-of-lab quiz ---------- */

const quiz = document.querySelector<HTMLElement>('[data-quiz]');
if (quiz) {
  const total = Number(quiz.dataset.total);
  const passPercent = Number(quiz.dataset.pass);
  const score = quiz.querySelector<HTMLElement>('[data-score]')!;
  const line = quiz.querySelector<HTMLElement>('[data-score-line]')!;
  const best = quiz.querySelector<HTMLElement>('[data-score-best]')!;
  const links = quiz.querySelector<HTMLElement>('[data-score-links]')!;
  const review = quiz.querySelector<HTMLElement>('[data-score-review]')!;
  const exerciseLine = quiz.querySelector<HTMLElement>('[data-score-exercises]')!;
  const questions = [...quiz.querySelectorAll<HTMLFieldSetElement>('fieldset[data-q]')];
  const results = new Map<HTMLFieldSetElement, boolean>();

  const resets = questions.map((fs) =>
    wireQuestion(
      fs,
      ({ ok }) => {
        results.set(fs, ok);
        if (results.size < total) return;
        const right = [...results.values()].filter(Boolean).length;
        const saved = recordQuiz(slug, right, total, passPercent);
        score.hidden = false;
        links.hidden = !saved.result.passed || draft;
        const passedNow = (right / total) * 100 >= passPercent;
        const missed = questions.filter((q) => results.get(q) === false);
        line.textContent = passedNow
          ? `Quiz passed: ${right} of ${total}. ${missed.length ? `Look back at the decision${missed.length === 1 ? '' : 's'} you missed.` : 'You caught every one.'}${draft ? ' This lab is not walked yet, so it earns no badge.' : ''}`
          : `Quiz not passed yet: ${right} of ${total}. Look back at what you missed. Try again to pass.`;
        // One link per missed question, so the learner can go straight back to it.
        review.replaceChildren();
        review.hidden = !missed.length;
        missed.forEach((q, i) => {
          const a = document.createElement('a');
          a.href = `#${q.id}`;
          a.textContent = `Look at question ${questions.indexOf(q) + 1} again`;
          review.append(...(i ? [' ', a] : [a]));
        });
        // The exercises are a separate finish line. Passing the quiz does not tick them.
        const required = requiredIds();
        const exercises = required.length;
        const ticked = exerciseTicks(labOf(load(), slug).ticks, required);
        exerciseLine.hidden = false;
        exerciseLine.textContent = ticked >= exercises
          ? `Exercises: all ${exercises} ticked.`
          : `Exercises: ${ticked} of ${exercises} ticked. ${draft ? 'Ticks are your own notes until this lab is walked.' : 'Tick each one to finish the lab.'}`;
        best.textContent = `Best score: ${saved.result.best} out of ${saved.result.total}. Tries: ${saved.result.attempts}.`;
        showSummary();
        if (saved.justPassed && !draft && !reducedMotion()) {
          import('./celebrate').then((m) => m.celebrate({ title: labTitle, level, host, trophyHref }));
        }
      },
      false,
    ),
  );

  quiz.querySelector('[data-quiz-reset]')!.addEventListener('click', () => {
    results.clear();
    resets.forEach((r) => r());
    score.hidden = true;
    review.hidden = true;
    exerciseLine.hidden = true;
    questions[0].scrollIntoView({ block: 'center' });
    questions[0].querySelector('input')?.focus();
  });

  const prior = labOf(state, slug).quiz;
  if (prior) {
    best.textContent = `Your best score so far: ${prior.best} out of ${prior.total}.`;
    score.hidden = false;
    line.textContent = prior.passed ? `${says}You already passed this quiz. Beat your best!` : `${says}Have another go.`;
    links.hidden = !prior.passed || draft;
  }
}

/* ---------- freshness (re-checked in the browser, so it stays honest between builds) ---------- */

for (const chip of document.querySelectorAll<HTMLElement>('[data-fresh]')) {
  const age = Math.floor((Date.now() - Date.parse(chip.dataset.date!)) / 864e5);
  const state = age > Number(chip.dataset.red) ? 'stale' : age > Number(chip.dataset.green) ? 'aging' : 'fresh';
  chip.dataset.state = state;
  chip.querySelector('[data-fresh-word]')!.textContent = { fresh: 'Fresh', aging: 'Check soon', stale: 'May be out of date' }[state];
  const banner = document.querySelector<HTMLElement>('[data-stale-banner]');
  if (banner) banner.hidden = state !== 'stale';
}

/* ---------- progress line ---------- */

function showSummary() {
  const el = document.querySelector<HTMLElement>('[data-summary]');
  if (!el) return;
  el.hidden = false;
  if (!storageWorks()) {
    el.textContent = 'This browser cannot save your progress. You can still do every lab.';
    return;
  }
  const p = load();
  const l = labOf(p, slug);
  const required = requiredIds();
  const exercises = required.length;
  const done = exerciseTicks(l.ticks, required);
  const extra = optionalCount();
  const bits = [`${done} of ${exercises} exercises ticked${extra ? (extra === 1 ? ' (the optional stretch is extra)' : ` (the ${extra} optional ones are extra)`) : ''}`];
  if (l.quiz) bits.push(`quiz best ${l.quiz.best} of ${l.quiz.total}`);
  const s = streak(p);
  if (s > 1) bits.push(`${s} days in a row`);
  el.textContent = `Your progress: ${bits.join(', ')}.`;
}
showSummary();

/* ---------- picture zoom (native <dialog>) ---------- */

let dialog: HTMLDialogElement | null = null;
const isDark = () => {
  const t = document.documentElement.dataset.theme;
  return t ? t === 'dark' : !matchMedia('(prefers-color-scheme: light)').matches;
};

// The zoomed picture keeps the outline the page draws (overlay mode), sized to the picture itself.
function placeZoomBoxes() {
  const pic = dialog?.querySelector<HTMLElement>('[data-zoom-pic]');
  const img = pic?.querySelector('img');
  const layer = pic?.querySelector<HTMLElement>('[data-zoom-boxes]');
  if (!img || !layer || !img.naturalWidth || !img.naturalHeight) return;
  // The picture is drawn with object-fit: contain, so it may not fill its box.
  const s = Math.min(img.clientWidth / img.naturalWidth, img.clientHeight / img.naturalHeight);
  const w = img.naturalWidth * s;
  const h = img.naturalHeight * s;
  Object.assign(layer.style, { left: `${img.offsetLeft + (img.clientWidth - w) / 2}px`, top: `${img.offsetTop + (img.clientHeight - h) / 2}px`, width: `${w}px`, height: `${h}px` });
}

function openZoom(a: HTMLAnchorElement) {
  if (!dialog) {
    dialog = document.createElement('dialog');
    dialog.className = 'bb-lightbox';
    dialog.setAttribute('aria-label', 'Larger picture');
    // The frame shows "Picture loading", or the slow and failed states, as in the page (shot-loader.ts).
    dialog.innerHTML = '<form method="dialog"><button class="bb-btn" autofocus>Close picture</button></form><div class="bb-lightbox-pic bb-shot-frame" data-zoom-pic></div><p></p>';
    dialog.addEventListener('click', (e) => e.target === dialog && dialog!.close());
    addEventListener('resize', placeZoomBoxes);
    document.body.append(dialog);
  }
  const pic = dialog.querySelector<HTMLElement>('[data-zoom-pic]')!;
  const src = isDark() ? a.dataset.dark! : a.dataset.light!;
  const links = [...document.querySelectorAll<HTMLAnchorElement>('a.bb-shot-link')].filter((x) => x.dataset.light === a.dataset.light);
  // A new picture each time, so the last one never lingers while this one loads. Its size keeps the space.
  const img = new Image();
  // After "Try again" the thumbnail has a longer address. It is the one that arrives, so zoom uses it too.
  const thumb = links.flatMap((x) => [...x.querySelectorAll('img')]).find((x) => x.getAttribute('src')!.split('?')[0] === src);
  for (const attr of ['width', 'height']) if (thumb?.hasAttribute(attr)) img.setAttribute(attr, thumb.getAttribute(attr)!);
  img.addEventListener('load', placeZoomBoxes);
  img.src = thumb?.getAttribute('src') ?? src;
  img.alt = a.dataset.alt ?? '';
  pic.replaceChildren(img);
  // A step's help link zooms the same picture, so take the outline from the picture that has one.
  const boxes = links.find((x) => x.querySelector('[data-boxes]'));
  if (boxes) {
    const layer = Object.assign(document.createElement('span'), { className: 'bb-lightbox-boxes' });
    layer.dataset.zoomBoxes = '';
    layer.setAttribute('aria-hidden', 'true');
    for (const b of boxes.querySelectorAll('[data-boxes]')) layer.append(b.cloneNode(true));
    pic.append(layer);
  }
  // The alt text ends with its own full stop, so do not add a second one.
  const alt = (a.dataset.alt ?? '').replace(/[.\s]+$/, '');
  dialog.querySelector('p')!.textContent = a.dataset.placeholder
    ? `${alt}. Made on ${a.dataset.captured}. It is a drawing, not a real screenshot. The real screen may look different.`
    : `${alt}. Taken on ${a.dataset.captured}. The screen may have changed since then.`;
  dialog.showModal();
  watchPicture(img);
  placeZoomBoxes();
}

document.addEventListener('click', (e) => {
  const a = (e.target as HTMLElement).closest<HTMLAnchorElement>('.bb-shot-link');
  if (!a) return;
  e.preventDefault();
  openZoom(a);
});

/* ---------- help note for a friend ---------- */

for (const wrap of document.querySelectorAll<HTMLElement>('[data-share-wrap]')) {
  wrap.hidden = false;
  const btn = wrap.querySelector<HTMLButtonElement>('[data-share]')!;
  const status = wrap.querySelector<HTMLElement>('[data-share-status]')!;
  btn.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(btn.dataset.note!);
      status.textContent = 'Help note copied. Paste it in a chat.';
      btn.textContent = 'Note copied';
    } catch {
      status.textContent = 'Could not copy. Select the page text instead.';
    }
    setTimeout(() => (btn.textContent = 'Make a help note'), 2200);
  });
}

/* ---------- print cheat sheet ---------- */

const printBtn = document.querySelector<HTMLButtonElement>('[data-print-cheat]');
if (printBtn) {
  printBtn.hidden = false;
  printBtn.addEventListener('click', () => {
    document.body.classList.add('bb-print-cheat');
    window.print();
  });
  window.addEventListener('afterprint', () => document.body.classList.remove('bb-print-cheat'));
}
