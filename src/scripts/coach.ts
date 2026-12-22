// Prompt Coach page. Local rules only: nothing is sent anywhere.
import { analysePrompt, improvePrompt, segments, SAMPLES, PART_INFO, PART_KEYS, CHECK_INFO, safetySummary } from '../lib/prompt-coach.mjs';
import { displayDay } from '../lib/dates';
import { load, update } from './progress';

type Analysis = ReturnType<typeof analysePrompt>;
type Saved = { text: string; score: number; at: string };

const KEY = 'copilot-skills-labs:coach:v1';
const MAX_SAVED = 10;
const $ = <T extends HTMLElement = HTMLElement>(s: string, root: ParentNode = document) => root.querySelector<T>(s)!;

function readSaved(): Saved[] {
  try {
    const data = JSON.parse(localStorage.getItem(KEY) ?? '{}');
    return Array.isArray(data.saved)
      ? data.saved.filter((s: Saved) => s && typeof s.text === 'string' && typeof s.score === 'number' && typeof s.at === 'string').slice(0, MAX_SAVED)
      : [];
  } catch {
    return [];
  }
}

function writeSaved(saved: Saved[]) {
  try {
    localStorage.setItem(KEY, JSON.stringify({ saved: saved.slice(0, MAX_SAVED) }));
    return true;
  } catch {
    return false;
  }
}

async function copyText(text: string, node: HTMLElement) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    if (node instanceof HTMLTextAreaElement) node.select();
    else {
      const range = document.createRange();
      range.selectNodeContents(node);
      const sel = getSelection();
      sel?.removeAllRanges();
      sel?.addRange(range);
    }
    return document.execCommand('copy');
  }
}

const el = (tag: string, cls?: string, text?: string) => {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text !== undefined) n.textContent = text;
  return n;
};

const isTyping = (t: EventTarget | null) =>
  t instanceof HTMLElement && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName));

export function startCoach() {
  const app = $('[data-coach]');
  $('[data-coach-nojs]').hidden = true;
  app.hidden = false;

  const text = $<HTMLTextAreaElement>('[data-text]');
  const sample = $<HTMLSelectElement>('[data-sample]');
  const status = $('[data-status]');
  const live = $('[data-live]');
  const better = $('[data-better]');
  const betterText = $<HTMLTextAreaElement>('[data-better-text]');
  const help = $<HTMLDialogElement>('[data-help]');
  const shortcutsBox = $<HTMLInputElement>('[data-shortcuts]');
  const badge = $('[data-badge]');

  let shortcuts = load().settings?.shortcuts ?? true;
  shortcutsBox.checked = shortcuts;
  $('[data-keys-hint]').hidden = !shortcuts;
  shortcutsBox.addEventListener('change', () => {
    shortcuts = shortcutsBox.checked;
    $('[data-keys-hint]').hidden = !shortcuts;
    update((p) => { p.settings = { ...p.settings, shortcuts }; }, false);
  });
  badge.hidden = !load().coachAt;

  let statusTimer = 0;
  const say = (msg: string) => {
    status.textContent = msg;
    clearTimeout(statusTimer);
    statusTimer = window.setTimeout(() => (status.textContent = ''), 6000);
  };

  /* ---------- paint the results ---------- */
  function paint(a: Analysis, value: string) {
    $('[data-score]').textContent = String(a.score);
    $('[data-level]').textContent = a.level.name;
    $('[data-level-line]').textContent = a.level.line;
    app.dataset.points = String(a.score);
    for (const k of PART_KEYS) {
      const found = a.parts[k].found;
      $(`[data-dot="${k}"]`).dataset.on = String(found);
      const li = $(`[data-part="${k}"]`);
      li.dataset.found = String(found);
      $('[data-part-state]', li).textContent = found ? 'found.' : 'missing.';
      $('[data-part-text]', li).textContent = found ? PART_INFO[k].found : PART_INFO[k].missing;
    }

    const checks = $('[data-checks]');
    checks.replaceChildren(...(a.empty ? Object.entries(CHECK_INFO).map(([id, c]) => ({ id, title: c.title, status: 'idle', message: 'Write a prompt to check this.' })) : a.checks).map((c) => {
      const li = el('li', 'cc-check');
      li.dataset.check = c.status;
      li.append(el('span', 'cc-check-icon'));
      const word = { ok: 'Safe', warn: 'Add this', risk: 'Fix this', idle: 'Waiting' }[c.status as string] ?? '';
      const body = el('span');
      body.append(el('b', '', `${c.title}: `), el('span', 'cc-check-word', `${word}. `), el('span', '', c.message));
      li.append(body);
      return li;
    }));
    $('[data-tips]').replaceChildren(...a.tips.map((t) => el('li', '', t)));

    const box = $('[data-highlight]');
    if (a.empty) box.replaceChildren(el('p', 'cc-hl-empty', 'Nothing yet.'));
    else {
      const pre = el('p', 'cc-hl-text');
      for (const s of segments(value, a)) {
        if (!s.part) pre.append(document.createTextNode(s.text));
        else {
          const mark = el('mark', `cc-hl-part cc-hl-${s.part}`);
          mark.append(el('span', 'cc-tag', PART_INFO[s.part as keyof typeof PART_INFO].label), document.createTextNode(s.text));
          pre.append(mark);
        }
      }
      box.replaceChildren(pre);
    }
  }

  let liveTimer = 0;
  function announce(a: Analysis) {
    clearTimeout(liveTimer);
    liveTimer = window.setTimeout(() => {
      if (a.empty) { live.textContent = ''; return; }
      const missing = PART_KEYS.filter((k) => !a.parts[k].found).map((k) => PART_INFO[k].label);
      const risks = a.checks.filter((c) => c.status === 'risk').length;
      live.textContent = `Score ${a.score} of 4. ${missing.length ? `Missing: ${missing.join(', ')}.` : 'All parts found.'} ${risks ? `${risks} safety ${risks === 1 ? 'problem' : 'problems'}.` : ''}`.trim();
    }, 800);
  }

  let current = analysePrompt('');
  let raf = 0;
  function check(quietly = false) {
    cancelAnimationFrame(raf);
    raf = requestAnimationFrame(() => {
      current = analysePrompt(text.value);
      paint(current, text.value);
      if (!quietly) announce(current);
    });
  }
  text.addEventListener('input', () => check());

  /* ---------- samples ---------- */
  sample.addEventListener('change', () => {
    const s = SAMPLES.find((x) => x.id === sample.value);
    if (!s) return;
    text.value = s.text;
    better.hidden = true;
    check();
    say(`Sample loaded: ${s.title}. Now press Make it better, or edit it yourself.`);
  });

  /* ---------- better version ---------- */
  const scoreLine = (a: Analysis) =>
    a.empty ? '' : `${a.score} of 4 parts. ${safetySummary(a)}`;
  function showBetter() {
    const before = text.value;
    if (!before.trim()) {
      say('Write or pick a prompt first. Then the coach can make it better.');
      text.focus();
      return;
    }
    const after = improvePrompt(before);
    $('[data-before]').textContent = before;
    $('[data-before-score]').textContent = `Before: ${scoreLine(analysePrompt(before))}`;
    betterText.value = after;
    paintAfter();
    better.hidden = false;
    betterText.style.height = 'auto';
    betterText.style.height = `${Math.min(betterText.scrollHeight + 4, 640)}px`;
    $('#cc-better-title').focus();
    say('A better version is ready below. You can edit it.');
  }
  function paintAfter() {
    $('[data-after-score]').textContent = `After: ${scoreLine(analysePrompt(betterText.value))}`;
  }
  betterText.addEventListener('input', paintAfter);
  $('[data-improve]').addEventListener('click', showBetter);
  $('[data-use-better]').addEventListener('click', () => {
    text.value = betterText.value;
    check();
    text.focus();
    say('The better version is now in your prompt box.');
  });

  /* ---------- copy ---------- */
  async function copyFrom(node: HTMLTextAreaElement, btn: HTMLButtonElement) {
    if (!node.value.trim()) { say('There is nothing to copy yet.'); return; }
    const ok = await copyText(node.value, node);
    const label = btn.textContent;
    btn.textContent = ok ? 'Copied' : 'Press Ctrl and C';
    btn.dataset.state = ok ? 'done' : 'fail';
    say(ok ? 'Copied. Paste it into Copilot, then check the answer yourself.' : 'Text selected. Press Ctrl and C to copy.');
    window.setTimeout(() => { btn.textContent = label; delete btn.dataset.state; }, 2200);
  }
  $<HTMLButtonElement>('[data-copy-mine]').addEventListener('click', (e) => copyFrom(text, e.currentTarget as HTMLButtonElement));
  $<HTMLButtonElement>('[data-copy-better]').addEventListener('click', (e) => copyFrom(betterText, e.currentTarget as HTMLButtonElement));

  /* ---------- saved prompts ---------- */
  let saved = readSaved();
  const list = $('[data-saved-list]');
  function paintSaved() {
    $('[data-saved-empty]').hidden = saved.length > 0;
    list.replaceChildren(...saved.map((s, i) => {
      const li = el('li', 'cc-saved-item');
      const head = el('p', 'cc-saved-head');
      const strong = analysePrompt(s.text).strong;
      head.append(el('span', `cc-pill cc-pill-${strong ? 'strong' : s.score >= 2 ? 'okay' : 'weak'}`, `${s.score} of 4`),
        el('span', 'cc-mini', `Saved ${displayDay(new Date(s.at))}`));
      const pre = el('pre', 'cc-before', s.text);
      pre.tabIndex = 0;
      pre.setAttribute('role', 'region');
      pre.setAttribute('aria-label', `Saved prompt ${i + 1}`);
      const actions = el('div', 'cc-actions');
      const use = el('button', 'bb-btn bb-btn-quiet', 'Use') as HTMLButtonElement;
      const copy = el('button', 'bb-btn bb-btn-quiet', 'Copy') as HTMLButtonElement;
      const del = el('button', 'bb-btn bb-btn-quiet', 'Delete') as HTMLButtonElement;
      for (const [b, what] of [[use, 'Use'], [copy, 'Copy'], [del, 'Delete']] as const) {
        b.type = 'button';
        b.setAttribute('aria-label', `${what} saved prompt ${i + 1}`);
      }
      use.addEventListener('click', () => { text.value = s.text; check(); text.focus(); say('Saved prompt loaded.'); });
      copy.addEventListener('click', async () => {
        const ok = await copyText(s.text, pre);
        say(ok ? 'Copied. Paste it into Copilot.' : 'Text selected. Press Ctrl and C to copy.');
      });
      del.addEventListener('click', () => {
        saved.splice(i, 1);
        writeSaved(saved);
        paintSaved();
        say('Deleted.');
        (list.querySelector('button') ?? text).focus();
      });
      actions.append(use, copy, del);
      li.append(head, pre, actions);
      return li;
    }));
  }
  function save(value: string) {
    const t = value.trim();
    if (!t) { say('Write a prompt first. Then you can save it.'); return; }
    const a = analysePrompt(t);
    if (a.checks.some((c) => c.id === 'secrets' && c.status === 'risk')) {
      say('Not saved. It looks like it has a secret in it. Take it out first.');
      return;
    }
    saved = [{ text: t, score: a.score, at: new Date().toISOString() }, ...saved.filter((s) => s.text !== t)].slice(0, MAX_SAVED);
    const ok = writeSaved(saved);
    paintSaved();
    if (!ok) { say('This browser would not save it. Copy it somewhere safe instead.'); return; }
    if (a.strong && !load().coachAt) {
      update((p) => { p.coachAt = new Date().toISOString(); });
      badge.hidden = false;
      badge.dataset.fresh = 'true';
      say('Saved. You won the Prompt writer badge.');
    } else {
      const todo = a.score < 4 ? 'add the missing parts' : a.checks.some((c) => c.status !== 'ok') ? 'fix each line under Make it safer' : 'add a little more detail';
      say(a.strong ? 'Saved to my prompts.' : `Saved. To win the badge, ${todo}.`);
    }
  }
  $('[data-save]').addEventListener('click', () => save(text.value));
  $('[data-save-better]').addEventListener('click', () => save(betterText.value));
  $('[data-clear]').addEventListener('click', () => {
    text.value = '';
    sample.value = '';
    better.hidden = true;
    check();
    text.focus();
    say('Cleared.');
  });
  paintSaved();

  /* ---------- keys ---------- */
  $('[data-help-open]').addEventListener('click', () => help.showModal());
  document.addEventListener('keydown', (e) => {
    if (!shortcuts || help.open) return;
    const mod = e.ctrlKey || e.metaKey;
    if (mod && e.key === 'Enter') { e.preventDefault(); showBetter(); return; }
    if (mod && !e.shiftKey && !e.altKey && e.key.toLowerCase() === 's') {
      e.preventDefault();
      save(document.activeElement === betterText ? betterText.value : text.value);
      return;
    }
    if (mod || e.altKey || isTyping(e.target)) return;
    if (e.key === '?') { e.preventDefault(); help.showModal(); }
    else if (e.key === 'w' || e.key === 'W') { e.preventDefault(); text.focus(); }
  });

  try {
    const incoming = sessionStorage.getItem('copilot-skills-labs:coach:incoming');
    if (incoming) {
      sessionStorage.removeItem('copilot-skills-labs:coach:incoming');
      text.value = incoming.slice(0, 6000);
      say('Your briefing prompt is loaded. See how it scores.');
    }
  } catch { /* storage may be off */ }
  check(true);
  app.dataset.ready = 'true';
}
