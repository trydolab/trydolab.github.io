// Solution Explorer: runs the pretend import and re-runs the gate after the learner's fixes.
// Progressive: the page reads in full without this script. Nothing is stored and nothing is sent.
import { applyFixes, runGate, simulateImport } from '../lib/solution-explorer.mjs';
import { GATE_FIXES, SAMPLE_EXPORT, sampleById } from '../data/solution-explorer.mjs';

const el = <T extends Element = HTMLElement>(root: ParentNode, sel: string) => root.querySelector<T>(sel);
const all = <T extends Element = HTMLElement>(root: ParentNode, sel: string) => [...root.querySelectorAll<T>(sel)];

function text(tag: string, content: string, cls?: string) {
  const n = document.createElement(tag);
  n.textContent = content;
  if (cls) n.className = cls;
  return n;
}

function initImport(page: HTMLElement, sample: any) {
  const form = el<HTMLFormElement>(page, '[data-import-form]');
  const result = el(page, '[data-import-result]');
  const status = el(page, '[data-import-status]');
  if (!form || !result || !status) return;
  form.hidden = false;
  // The trap fills each note with dev's value, as the import showed it in the live run. The learner
  // sees what rides along, instead of a typed value quietly losing at run time.
  const carry = el<HTMLInputElement>(form, '[data-carry]');
  const dev = sample.environments.find((e: any) => e.id === 'dev');
  carry?.addEventListener('change', () => {
    for (const input of all<HTMLInputElement>(form, '[data-value]')) {
      const hint = document.getElementById(`${input.id}-hint`);
      if (carry.checked) {
        input.dataset.own = input.value;
        if (hint) input.dataset.hint = hint.textContent ?? '';
        input.value = dev?.values?.[input.dataset.value!] ?? input.value;
        input.readOnly = true;
        if (hint) hint.textContent = "Filled in from the zip: dev's value. Easy to click past. Untick the trap to set your own.";
      } else {
        input.value = input.dataset.own ?? input.value;
        input.readOnly = false;
        if (hint && input.dataset.hint !== undefined) hint.textContent = input.dataset.hint;
      }
    }
  });
  form.addEventListener('submit', (ev) => {
    ev.preventDefault();
    const bindings = Object.fromEntries(all<HTMLSelectElement>(form, '[data-bind]').map((s) => [s.dataset.bind!, s.value]));
    const values = Object.fromEntries(all<HTMLInputElement>(form, '[data-value]').map((i) => [i.dataset.value!, i.value]));
    const carryDevValues = !!el<HTMLInputElement>(form, '[data-carry]')?.checked;
    const r = simulateImport(sample, { bindings, values, carryDevValues });
    const head = el(result, '[data-import-outcome]')!;
    head.textContent = r.ok ? 'Practice result: passed. Test has its own keys and values.' : 'Practice result: failed. Read the lines below.';
    result.dataset.outcome = r.outcome;
    const list = el(result, '[data-import-lines]')!;
    list.replaceChildren(...r.lines.map((l: string) => text('li', l)));
    const body = el(result, '[data-import-effective] tbody')!;
    body.replaceChildren(...r.effective.map((e: any) => {
      const tr = document.createElement('tr');
      tr.append(text('th', e.display), text('td', e.default ?? 'none'), text('td', e.current ?? 'none'), text('td', `${e.value ?? 'none'} (${e.from === 'dev' ? 'from dev' : e.from === 'current' ? 'set in test' : e.from === 'default' ? 'the default' : 'no value'})`));
      tr.firstElementChild!.setAttribute('scope', 'row');
      return tr;
    }));
    result.hidden = false;
    status.textContent = head.textContent;
    result.focus();
  });
}

function initGate(page: HTMLElement) {
  const rerun = el(page, '[data-gate-rerun]');
  const button = el<HTMLButtonElement>(page, '[data-gate-run]');
  const status = el(page, '[data-gate-status]');
  const verdict = el(page, '[data-gate-verdict]');
  if (!rerun || !button || !status || !verdict) return;
  rerun.hidden = false;
  // The last fix a learner opened is their pick, even after they close its fold to read on.
  const picked: Record<string, number> = {};
  for (const set of all(page, '[data-fix-for]')) {
    for (const d of all<HTMLDetailsElement>(set, 'details[data-fix-option]')) {
      if (d.open) picked[set.dataset.fixFor!] = Number(d.dataset.fixOption);
      d.addEventListener('toggle', () => {
        if (d.open) picked[set.dataset.fixFor!] = Number(d.dataset.fixOption);
      });
    }
  }
  button.addEventListener('click', () => {
    const g = runGate(applyFixes(SAMPLE_EXPORT, GATE_FIXES, picked));
    for (const r of g.results) {
      const row = el(page, `[data-gate-results] tr[data-check="${r.id}"]`);
      if (!row) continue;
      row.dataset.status = r.status;
      const word = el(row, '[data-status-word]')!;
      word.textContent = r.status === 'passed' ? 'Passed' : 'Failed';
      word.className = `sx-status sx-${r.status}`;
      const found = el(row, '[data-found]')!;
      found.textContent = r.status === 'failed' ? `${r.found} Must be fixed: ${r.fix}` : r.found;
    }
    verdict.dataset.ready = g.ready ? 'yes' : 'no';
    verdict.replaceChildren(text('strong', 'Gate result:'), document.createTextNode(` ${g.verdict}`));
    const failedBody = el(page, '[data-gate-failed-rows]');
    if (failedBody) {
      const failed = g.results.filter((r: any) => r.status === 'failed');
      const rows = failed.map((r: any) => {
        const tr = document.createElement('tr');
        tr.dataset.failedCheck = String(r.id);
        const th = text('th', `${r.id}. ${r.title}`);
        th.setAttribute('scope', 'row');
        const td = document.createElement('td');
        td.append(document.createTextNode(`${r.found} `), text('strong', 'Must be fixed:'), document.createTextNode(` ${r.fix}`));
        tr.append(th, td);
        return tr;
      });
      if (!rows.length) {
        const tr = document.createElement('tr');
        const td = text('td', 'No failed checks. A person can now approve.');
        td.colSpan = 2;
        tr.append(td);
        rows.push(tr);
      }
      failedBody.replaceChildren(...rows);
    }
    status.textContent = g.verdict;
  });
}

export function initExplorer() {
  const page = document.querySelector<HTMLElement>('[data-explorer]');
  if (!page) return;
  const sample = sampleById(page.dataset.sample);
  if (sample) initImport(page, sample);
  initGate(page);
}
