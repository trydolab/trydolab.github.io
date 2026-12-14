// Skill Starter. Builds a SKILL.md file and checks it with local rules. Nothing is sent anywhere.
// Every typed or loaded word is shown with textContent or a form value, never as markup.
import { buildSkill, parseSkill, lintSkill, applyFix, slugName, isName, STARTERS, FIXES, FIELD_IDS, LIMITS, DEFAULT_NEVER } from '../lib/skill-starter.mjs';
import { findSecrets, INVISIBLE } from '../lib/prompt-coach.mjs';
import { load, update } from './progress';

type Fields = Record<string, string>;
type Draft = { fields: Fields; score: number; at: string };
type Lint = ReturnType<typeof lintSkill>;

export const STARTER_KEY = 'copilot-skills-labs:skill-starter:v1';
const MAX_DRAFTS = 5;
const OWN_FIELDS = ['name', 'when', 'examples', 'purpose', 'notfor', 'steps', 'rules', 'output', 'sample', 'odd'];
const $ = <T extends HTMLElement = HTMLElement>(s: string, root: ParentNode = document) => root.querySelector<T>(s)!;
const el = (tag: string, cls?: string, text?: string) => {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text !== undefined) n.textContent = text;
  return n;
};
const isFields = (v: unknown): v is Fields =>
  !!v && typeof v === 'object' && !Array.isArray(v) && Object.values(v as object).every((x) => typeof x === 'string');

function readDrafts(): Draft[] {
  try {
    const data = JSON.parse(localStorage.getItem(STARTER_KEY) ?? '{}');
    return Array.isArray(data.drafts)
      ? data.drafts.filter((d: Draft) => d && isFields(d.fields) && typeof d.score === 'number' && typeof d.at === 'string').slice(0, MAX_DRAFTS)
      : [];
  } catch {
    return [];
  }
}
function writeDrafts(drafts: Draft[]) {
  try {
    localStorage.setItem(STARTER_KEY, JSON.stringify({ drafts: drafts.slice(0, MAX_DRAFTS) }));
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
    const range = document.createRange();
    range.selectNodeContents(node);
    const sel = getSelection();
    sel?.removeAllRanges();
    sel?.addRange(range);
    return document.execCommand('copy');
  }
}

function download(text: string) {
  const url = URL.createObjectURL(new Blob([text], { type: 'text/markdown;charset=utf-8' }));
  const a = el('a') as HTMLAnchorElement;
  a.href = url;
  a.download = 'SKILL.md';
  document.body.append(a);
  a.click();
  a.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function startStarter() {
  const app = $('[data-starter]');
  $('[data-starter-nojs]').hidden = true;
  app.hidden = false;
  const form = $<HTMLFormElement>('[data-form]');
  form.addEventListener('submit', (e) => e.preventDefault());
  const status = $('[data-status]');
  const live = $('[data-live]');
  const pick = $<HTMLSelectElement>('[data-starter-pick]');
  const badge = $('[data-badge]');
  const preview = $('[data-preview]');
  badge.hidden = !load().skillStarterAt;

  let statusTimer = 0;
  const say = (msg: string) => {
    status.textContent = msg;
    clearTimeout(statusTimer);
    statusTimer = window.setTimeout(() => (status.textContent = ''), 7000);
  };

  const input = (id: string) => form.elements.namedItem(id) as HTMLInputElement | HTMLTextAreaElement | RadioNodeList | null;
  function fields(): Fields {
    const f: Fields = {};
    for (const id of FIELD_IDS) {
      const n = input(id);
      if (n) f[id] = String((n as HTMLInputElement).value ?? '');
    }
    return f;
  }
  function fill(f: Fields) {
    for (const id of FIELD_IDS) {
      const n = input(id);
      if (!n) continue;
      if (n instanceof RadioNodeList) n.value = f.who === 'team' ? 'team' : 'me';
      else n.value = f[id] ?? '';
    }
  }

  const sayCheck = (status: string) => ({ ok: 'Done', warn: 'Add this', risk: 'Fix this', idle: 'Waiting' }[status] ?? '');
  function fixButton(id: string, about: string) {
    const fix = FIXES[id as keyof typeof FIXES];
    const b = el('button', 'bb-btn bb-btn-quiet ss-fix', fix.label) as HTMLButtonElement;
    b.type = 'button';
    b.dataset.fix = id;
    b.setAttribute('aria-label', `${fix.label}. ${about}`);
    return b;
  }

  let current: { text: string; lint: Lint } = { text: '', lint: lintSkill('') };
  let liveTimer = 0;
  function paint() {
    const f = fields();
    const text = buildSkill(f);
    // The safe Guardrails are filled in for you, so they alone do not count as a start.
    const blank = [...OWN_FIELDS, 'maintainer'].every((k) => !(f[k] ?? '').trim())
      && f.never === DEFAULT_NEVER.join('\n') && f.who === 'me';
    const lint = blank ? lintSkill('') : lintSkill(text);
    current = { text, lint };

    $('[data-maint]').hidden = f.who !== 'team';
    const name = slugName(f.name);
    const nameOut = $('[data-name-out]');
    nameOut.textContent = !f.name.trim() ? 'Give it a name.' : isName(f.name) ? 'Good name.' : name ? `It will be saved as: ${name}` : 'Use letters or numbers.';
    const descLength = f.when.replace(/\s+/g, ' ').trim().length;
    const count = $('[data-when-count]');
    count.textContent = `${descLength.toLocaleString('en')} of ${LIMITS.descMax.toLocaleString('en')} characters.${descLength > LIMITS.descMax ? ' Too long, so the end is cut off.' : ''}`;
    count.dataset.over = String(descLength > LIMITS.descMax);

    $('[data-score]').textContent = String(lint.score);
    const needsChecks = !lint.strong && lint.band.min === 85;
    $('[data-band]').textContent = lint.empty ? 'Empty so far' : lint.risky ? `${lint.band.name}, but not safe yet` : needsChecks ? 'High score, but not ready' : lint.band.name;
    $('[data-band-line]').textContent = lint.empty ? 'Fill in the boxes to start.' : lint.risky ? 'Fix the safety problems first.' : needsChecks ? 'Fix the checks below before you try it.' : lint.band.line;
    app.dataset.strong = String(lint.strong);
    for (const [id, p] of Object.entries(lint.parts) as [string, { score: number; max: number }][]) {
      const li = $(`[data-part="${id}"]`);
      $('[data-part-score]', li).textContent = `${p.score} of ${p.max}`;
      $<HTMLElement>('.ss-bar span', li).style.width = `${(p.score / p.max) * 100}%`;
    }

    $('[data-checks]').replaceChildren(...lint.checks.map((c: Lint['checks'][number]) => {
      const li = el('li', 'cc-check');
      li.dataset.check = c.pass ? 'ok' : lint.empty ? 'idle' : 'warn';
      li.dataset.checkId = c.id;
      const body = el('span');
      body.append(el('span', 'cc-check-word', `${sayCheck(li.dataset.check)}. `), el('span', '', c.text));
      if (c.fix && !lint.empty) body.append(fixButton(c.fix, c.text));
      li.append(el('span', 'cc-check-icon'), body);
      return li;
    }));
    $('[data-safety]').replaceChildren(...lint.safety.map((s: Lint['safety'][number]) => {
      const li = el('li', 'cc-check');
      li.dataset.check = lint.empty ? 'idle' : s.status;
      li.dataset.safetyId = s.id;
      const body = el('span');
      body.append(el('span', 'cc-check-word', `${s.status === 'ok' ? 'Safe' : sayCheck(s.status)}. `), el('span', '', s.text));
      if (s.fix && !lint.empty) body.append(fixButton(s.fix, s.text));
      li.append(el('span', 'cc-check-icon'), body);
      return li;
    }));

    preview.textContent = lint.empty ? '' : text;
    $('[data-size]').textContent = lint.empty
      ? 'Empty so far.'
      : `${lint.words.toLocaleString('en')} words. ${(lint.bytes / 1024).toFixed(1)} KB of the 1 MB limit.`;

    clearTimeout(liveTimer);
    liveTimer = window.setTimeout(() => {
      if (lint.empty) { live.textContent = ''; return; }
      live.textContent = `Score ${lint.score} of 100. ${$('[data-band]').textContent}. ${$('[data-band-line]').textContent}`;
    }, 900);
  }

  let raf = 0;
  form.addEventListener('input', () => {
    cancelAnimationFrame(raf);
    raf = requestAnimationFrame(paint);
  });
  form.addEventListener('change', paint);

  app.addEventListener('click', (e) => {
    const b = (e.target as HTMLElement).closest<HTMLButtonElement>('button[data-fix]');
    if (!b) return;
    const id = b.dataset.fix!;
    const list = b.closest('ul');
    fill(applyFix(id, fields()) as Fields);
    paint();
    say(`Fixed: ${FIXES[id as keyof typeof FIXES].label}. Read the new line and edit it to fit.`);
    (list?.querySelector<HTMLButtonElement>('button[data-fix]') ?? app.querySelector<HTMLButtonElement>('button[data-fix]') ?? $('#ss-checks-title')).focus();
  });

  pick.addEventListener('change', () => {
    const s = STARTERS.find((x) => x.id === pick.value);
    if (!s) return;
    fill(s.fields);
    paint();
    say(`Example loaded: ${s.title}. Now look at the checks.`);
  });
  // A lab can open one example straight away, like /skill-starter/?example=weekly-supplier-summary.
  const asked = new URLSearchParams(location.search).get('example');
  if (asked && STARTERS.some((x) => x.id === asked)) {
    pick.value = asked;
    pick.dispatchEvent(new Event('change'));
  }

  const secretFound = () => current.lint.safety.some((s: Lint['safety'][number]) => s.id === 'secret' && s.status === 'risk');
  function ready(what: string) {
    paint();
    if (current.lint.empty) { say(`Fill in the boxes first. Then you can ${what}.`); return false; }
    if (secretFound()) { say(`Not done. It looks like a password or key is in it. Take it out first.`); return false; }
    return true;
  }

  $<HTMLButtonElement>('[data-copy]').addEventListener('click', async (e) => {
    if (!ready('copy it')) return;
    if (!isName(current.lint.fields.name) || !current.lint.fields.when) { say('Add a skill name and description before you copy it.'); return; }
    const btn = e.currentTarget as HTMLButtonElement;
    const ok = await copyText(current.text, preview);
    const label = btn.textContent;
    btn.textContent = ok ? 'Copied' : 'Press Ctrl and C';
    btn.dataset.state = ok ? 'done' : 'fail';
    say(ok ? 'Copied. Save it as SKILL.md, in a folder with the skill name.' : 'Text selected. Press Ctrl and C to copy.');
    window.setTimeout(() => { btn.textContent = label; delete btn.dataset.state; }, 2200);
  });
  $('[data-download]').addEventListener('click', () => {
    if (!ready('download it')) return;
    if (!isName(current.lint.fields.name) || !current.lint.fields.when) { say('Add a skill name and description before you download it.'); return; }
    download(current.text);
    say('Downloaded SKILL.md. Put it in a folder with the skill name.');
  });

  const opener = $<HTMLInputElement>('[data-open]');
  opener.addEventListener('change', () => {
    const file = opener.files?.[0];
    opener.value = '';
    if (!file) return;
    if (file.size > LIMITS.fileBytes) { say('That file is over 1 MB. Cowork will not take it. Pick a smaller file.'); return; }
    const reader = new FileReader();
    reader.onload = () => {
      const text = typeof reader.result === 'string' ? reader.result : '';
      const f = parseSkill(text) as Fields;
      if (FIELD_IDS.every((k: string) => !(f[k] ?? '').trim())) { say('That file looks empty. Nothing was changed.'); return; }
      fill(f);
      pick.value = '';
      paint();
      say('File opened. It is only read here, never sent. Look at the checks.');
    };
    reader.onerror = () => say('That file could not be read.');
    reader.readAsText(file);
  });

  /* ---------- saved skills ---------- */
  let drafts = readDrafts();
  const list = $('[data-drafts]');
  function paintDrafts() {
    $('[data-drafts-empty]').hidden = drafts.length > 0;
    list.replaceChildren(...drafts.map((d, i) => {
      const li = el('li');
      const name = slugName(d.fields.name) || 'no name yet';
      const strong = lintSkill(buildSkill(d.fields)).strong;
      const head = el('p');
      head.append(el('b', '', name), document.createTextNode(' '),
        el('span', `ss-pill ss-pill-${strong ? 'strong' : d.score >= 70 ? 'good' : 'weak'}`, `${d.score} of 100`), document.createTextNode(' '),
        el('span', 'ss-count', `Saved ${new Date(d.at).toLocaleDateString('en', { day: 'numeric', month: 'short' })}`));
      const actions = el('div', 'cc-actions');
      const buttons = (['Use', 'Download', 'Delete'] as const).map((what) => {
        const b = el('button', 'bb-btn bb-btn-quiet', what) as HTMLButtonElement;
        b.type = 'button';
        b.setAttribute('aria-label', `${what} saved skill ${i + 1}, ${name}`);
        return b;
      });
      buttons[0].addEventListener('click', () => { fill(d.fields); paint(); $<HTMLInputElement>('#ss-name').focus(); say('Saved skill loaded.'); });
      buttons[1].addEventListener('click', () => {
        const text = buildSkill(d.fields);
        const lint = lintSkill(text);
        if (!isName(lint.fields.name) || !lint.fields.when) { say('Add a skill name and description before you download it.'); return; }
        if (lint.safety.some((s: Lint['safety'][number]) => s.id === 'secret' && s.status === 'risk')) { say('Take out the password or key before you download it.'); return; }
        download(text);
        say('Downloaded SKILL.md.');
      });
      buttons[2].addEventListener('click', () => {
        drafts.splice(i, 1);
        writeDrafts(drafts);
        paintDrafts();
        say('Deleted.');
        (list.querySelector('button') ?? $<HTMLInputElement>('#ss-name')).focus();
      });
      actions.append(...buttons);
      li.append(head, actions);
      return li;
    }));
  }

  $('[data-save]').addEventListener('click', async () => {
    if (!ready('save it')) return;
    const f = fields();
    if (Object.values(f).some((value) => findSecrets(value.replace(INVISIBLE, '')).length > 0)) {
      say('Not saved. It looks like a password or key is in it. Take it out first.');
      return;
    }
    const { lint } = current;
    drafts = [{ fields: f, score: lint.score, at: new Date().toISOString() }, ...drafts.filter((d) => slugName(d.fields.name) !== slugName(f.name) || !f.name.trim())].slice(0, MAX_DRAFTS);
    const ok = writeDrafts(drafts);
    paintDrafts();
    if (!ok) { say('This browser would not save it. Download the file instead.'); return; }
    if (lint.strong && !load().skillStarterAt) {
      update((p) => { p.skillStarterAt = new Date().toISOString(); });
      badge.hidden = false;
      badge.dataset.fresh = 'true';
      say('Saved. You won the Skill writer badge.');
      const base = import.meta.env.BASE_URL.replace(/\/$/, '');
      const { celebrate } = await import('./celebrate');
      celebrate({ title: 'Skill writer: a strong, safe skill file', level: 100, host: 'Max', trophyHref: `${base}/trophies/` });
    } else {
      say(lint.strong ? 'Saved to my skills.' : lint.risky ? 'Saved. Fix the safety problems to win the badge.' : 'Saved. Make it strong to win the badge.');
    }
  });

  $('[data-clear]').addEventListener('click', () => {
    fill({ never: DEFAULT_NEVER.join('\n'), who: 'me' });
    pick.value = '';
    paint();
    $<HTMLInputElement>('#ss-name').focus();
    say('Cleared. The safe Guardrails are back.');
  });

  paintDrafts();
  paint();
  app.dataset.ready = 'true';
}
