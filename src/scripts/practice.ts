// Signed-out practice pages. The first pick on each question counts, so the receipt rewards judgment, not clicking.
// Saves only a date per practice in the progress file. Never ticks a lab, never saves answers, never sends anything.
// A wrong first pick fixed on a second look saves a separate "corrected on review" date: no points, not a receipt.
import { correctedKey, load, save } from './progress';
import { localDay } from '../lib/dates';

/** `peek` means the learner opened the answer, rather than looking again at the source. */
export type AnswerDetail = { right: boolean; peek?: boolean };

// "E09", "e-9", "18th December", "#3" and "27 minutes" all mean what they say.
const factKey = (s: string) => s.toUpperCase()
  .replace(/\b(THE|ANSWER|EMAIL|JOB|DAY|FRIDAY|DECEMBER|DEC|MINUTES?|MINS?|MESSAGE|NUMBER)\b/g, ' ')
  .replace(/(\d)(ST|ND|RD|TH)\b/g, '$1')
  .replace(/[^A-Z0-9]/g, '')
  .replace(/(^|\D)0+(?=\d)/g, '$1');

export function startPractice(root = document.querySelector<HTMLElement>('[data-practice]')) {
  if (!root) return;
  const id = root.dataset.practice!;
  const questions = [...root.querySelectorAll<HTMLElement>('[data-pq]')];
  const receipt = root.querySelector<HTMLElement>('[data-practice-receipt]');
  const detail = root.querySelector<HTMLElement>('[data-practice-receipt-detail]');
  const retry = root.querySelector<HTMLElement>('[data-practice-retry]');
  const corrected = root.querySelector<HTMLElement>('[data-practice-corrected]');
  const correctedDetail = root.querySelector<HTMLElement>('[data-practice-corrected-detail]');
  const review = root.querySelector<HTMLFormElement>('[data-review-check]')!;
  const fact = review.querySelector<HTMLInputElement>('[data-review-fact]')!;
  const hint = review.querySelector<HTMLElement>('[data-review-hint]')!;
  const peeked = root.querySelector<HTMLElement>('[data-practice-peeked]');
  const status = root.querySelector<HTMLElement>('[data-practice-status]');
  const first = new Map<HTMLElement, boolean>();
  const found = new Set<HTMLElement>();
  let peek = false;
  // Later steps can give away an earlier answer, so they wait until it is found. Without JavaScript they all show.
  const later = [...root.querySelectorAll<HTMLElement>('[data-after]')];
  const hideLater = () => { for (const el of later) el.hidden = true; };
  hideLater();

  const finish = () => {
    if (found.size < questions.length) return;
    for (const el of later) if (el.dataset.after === 'done') el.hidden = false;
    if ([...first.values()].every(Boolean)) {
      const progress = load();
      progress.practice ??= {};
      const at = progress.practice[id] ??= localDay();
      const saved = save(progress);
      if (detail) {
        detail.textContent = saved
          ? `Saved as practice in this browser on ${at}, separate from the full lab. Only the date is kept, not your answers. The lab is not ticked.`
          : 'This browser could not save it. That is fine. The lab is not ticked.';
      }
      if (receipt) receipt.hidden = false;
      if (status) status.textContent = `Practice receipt: ${root.dataset.receiptText}. ${detail?.textContent ?? ''}`;
      root.dataset.practiceDone = 'yes';
    } else if (retry) {
      retry.hidden = false;
      if (peek) {
        if (peeked) peeked.hidden = false;
        if (status) status.textContent = peeked?.textContent ?? '';
        return;
      }
      review.hidden = false;
      if (status) status.textContent = 'You fixed it. You can check one fact to keep a note.';
    }
  };

  review.addEventListener('submit', (event) => {
    event.preventDefault();
    if (review.hidden || peek || found.size !== questions.length || ![...first.values()].includes(false)) return;
    if (factKey(fact.value) !== factKey(review.dataset.reviewCheck!)) {
      hint.textContent = fact.value.trim() ? 'Look at the source above and try that fact again.' : 'Type your answer first. Then press the button.';
      fact.focus();
      return;
    }
    fact.value = '';
    review.hidden = true;
    const progress = load();
    progress.practice ??= {};
    const at = progress.practice[correctedKey(id)] ??= localDay();
    const saved = save(progress);
    if (correctedDetail) {
      correctedDetail.textContent = saved
        ? `You checked again and fixed it. Saved as a corrected note in this browser on ${at}. Only the date is kept, not your answers. It is not a first-pass receipt. No points. The lab is not ticked.`
        : 'You checked again and fixed it. This browser could not save the note. That is fine. No points. The lab is not ticked.';
    }
    if (corrected) corrected.hidden = false;
    root.dataset.practiceReviewed = 'yes';
    if (status) status.textContent = `${corrected?.querySelector('.px-corrected-head')?.textContent ?? ''} ${correctedDetail?.textContent ?? ''}`;
    corrected?.focus();
  });

  const answer = (q: HTMLElement, right: boolean, peeking = false) => {
    if (peeking) {
      peek = true;
      if (!review.hidden) {
        review.hidden = true;
        if (peeked) peeked.hidden = false;
        if (status) status.textContent = peeked?.textContent ?? '';
      }
    }
    if (!first.has(q)) first.set(q, right);
    q.dataset.firstPick = first.get(q) ? 'right' : 'wrong';
    if (right && !found.has(q)) {
      found.add(q);
      for (const el of later) if (el.dataset.after === q.dataset.pq) el.hidden = false;
      q.dispatchEvent(new CustomEvent('practice:right', { bubbles: true }));
      finish();
    }
  };

  for (const q of questions) {
    for (const d of q.querySelectorAll<HTMLDetailsElement>(':scope details[data-pick]')) {
      if (d.closest('[data-pq]') !== q) continue;
      d.querySelector('summary')?.addEventListener('click', () => {
        if (d.open) return;
        if (status) status.textContent = d.querySelector('.t1-why')?.textContent ?? '';
        answer(q, d.dataset.right === 'yes');
      });
    }
    q.addEventListener('practice:answer', (e) => {
      const d = (e as CustomEvent<AnswerDetail>).detail;
      answer(q, d.right, d.peek);
    });
  }

  root.querySelector('[data-practice-reset]')?.addEventListener('click', () => {
    first.clear();
    found.clear();
    peek = false;
    review.hidden = true;
    fact.value = '';
    hint.textContent = '';
    for (const q of questions) delete q.dataset.firstPick;
    for (const d of root.querySelectorAll<HTMLDetailsElement>('details[data-pick]')) d.open = false;
    if (retry) retry.hidden = true;
    if (corrected) corrected.hidden = true;
    if (peeked) peeked.hidden = true;
    delete root.dataset.practiceReviewed;
    if (status) status.textContent = '';
    hideLater();
    root.dispatchEvent(new CustomEvent('practice:reset'));
    const head = questions[0]?.querySelector<HTMLElement>('h2, h3');
    if (head) {
      head.tabIndex = -1;
      head.focus();
    }
  });

  // Already done before? Say so quietly. The receipt still needs a fresh first-pick run to show again.
  const saved = load().practice;
  const before = saved?.[id];
  const fixedOn = saved?.[correctedKey(id)];
  const note = root.querySelector<HTMLElement>('[data-practice-before]');
  if ((before || fixedOn) && note) {
    note.textContent = before
      ? `You finished this practice on ${before}. You can do it again.`
      : `You corrected this practice on review on ${fixedOn}. You can do it again.`;
    note.hidden = false;
  }
}
