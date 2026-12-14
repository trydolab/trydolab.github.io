// Prompt library: swap {slots} for the learner's words, filter, and copy in one click.
import { load, update, type Tier } from './progress';
import { has } from './access';
import { SLOTS, type Slot } from '../data/prompts';

const keys = Object.keys(SLOTS) as Slot[];

async function copyText(text: string, node: Element) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const range = document.createRange();
    range.selectNodeContents(node);
    const sel = getSelection();
    sel?.removeAllRanges();
    sel?.addRange(range);
    return document.execCommand('copy');
  }
}

export function startPrompts() {
  const form = document.querySelector<HTMLFormElement>('[data-prompt-you]')!;
  const filter = document.querySelector<HTMLFieldSetElement>('[data-prompt-filter]')!;
  const count = document.querySelector<HTMLElement>('[data-prompt-count]')!;
  const empty = document.querySelector<HTMLElement>('[data-prompt-empty]')!;
  const cards = [...document.querySelectorAll<HTMLElement>('.pr-card')];
  const labGroups = document.querySelectorAll<HTMLElement>('[data-lab-prompts]');
  document.querySelector<HTMLElement>('[data-prompt-nojs]')!.hidden = true;
  form.hidden = false;
  filter.hidden = false;

  const p = load();
  const you: Partial<Record<Slot, string>> = { ...(p.you ?? {}) };
  if (!you.name && p.name) you.name = p.name;
  const input = (k: Slot) => form.elements.namedItem(k) as HTMLInputElement;

  function paint() {
    for (const k of keys) {
      const v = you[k]?.trim();
      for (const m of document.querySelectorAll<HTMLElement>(`mark[data-slot="${k}"]`)) {
        m.textContent = v || SLOTS[k].fallback;
        m.dataset.filled = String(!!v);
      }
    }
    const email = input('email');
    const hint = form.querySelector<HTMLElement>('[data-hint="email"]')!;
    const bad = !!email.value && !email.validity.valid;
    email.setAttribute('aria-invalid', String(bad));
    hint.textContent = bad ? 'That does not look like an email address yet. Try name@example.com.' : SLOTS.email.hint;
    hint.dataset.bad = String(bad);
  }

  for (const k of keys) input(k).value = you[k] ?? '';
  form.addEventListener('input', () => {
    for (const k of keys) {
      const v = input(k).value.trim();
      if (v) you[k] = v;
      else delete you[k];
    }
    paint();
    update((pp) => {
      if (Object.keys(you).length) pp.you = { ...you };
      else delete pp.you;
    }, false);
  });
  form.addEventListener('submit', (e) => e.preventDefault());
  form.querySelector('[data-you-clear]')!.addEventListener('click', () => {
    for (const k of keys) {
      input(k).value = '';
      delete you[k];
    }
    update((pp) => delete pp.you, false);
    paint();
    input('name').focus();
  });
  paint();

  // Filter by level, and by what the learner said they have.
  const mineWrap = filter.querySelector<HTMLElement>('[data-mine-wrap]')!;
  const mine = filter.querySelector<HTMLInputElement>('[data-mine]')!;
  if (p.access) {
    mineWrap.hidden = false;
    mine.checked = true;
  }
  function applyFilter() {
    const level = (filter.querySelector<HTMLInputElement>('input[name="level"]:checked')?.value) ?? 'all';
    const matches = (entry: HTMLElement) =>
      (level === 'all' || entry.dataset.level === level) && (!mine.checked || has(p, entry.dataset.tier as Tier));
    let shown = 0;
    for (const c of cards) {
      const ok = matches(c);
      c.hidden = !ok;
      if (ok) shown++;
    }
    for (const group of labGroups) group.hidden = !matches(group);
    empty.hidden = shown > 0;
    count.textContent = `Showing ${shown} of ${cards.length} prompts.`;
  }
  filter.addEventListener('change', applyFilter);
  applyFilter();

  for (const card of cards) {
    const btn = card.querySelector<HTMLButtonElement>('[data-copy]')!;
    const code = card.querySelector<HTMLElement>('[data-prompt-code]')!;
    const status = card.querySelector<HTMLElement>('[data-copy-status]')!;
    btn.hidden = false;
    let timer = 0;
    btn.addEventListener('click', async () => {
      const ok = await copyText(code.textContent ?? '', code);
      btn.textContent = ok ? 'Copied' : 'Press Ctrl+C';
      btn.dataset.state = ok ? 'done' : 'fail';
      status.textContent = ok ? 'Copied with your details. Paste it into Copilot.' : 'Text selected. Press Ctrl and C to copy.';
      clearTimeout(timer);
      timer = window.setTimeout(() => {
        btn.textContent = 'Copy prompt';
        delete btn.dataset.state;
      }, 2200);
    });
  }
}
