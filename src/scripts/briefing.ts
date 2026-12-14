// Daily Briefing Builder page. Local only: answers live in this browser.
import { FIELDS, buildBriefing, secretFields } from '../lib/briefing.mjs';
import { load, update } from './progress';

const KEY = 'copilot-skills-labs:briefing:v1';
const KINDS = ['daily', 'weekly', 'meeting'] as const;
const PART = /^(About me|What|Which|Don't|Show me):\s?(.*)$/;
const CLS: Record<string, string> = { What: 'what', Which: 'which', "Don't": 'dont', 'Show me': 'show' };
const $ = <T extends HTMLElement = HTMLElement>(s: string) => document.querySelector<T>(s)!;

function readValues(): Record<string, string> {
  try {
    const data = JSON.parse(localStorage.getItem(KEY) ?? '{}');
    const out: Record<string, string> = {};
    for (const f of FIELDS) if (typeof data[f.id] === 'string') out[f.id] = data[f.id].slice(0, f.max);
    return out;
  } catch {
    return {};
  }
}

async function copyText(text: string, node: HTMLElement) {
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

function render(code: HTMLElement, text: string) {
  const lines = text.split('\n');
  code.replaceChildren(...lines.map((line, i) => {
    const span = document.createElement('span');
    const m = line.match(PART);
    if (m) {
      const b = document.createElement('b');
      b.className = `pr-k pr-k-${CLS[m[1]] ?? 'about'}`;
      b.textContent = `${m[1]}:`;
      span.append(b, ` ${m[2]}`);
    } else span.textContent = line;
    if (i < lines.length - 1) span.append('\n');
    return span;
  }));
}

export function startBriefing() {
  const app = $('[data-brief]');
  const form = $<HTMLFormElement>('[data-brief-form]');
  const status = $('[data-brief-status]');
  $('[data-brief-nojs]').hidden = true;
  app.hidden = false;

  const input = (id: string) => form.elements.namedItem(id) as HTMLInputElement | HTMLTextAreaElement;
  const values = readValues();
  for (const f of FIELDS) input(f.id).value = values[f.id] ?? '';

  let latest = buildBriefing(values);
  function paint() {
    const now: Record<string, string> = {};
    for (const f of FIELDS) now[f.id] = input(f.id).value;
    const bad = new Set(secretFields(now));
    for (const f of FIELDS) {
      const box = input(f.id);
      const hint = form.querySelector<HTMLElement>(`[data-hint="${f.id}"]`)!;
      box.setAttribute('aria-invalid', String(bad.has(f.id)));
      hint.dataset.bad = String(bad.has(f.id));
      hint.textContent = bad.has(f.id)
        ? 'This looks like a password or a hidden order. It is left out of the prompts.'
        : f.hint;
    }
    latest = buildBriefing(now);
    const own = FIELDS.length - latest.examples.length;
    $('[data-brief-whose]').textContent = own === 0
      ? 'These prompts use example answers. Fill in the boxes to make them yours.'
      : latest.examples.length === 0
        ? 'These prompts use only your answers.'
        : `These prompts use your answers. ${latest.examples.length} ${latest.examples.length === 1 ? 'box still shows an example' : 'boxes still show examples'}. Empty goal boxes are left out.`;
    for (const k of KINDS) {
      render($(`[data-brief-out="${k}"]`), latest[k]);
      $(`[data-sheet-out="${k}"]`).textContent = latest[k];
    }
    return now;
  }

  let saveTimer = 0;
  form.addEventListener('input', () => {
    const now = paint();
    clearTimeout(saveTimer);
    saveTimer = window.setTimeout(() => {
      try {
        const keep = Object.fromEntries(Object.entries(now).filter(([id, v]) => v.trim() && !secretFields({ [id]: v }).length));
        if (Object.keys(keep).length) localStorage.setItem(KEY, JSON.stringify(keep));
        else localStorage.removeItem(KEY);
      } catch { /* storage may be off; the page still works */ }
    }, 300);
  });
  form.addEventListener('submit', (e) => e.preventDefault());

  $('[data-brief-clear]').addEventListener('click', () => {
    clearTimeout(saveTimer);
    form.reset();
    for (const f of FIELDS) input(f.id).value = '';
    try { localStorage.removeItem(KEY); } catch { /* ignore */ }
    paint();
    input('role').focus();
    status.textContent = 'Cleared. The prompts use the examples again.';
  });

  $('[data-print]').addEventListener('click', () => {
    status.textContent = 'Opening print. Only the cheat sheet prints.';
    window.print();
  });

  for (const k of KINDS) {
    // Hand the prompt to the coach, for this tab only.
    $(`[data-brief-check="${k}"]`).addEventListener('click', () => {
      try { sessionStorage.setItem('copilot-skills-labs:coach:incoming', latest[k]); } catch { /* ignore */ }
    });
    const btn = $<HTMLButtonElement>(`[data-brief-copy="${k}"]`);
    const code = $(`[data-brief-out="${k}"]`);
    btn.hidden = false;
    let timer = 0;
    btn.addEventListener('click', async () => {
      const ok = await copyText(latest[k], code);
      if (ok && !load().briefingAt) update((p) => { p.briefingAt = new Date().toISOString(); });
      btn.textContent = ok ? 'Copied' : 'Press Ctrl and C';
      btn.dataset.state = ok ? 'done' : 'fail';
      status.textContent = ok ? 'Copied the instructions. Paste them into Copilot. Copilot writes the briefing. Then check it.' : 'Text selected. Press Ctrl and C to copy.';
      clearTimeout(timer);
      timer = window.setTimeout(() => { btn.textContent = 'Copy prompt'; delete btn.dataset.state; }, 2200);
    });
  }

  paint();
  app.dataset.ready = 'true';
}
