// "Was this helpful?" votes and the feedback summary page.
// Votes live in localStorage only. Nothing leaves the browser by itself.
import {
  STORE_KEY,
  parseStore,
  serialise,
  recordVote,
  findVote,
  summarise,
  toExport,
  notHelpfulUrl,
  today,
} from '../lib/feedback.mjs';

type Item = { page: string; step: string; vote: 'yes' | 'no'; date: string };

function read(): Item[] {
  try {
    return parseStore(localStorage.getItem(STORE_KEY)) as Item[];
  } catch {
    return [];
  }
}

function write(items: Item[]): boolean {
  try {
    localStorage.setItem(STORE_KEY, serialise(items));
    return true;
  } catch {
    return false;
  }
}

function show(box: HTMLElement, vote: string | null) {
  for (const b of box.querySelectorAll<HTMLButtonElement>('[data-vote]')) {
    b.setAttribute('aria-pressed', String(b.dataset.vote === vote));
  }
  const more = box.querySelector<HTMLElement>('[data-helpful-more]');
  if (more) more.hidden = vote !== 'no';
}

function startHelpful(box: HTMLElement) {
  const page = location.pathname;
  const step = box.dataset.step ?? '';
  const repo = box.dataset.repo ?? '';
  const status = box.querySelector<HTMLElement>('[data-helpful-status]');
  const issue = box.querySelector<HTMLAnchorElement>('[data-helpful-issue]');
  const setIssue = (date: string) => {
    if (issue && repo) issue.href = notHelpfulUrl(repo, { page, step, date });
  };
  const existing = read().find((i) => i.page === page && i.step === step);
  if (existing) setIssue(existing.date);
  show(box, findVote(read(), page, step));
  box.dataset.ready = 'true';

  box.addEventListener('click', (e) => {
    const btn = (e.target as HTMLElement).closest<HTMLButtonElement>('[data-vote]');
    if (!btn) return;
    const vote = btn.dataset.vote as 'yes' | 'no';
    const date = today();
    const saved = write(recordVote(read(), { page, step, vote, date }));
    setIssue(date);
    show(box, vote);
    if (status) {
      status.textContent = !saved
        ? 'Your browser blocked saving, so this vote was not kept.'
        : vote === 'yes'
          ? 'Thank you. Saved on this device.'
          : 'Thank you. Saved on this device. You can tell us more below.';
    }
  });
}

function startSummary(root: HTMLElement) {
  const total = root.querySelector<HTMLElement>('[data-fb-total]');
  const list = root.querySelector<HTMLElement>('[data-fb-list]');
  const empty = root.querySelector<HTMLElement>('[data-fb-empty]');
  const status = root.querySelector<HTMLElement>('[data-fb-status]');
  const exportBtn = root.querySelector<HTMLButtonElement>('[data-fb-export]');
  const clearBtn = root.querySelector<HTMLButtonElement>('[data-fb-clear]');

  const render = () => {
    const items = read();
    const s = summarise(items);
    if (total) total.textContent = `${s.total} ${s.total === 1 ? 'vote' : 'votes'}: ${s.yes} helpful, ${s.no} not helpful.`;
    if (empty) empty.hidden = s.total > 0;
    const body = list?.querySelector('tbody');
    if (list && body) {
      body.replaceChildren();
      list.hidden = s.total === 0;
      for (const p of s.pages) {
        const tr = document.createElement('tr');
        for (const text of [p.page, String(p.yes), String(p.no), p.last]) {
          const td = document.createElement('td');
          td.textContent = text;
          tr.append(td);
        }
        body.append(tr);
      }
    }
    if (exportBtn) exportBtn.disabled = s.total === 0;
    if (clearBtn) clearBtn.disabled = s.total === 0;
  };

  exportBtn?.addEventListener('click', () => {
    const blob = new Blob([toExport(read())], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `my-feedback-${today()}.json`;
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    if (status) status.textContent = 'Your file is downloading.';
  });

  clearBtn?.addEventListener('click', () => {
    try {
      localStorage.removeItem(STORE_KEY);
    } catch {
      /* nothing to clear */
    }
    render();
    if (status) status.textContent = 'Your votes are cleared from this device.';
    clearBtn.blur();
    root.querySelector<HTMLElement>('[data-fb-total]')?.focus();
  });

  root.querySelector<HTMLElement>('[data-fb-controls]')?.removeAttribute('hidden');
  root.querySelector<HTMLElement>('[data-fb-nojs]')?.setAttribute('hidden', '');
  render();
}

for (const box of document.querySelectorAll<HTMLElement>('[data-helpful]')) startHelpful(box);
for (const root of document.querySelectorAll<HTMLElement>('[data-fb-summary]')) startSummary(root);
