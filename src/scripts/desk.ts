// The desk pages: count first picks and first checks. In memory only. Nothing is saved or sent.
import { scoreRound, scoreSort, keptOutcomes } from '../lib/lenses.mjs';

interface DeskItem {
  id: string; category: string; urgency: string; action: string; alsoOk: string[]; alsoCategory: string[]; alsoUrgency: string[]; right: number; outcome: string;
}

const LETTERS = ['A', 'B', 'C'];

function fill(list: HTMLElement, lines: string[], empty: string) {
  list.replaceChildren(...(lines.length ? lines : [empty]).map((line) => {
    const li = document.createElement('li');
    li.textContent = line;
    if (!lines.length) li.dataset.empty = '';
    return li;
  }));
}

function startRound(root: HTMLElement, items: DeskItem[]) {
  const cards = [...root.querySelectorAll<HTMLElement>('[data-round-item]')];
  const roundItems = cards.map((c) => items.find((i) => i.id === c.dataset.roundItem)!).filter(Boolean);
  const status = root.querySelector<HTMLElement>('[data-round-status]')!;
  const result = root.querySelector<HTMLElement>('[data-round-result]')!;
  let picks: { item: string; choice: number }[] = [];

  const finish = () => {
    const s = scoreRound(roundItems, picks);
    if (!s.done) {
      status.textContent = `First picks: ${s.answered} of ${s.total} made.`;
      return;
    }
    const head = `First picks: ${s.score} of ${s.total} right.`;
    root.querySelector('[data-round-score]')!.textContent = head;
    fill(root.querySelector<HTMLElement>('[data-round-kept]')!, keptOutcomes(roundItems, s.rights),
      'Nothing kept yet. Read the why under each one, then try again.');
    result.hidden = false;
    status.textContent = `${head} Your round is done.`;
  };

  for (const card of cards) {
    const id = card.dataset.roundItem!;
    const note = card.querySelector<HTMLElement>('[data-round-first]')!;
    card.querySelectorAll<HTMLDetailsElement>('details[data-round-pick]').forEach((d) => {
      // Native toggle events can coalesce. Record activation before the disclosure changes.
      d.querySelector('summary')?.addEventListener('click', () => {
        if (d.open || picks.some((p) => p.item === id)) return;
        const choice = Number(d.dataset.roundPick);
        picks.push({ item: id, choice });
        const right = d.dataset.right === 'yes';
        card.dataset.firstPick = right ? 'right' : 'wrong';
        note.textContent = `Your first pick: ${LETTERS[choice]}. ${right ? 'That matches the helper.' : 'Not the helper\u2019s answer. Read why, then look again.'}`;
        note.hidden = false;
        finish();
      });
    });
  }

  root.querySelector('[data-round-again]')?.addEventListener('click', () => {
    picks = [];
    for (const card of cards) {
      delete card.dataset.firstPick;
      card.querySelector<HTMLElement>('[data-round-first]')!.hidden = true;
      card.querySelectorAll<HTMLDetailsElement>('details').forEach((d) => { d.open = false; });
    }
    result.hidden = true;
    status.textContent = 'The round is fresh. Your next first picks count.';
    cards[0]?.querySelector<HTMLElement>('summary')?.focus();
  });
}

function startSort(root: HTMLElement, items: DeskItem[]) {
  const form = root.querySelector<HTMLFormElement>('[data-sort-form]')!;
  const hint = root.querySelector<HTMLElement>('[data-sort-hint]')!;
  const result = root.querySelector<HTMLElement>('[data-sort-result]')!;
  root.querySelector<HTMLElement>('[data-sort-nojs]')!.hidden = true;
  root.querySelector<HTMLElement>('[data-sort-actions]')!.hidden = false;
  root.querySelectorAll<HTMLElement>('[data-sort-controls]').forEach((c) => { c.hidden = false; });
  root.querySelectorAll<HTMLElement>('[data-sort-answer]').forEach((a) => { a.hidden = true; });
  let first: ReturnType<typeof scoreSort> | null = null;

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const picks: Record<string, Record<string, string>> = {};
    let empty = 0;
    for (const card of form.querySelectorAll<HTMLElement>('[data-sort-item]')) {
      const pick: Record<string, string> = {};
      card.querySelectorAll<HTMLSelectElement>('select[data-sort-pick]').forEach((s) => {
        pick[s.dataset.sortPick!] = s.value;
        if (!s.value) empty += 1;
      });
      picks[card.dataset.sortItem!] = pick;
    }
    if (empty) {
      hint.textContent = `${empty} ${empty === 1 ? 'box is' : 'boxes are'} still on "Pick one". Fill every box, then check.`;
      [...form.querySelectorAll<HTMLSelectElement>('select[data-sort-pick]')].find((s) => !s.value)?.focus();
      return;
    }
    const now = scoreSort(items, picks);
    const isFirst = !first;
    if (!first) first = now;
    for (const row of now.rows) {
      const card = form.querySelector<HTMLElement>(`[data-sort-item="${row.id}"]`)!;
      const list = card.querySelector<HTMLElement>('[data-sort-match]')!;
      fill(list, [
        `Category: ${row.category ? 'matches the helper' : 'not the same as the helper'}.`,
        `Urgency: ${row.urgency ? 'matches the helper' : 'not the same as the helper'}.`,
        `The reply: ${row.action ? 'matches the helper' : 'not the same as the helper'}.`,
      ], '');
      list.hidden = false;
      card.querySelector<HTMLElement>('[data-sort-answer]')!.hidden = false;
    }
    const allThree = first.rows.filter((r) => r.category && r.urgency && r.action).map((r) => r.id);
    root.querySelector('[data-sort-score]')!.textContent = isFirst
      ? `First check: ${first.score} of ${first.total} right.`
      : `Your first check still counts: ${first.score} of ${first.total}. This check: ${now.score}.`;
    fill(root.querySelector<HTMLElement>('[data-sort-kept]')!, keptOutcomes(items, allThree),
      'Nothing kept yet. Open each helper\u2019s answer to see the trap.');
    result.hidden = false;
    hint.textContent = isFirst ? 'Checked. Open each helper\u2019s answer to see why.' : 'Checked again. Only the first check counts.';
    result.focus();
  });
}

export function startDesk() {
  const page = document.querySelector<HTMLElement>('[data-desk-page]');
  const raw = document.getElementById('desk-data')?.textContent;
  if (!page || !raw) return;
  const items = JSON.parse(raw) as DeskItem[];
  const round = page.querySelector<HTMLElement>('[data-desk-round]');
  const sort = page.querySelector<HTMLElement>('[data-desk-sort]');
  if (round) startRound(round, items);
  if (sort) startSort(sort, items);
}
