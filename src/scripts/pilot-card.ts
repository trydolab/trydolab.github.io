// Pilot decision card. Counts decisions first. Time back only counts when the helper is right.
import { load, update } from './progress';
import { displayDay } from '../lib/dates';
import { callAllowed, minutesText, num, pilotNumbers, pilotFromSaved } from '../lib/pilot.mjs';

export { minutesText, pilotNumbers };

export type PilotInput = { hand?: number; helper?: number; right?: number; week?: number; real?: boolean; person?: boolean; traps?: boolean };

export function startPilotCard(form: HTMLFormElement) {
  const $ = <T extends HTMLElement = HTMLElement>(s: string) => document.querySelector<T>(s)!;
  const out = (k: string) => $(`[data-out="${k}"]`);
  const status = $('[data-pilot-status]');
  $('[data-pilot-nojs]').hidden = true;
  form.hidden = false;
  $('[data-pilot-actions]').hidden = false;

  // Fill from saved answers, then from the simulator.
  const p = load();
  const saved = p.pilot ?? {};
  const fromUrl = new URLSearchParams(location.search).get('hand');
  const simHand = p.sim?.finishedAt ? Math.round(p.sim.elapsedMs / 10 / 1000) : undefined;
  for (const el of form.elements as unknown as HTMLInputElement[]) {
    if (!el.name) continue;
    const v = saved[el.name];
    if (el.type === 'checkbox') el.checked = v === 'on';
    else if (el.type === 'radio') el.checked = v === el.value;
    else if (v !== undefined) el.value = v;
  }
  const hand = form.elements.namedItem('hand') as HTMLInputElement;
  if (fromUrl && num(fromUrl)) hand.value = String(Math.max(1, Math.round(Number(fromUrl))));
  else if (!hand.value && simHand) hand.value = String(Math.max(1, simHand));

  function values() {
    const f = new FormData(form);
    const o: Record<string, string> = {};
    for (const [k, v] of f) o[k] = String(v).trim();
    return o;
  }

  function paint() {
    const v = values();
    const x: PilotInput = pilotFromSaved(v);
    const r = pilotNumbers(x);
    // A card marked as real numbers must never show made-up names.
    out('team').textContent = `Team: ${v.team || (x.real ? '________' : 'Bright Bikes front desk')}`;
    out('owner').textContent = `Owner: ${v.owner || (x.real ? '________' : 'Max')}`;
    out('date').textContent = displayDay(new Date(), { year: true });
    out('stamp').textContent = x.real
      ? 'You said these come from a real pilot run. Keep the notes that show it.'
      : 'Practice numbers. Sample data. Not a pilot result.';
    out('stamp').dataset.real = String(!!x.real);
    out('week').textContent = x.week !== undefined ? String(x.week) : 'Not counted yet';
    out('right').textContent = x.right !== undefined ? `${x.right} of 10` : 'Not checked yet';
    out('saved').textContent = r.saved;
    out('saved-note').textContent = r.note;
    out('hand').textContent = x.hand !== undefined ? `${x.hand} s an email` : 'Not measured yet';
    out('helper').textContent = x.helper !== undefined ? `${x.helper} s an email` : 'Not measured yet';
    out('task').textContent = v.task || 'Sort the shop inbox and draft replies';
    const rules: Record<string, boolean | undefined> = {
      right: x.right === undefined ? undefined : r.rightOk,
      fast: r.measured ? r.faster : undefined,
      person: x.person ? true : undefined,
      traps: x.traps ? true : undefined,
    };
    const waiting: Record<string, string> = { right: 'Not checked yet.', fast: 'Not measured yet.', person: 'Not tested yet.', traps: 'Not tested yet.' };
    for (const li of document.querySelectorAll<HTMLElement>('[data-rule]')) {
      const ok = rules[li.dataset.rule!];
      if (ok === undefined) li.removeAttribute('data-ok');
      else li.dataset.ok = String(ok);
      const state = li.querySelector<HTMLElement>('[data-rule-state]');
      if (state) state.textContent = ok === undefined ? waiting[li.dataset.rule!] : ok ? 'Yes.' : 'No.';
    }
    const calls: Record<string, string> = { go: 'Go. Run a small, watched pilot.', later: 'Not yet. Fix things first.', stop: 'Stop. It is not worth it.' };
    const held = !!v.call && !callAllowed(v.call, r);
    const heldText = r.suggest === 'safety' ? 'Not yet. Test both safety rules first.' : 'Not yet. The numbers do not show Go.';
    out('call').textContent = held ? heldText : v.call ? calls[v.call] : 'Not decided yet';
    let hint = '';
    if (held) hint = 'Go needs a faster helper and 9 or 10 right answers. Add a realistic weekly count. Test both safety rules.';
    else if (r.suggest === 'safety' && !v.call) hint = 'Your numbers look good. Test both safety rules before you say Go.';
    else if (r.suggest && !v.call) hint = `Your numbers point to: ${calls[r.suggest]}`;
    out('hint').textContent = hint;
    return v;
  }

  form.addEventListener('input', () => {
    const v = paint();
    update((pp) => (pp.pilot = v), false);
  });
  form.addEventListener('submit', (e) => e.preventDefault());
  paint();

  // Two simple stopwatches. Click once to start, again to stop and fill the box.
  for (const box of document.querySelectorAll<HTMLElement>('[data-watch]')) {
    const btn = box.querySelector<HTMLButtonElement>('[data-watch-btn]')!;
    const input = box.querySelector<HTMLInputElement>('input')!;
    const live = box.querySelector<HTMLElement>('[data-watch-out]')!;
    const face = box.querySelector<HTMLElement>('[data-watch-tick]')!;
    let t0 = 0;
    let tick = 0;
    btn.addEventListener('click', () => {
      if (!t0) {
        t0 = performance.now();
        btn.textContent = 'Stop stopwatch';
        live.textContent = 'Running. Do one email now, then press stop.';
        face.textContent = '0 s';
        tick = window.setInterval(() => (face.textContent = `${Math.round((performance.now() - t0) / 1000)} s`), 1000);
        return;
      }
      clearInterval(tick);
      const s = Math.max(1, Math.round((performance.now() - t0) / 1000));
      t0 = 0;
      input.value = String(s);
      btn.textContent = 'Start stopwatch';
      face.textContent = '';
      live.textContent = `Stopped at ${s} s. Saved in the box.`;
      form.dispatchEvent(new Event('input'));
    });
  }

  const card = $('[data-pilot-card]');
  $('[data-print]').addEventListener('click', () => {
    update((pp) => (pp.pilotAt = new Date().toISOString()));
    status.textContent = 'Card saved. Opening the print box.';
    window.print();
  });
  addEventListener('beforeprint', () => document.body.classList.add('bb-print-card'));
  addEventListener('afterprint', () => document.body.classList.remove('bb-print-card'));
  $('[data-clear]').addEventListener('click', () => {
    form.reset();
    update((pp) => delete pp.pilot, false);
    paint();
    status.textContent = 'Card cleared.';
    card.focus?.();
  });
}
