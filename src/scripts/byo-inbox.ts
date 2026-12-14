// Bring your own inbox. The learner's emails live only in sessionStorage for this tab.
// Nothing is sent anywhere. Every bit of user text is written with textContent, never as HTML.
import { findPrivate, redact, describe, coachTips } from '../lib/redact.mjs';
import { LOG_COLUMNS, toCsv } from '../lib/triage-log.mjs';

const KEY = 'copilot-skills-labs:byo:v1';
const MAX = 5;

type Item = { id: string; subject: string; body: string; role: string; category: string; urgency: string; reply: string; minutes: string };
type Reply = { id: string; label: string; status: string };

const read = (): Item[] => {
  try {
    const raw = JSON.parse(sessionStorage.getItem(KEY) ?? 'null');
    if (!raw || raw.v !== 1 || !Array.isArray(raw.items)) return [];
    return raw.items
      .filter((i: unknown) => i && typeof i === 'object')
      .slice(0, MAX)
      .map((i: Record<string, unknown>) => {
        const s = (k: string, max = 4000) => (typeof i[k] === 'string' ? (i[k] as string).slice(0, max) : '');
        return { id: s('id', 40), subject: s('subject', 150), body: s('body'), role: s('role', 20), category: s('category', 40), urgency: s('urgency', 20), reply: s('reply', 20), minutes: s('minutes', 4) };
      });
  } catch {
    return [];
  }
};

const write = (items: Item[]) => {
  try {
    if (items.length) sessionStorage.setItem(KEY, JSON.stringify({ v: 1, items }));
    else sessionStorage.removeItem(KEY);
  } catch {
    /* Storage can be off. The page still works until it closes. */
  }
};

const h = <K extends keyof HTMLElementTagNameMap>(tag: K, props: Partial<HTMLElementTagNameMap[K]> & Record<string, unknown> = {}, ...kids: (Node | string)[]) => {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) {
    if (k.startsWith('data-') || k.startsWith('aria-') || k === 'for') el.setAttribute(k, String(v));
    else (el as unknown as Record<string, unknown>)[k] = v;
  }
  el.append(...kids);
  return el;
};

export function startByo(root: HTMLElement) {
  const $ = <T extends Element>(s: string) => root.querySelector<T>(s)!;
  const replies: Reply[] = JSON.parse(root.dataset.replies ?? '[]');
  const categories: string[] = JSON.parse(root.dataset.categories ?? '[]');
  const urgencies: string[] = JSON.parse(root.dataset.urgencies ?? '[]');
  const roles: string[] = JSON.parse(root.dataset.roles ?? '[]');

  const app = $<HTMLElement>('[data-byo-app]');
  const ready = $<HTMLInputElement>('[data-byo-ready]');
  const form = $<HTMLFormElement>('[data-byo-form]');
  const fields = $<HTMLFieldSetElement>('[data-byo-fields]');
  const subject = $<HTMLInputElement>('[data-byo-subject]');
  const body = $<HTMLTextAreaElement>('[data-byo-body]');
  const scan = $<HTMLElement>('[data-byo-scan]');
  const hideBtn = $<HTMLButtonElement>('[data-byo-hide]');
  const forceBtn = $<HTMLButtonElement>('[data-byo-force]');
  const count = $<HTMLElement>('[data-byo-count]');
  const list = $<HTMLOListElement>('[data-byo-list]');
  const bar = $<HTMLElement>('[data-byo-bar]');
  const sum = $<HTMLElement>('[data-byo-sum]');
  const csv = $<HTMLButtonElement>('[data-byo-csv]');

  $<HTMLElement>('[data-byo-nojs]').hidden = true;
  app.hidden = false;

  let items = read();
  let forced = false;

  const say = (text: string) => {
    scan.textContent = '';
    if (text) scan.append(h('p', {}, text));
  };

  const finds = () => findPrivate(`${subject.value}\n${body.value}`);
  const showActions = () => {
    bar.hidden = items.length === 0 && !subject.value && !body.value;
    csv.hidden = items.length === 0;
  };

  const showScan = () => {
    showActions();
    const found = finds();
    scan.textContent = '';
    hideBtn.hidden = forceBtn.hidden = found.length === 0;
    if (!subject.value.trim() && !body.value.trim()) return;
    if (!found.length) {
      scan.append(h('p', { className: 'byo-ok' }, 'Nothing private found. Read it once more yourself.'));
      return;
    }
    scan.append(
      h('p', { className: 'byo-warn' }, `This looks private: ${describe(found)}.`),
      h('ul', {}, ...found.slice(0, 6).map((f) => h('li', {}, `${f.kind}: `, h('code', {}, f.text.length > 40 ? `${f.text.slice(0, 40)}…` : f.text)))),
    );
  };

  const setReady = () => {
    fields.disabled = !ready.checked || items.length >= MAX;
  };

  const select = (id: string, label: string, options: { value: string; text: string }[], value: string, onChange: (v: string) => void) => {
    const sel = h('select', { id }, h('option', { value: '' }, 'Pick one'), ...options.map((o) => h('option', { value: o.value }, o.text)));
    sel.value = value;
    sel.addEventListener('change', () => onChange(sel.value));
    return h('p', { className: 'byo-field' }, h('label', { for: id }, label), sel);
  };

  const render = () => {
    list.textContent = '';
    items.forEach((item, i) => {
      const n = i + 1;
      const save = (k: keyof Item) => (v: string) => {
        item[k] = v;
        write(items);
        summary();
      };
      const minutes = h('input', { id: `byo-min-${item.id}`, type: 'number', min: '0', max: '240', inputMode: 'numeric', value: item.minutes });
      minutes.addEventListener('input', () => save('minutes')(minutes.value.replace(/\D/g, '').slice(0, 3)));
      const remove = h('button', { type: 'button', className: 'bb-btn bb-btn-quiet byo-remove' }, 'Remove', h('span', { className: 'bb-visually-hidden' }, ` email ${n}`));
      remove.addEventListener('click', () => {
        items = items.filter((x) => x !== item);
        write(items);
        render();
        say(`Email ${n} removed.`);
        (list.querySelector<HTMLElement>('.byo-item h3') ?? subject).focus();
      });
      list.append(
        h('li', { className: 'byo-item' },
          h('article', { className: 'byo-mail', 'aria-labelledby': `byo-h-${item.id}` },
            h('h3', { id: `byo-h-${item.id}`, tabIndex: -1 }, h('span', { className: 'byo-n' }, `Email ${n}`), ' ', item.subject || 'No subject'),
            h('p', { className: 'byo-body' }, item.body || 'No text.'),
          ),
          h('div', { className: 'byo-coach' },
            h('p', { className: 'byo-coach-title' }, 'Coach says'),
            h('ul', {}, ...coachTips(`${item.subject}\n${item.body}`).map((t) => h('li', {}, t))),
          ),
          h('fieldset', { className: 'byo-triage' },
            h('legend', {}, `Sort email ${n}`),
            select(`byo-role-${item.id}`, 'Who sent it', roles.map((r) => ({ value: r, text: r })), item.role, save('role')),
            select(`byo-cat-${item.id}`, 'What kind of email', categories.map((c) => ({ value: c, text: c })), item.category, save('category')),
            select(`byo-urg-${item.id}`, 'How urgent', urgencies.map((u) => ({ value: u, text: u })), item.urgency, save('urgency')),
            select(`byo-rep-${item.id}`, 'What happens to the reply', replies.map((r) => ({ value: r.id, text: r.label })), item.reply, save('reply')),
            h('p', { className: 'byo-field' }, h('label', { for: `byo-min-${item.id}` }, 'Minutes it takes you by hand'), minutes),
            h('p', {}, remove),
          ),
        ),
      );
    });
    summary();
  };

  const summary = () => {
    const done = items.filter((x) => x.category && x.urgency && x.reply).length;
    count.textContent = `(${items.length} of ${MAX})`;
    showActions();
    sum.textContent = `${items.length} ${items.length === 1 ? 'email' : 'emails'}. ${done} sorted.`;
    setReady();
    if (items.length >= MAX) say('That is five. Sort them, then download your log.');
  };

  ready.addEventListener('change', setReady);
  subject.addEventListener('input', () => { forced = false; showScan(); });
  body.addEventListener('input', () => { forced = false; showScan(); });

  hideBtn.addEventListener('click', () => {
    subject.value = redact(subject.value);
    body.value = redact(body.value);
    showScan();
    say(finds().length ? 'Some parts still look private. Please edit them by hand.' : 'Done. Private parts are now tags like [name]. Check it once more.');
    body.focus();
  });

  forceBtn.addEventListener('click', () => {
    forced = true;
    form.requestSubmit();
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!ready.checked || items.length >= MAX) return;
    if (!subject.value.trim() && !body.value.trim()) {
      say('Type a subject or some text first.');
      subject.focus();
      return;
    }
    if (finds().length && !forced) {
      showScan();
      scan.append(h('p', {}, 'Hide them first, or say you checked them.'));
      hideBtn.focus();
      return;
    }
    const id = Math.random().toString(36).slice(2, 9);
    items.push({ id, subject: subject.value.trim().slice(0, 150), body: body.value.trim().slice(0, 4000), role: '', category: '', urgency: '', reply: '', minutes: '' });
    write(items);
    subject.value = body.value = '';
    forced = false;
    hideBtn.hidden = forceBtn.hidden = true;
    render();
    say(`Email ${items.length} added. Sort it below.`);
    list.querySelector<HTMLElement>(`#byo-h-${id}`)?.focus();
  });

  csv.addEventListener('click', () => {
    const today = new Date();
    const date = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
    const status = Object.fromEntries(replies.map((r) => [r.id, r.status]));
    const rows = items.map((x, i) => [
      `T-${String(9001 + i)}`, date, x.role || 'Unknown', /^[=+\-@\uFF1D\uFF0B\uFF0D\uFF20\t\r\n]/u.test(x.subject) ? `'${x.subject}` : x.subject, x.category, x.urgency,
      status[x.reply] ?? '', x.minutes, '', 'N', 'My own email. Practice only',
    ]);
    const url = URL.createObjectURL(new Blob([toCsv([LOG_COLUMNS, ...rows])], { type: 'text/csv;charset=utf-8' }));
    const a = h('a', { href: url, download: 'triage-log.csv' });
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    sum.textContent = `Downloaded ${rows.length} ${rows.length === 1 ? 'row' : 'rows'}. The file is on your device only.`;
  });

  $<HTMLButtonElement>('[data-byo-wipe]').addEventListener('click', () => {
    items = [];
    write(items);
    subject.value = body.value = '';
    forced = false;
    hideBtn.hidden = forceBtn.hidden = true;
    ready.checked = false;
    render();
    say('Wiped. None of your emails are left in this tab.');
    ready.focus();
  });

  render();
  if (items.length) ready.checked = true;
  setReady();
}
