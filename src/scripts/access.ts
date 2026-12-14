// Folds away paths the learner cannot do yet. Nothing is removed: "Show it anyway" opens it again.
import { load, update, type Progress, type Tier } from './progress';
import { TIER_INFO, verdictFor } from '../data/access';

export const has = (p: Progress, t: Tier) => !p.access || t === 'chat' || p.access.includes(t);

/** True when the learner said they have Copilot Chat and nothing else. */
export const chatOnly = (p: Progress) => !!p.access && p.access.every((t) => t === 'chat');

/** Say "Chat only", or go back to "not said yet". Every switch and quick button on the page repaints. */
export function setChatOnly(on: boolean) {
  update((p) => {
    if (on) p.access = ['chat'];
    else delete p.access;
  }, false);
  applyAccess();
  document.dispatchEvent(new CustomEvent('bb-access'));
}

/** The small "I have Chat only" button on lab pages. */
export function startChatOnly(box: HTMLElement) {
  const btn = box.querySelector<HTMLButtonElement>('[data-chat-only]')!;
  const status = box.querySelector<HTMLElement>('[data-chat-only-status]')!;
  const paint = () => {
    const p = load();
    const on = chatOnly(p);
    btn.setAttribute('aria-pressed', String(on));
    const folded = document.querySelectorAll('[data-reach="folded"]').length;
    status.textContent = on
      ? `Saved. Paths that need more fold away.${folded ? ` ${folded} ${folded === 1 ? 'is' : 'are'} folded here.` : ''} Press again to show every path.`
      : '';
  };
  btn.addEventListener('click', () => setChatOnly(!chatOnly(load())));
  document.addEventListener('bb-access', paint);
  box.hidden = false;
  paint();
}

const shown = new Set<HTMLElement>();
const notes = new WeakMap<HTMLElement, HTMLElement>();

export function applyAccess() {
  const p = load();
  let folded = 0;
  for (const el of document.querySelectorAll<HTMLElement>('[data-needs]')) {
    const t = el.dataset.needs as Tier;
    let note = notes.get(el);
    if (has(p, t)) {
      note?.remove();
      notes.delete(el);
      el.removeAttribute('data-reach');
      continue;
    }
    if (!note) {
      note = document.createElement('p');
      note.className = 'bb-reach';
      const text = document.createElement('span');
      text.textContent = `This needs ${TIER_INFO[t].name}. You said you do not have it yet.`;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'bb-reach-btn';
      btn.addEventListener('click', () => {
        if (shown.has(el)) shown.delete(el);
        else shown.add(el);
        applyAccess();
      });
      note.append(text, ' ', btn);
      const anchor = el.querySelector(':scope h2, :scope h3, :scope > .bb-lane-tag');
      if (anchor) anchor.after(note);
      else el.prepend(note);
      notes.set(el, note);
    }
    const open = shown.has(el);
    if (!open) folded++;
    el.dataset.reach = open ? 'shown' : 'folded';
    const btn = note.querySelector('button')!;
    btn.textContent = open ? 'Fold it away' : 'Show it anyway';
    btn.setAttribute('aria-expanded', String(open));
  }
  // If every path in a lab is folded, say what the learner can do instead.
  for (const empty of document.querySelectorAll<HTMLElement>('[data-lanes-empty]')) {
    const lanes = [...(empty.parentElement?.querySelectorAll<HTMLElement>('.bb-lanes > [data-needs]') ?? [])];
    empty.hidden = !lanes.length || lanes.some((l) => l.dataset.reach !== 'folded');
  }
  return folded;
}

export function startAccessSwitch(form: HTMLFormElement) {
  const fieldset = form.querySelector('fieldset')!;
  const clear = form.querySelector<HTMLButtonElement>('[data-access-clear]')!;
  const quick = form.querySelector<HTMLButtonElement>('[data-access-chat]')!;
  const none = form.querySelector<HTMLButtonElement>('[data-access-none]')!;
  const boxes = [...form.querySelectorAll<HTMLInputElement>('input[name="tier"]')];
  const status = form.querySelector<HTMLElement>('[data-access-status]')!;
  const verdicts = [...form.querySelectorAll<HTMLElement>('[data-verdict]')];
  // "I do not know" lives only on this page. It is never saved.
  let unsure = false;
  const paint = (said: boolean) => {
    const p = load();
    if (p.access) unsure = false;
    for (const b of boxes) b.checked = !!p.access?.includes(b.value as Tier);
    quick.setAttribute('aria-pressed', String(chatOnly(p)));
    none.setAttribute('aria-pressed', String(unsure));
    const pick = verdictFor(p.access, unsure);
    for (const v of verdicts) v.hidden = v.dataset.verdict !== pick;
    form.dataset.verdict = pick;
    const folded = applyAccess();
    const what = p.access ? p.access.filter((a) => a !== 'chat').map((a) => TIER_INFO[a].name) : [];
    status.textContent = unsure
      ? 'Fine. Start with the practice above. Nothing was saved.'
      : !p.access
        ? 'Not sure yet? You can practise now with no account.'
        : `Saved in this browser. You have ${['Copilot Chat', ...what].join(', ')}.` +
          (folded ? ` ${folded} ${folded === 1 ? 'path is' : 'paths are'} folded away on this page.` : '');
    if (said) document.dispatchEvent(new CustomEvent('bb-access'));
  };
  form.addEventListener('change', () => {
    update((p) => {
      p.access = ['chat', ...boxes.filter((b) => b.checked).map((b) => b.value as Tier)];
    }, false);
    paint(true);
  });
  clear.addEventListener('click', () => {
    unsure = false;
    update((p) => delete p.access, false);
    paint(true);
  });
  none.addEventListener('click', () => {
    unsure = !unsure;
    if (unsure && load().access) update((p) => delete p.access, false);
    paint(true);
  });
  quick.addEventListener('click', () => setChatOnly(!chatOnly(load())));
  document.addEventListener('bb-access', () => paint(false));
  paint(false);
  fieldset.disabled = false;
  clear.disabled = false;
  quick.disabled = false;
  none.disabled = false;
}
