// Triage log self-check. Reads the file in this browser with the same rules as the audit. Nothing is uploaded.
import { checkLog, parseCsv } from '../lib/triage-log.mjs';
import { update } from './progress';

type Item = { row: number; column: string; message: string };

const HEAD = 'id,received,from_role,subject,category,urgency,draft_status,minutes_old_way,minutes_new_way,checked,notes';
const SAMPLES: Record<string, string> = {
  good: [
    HEAD,
    'T-0001,2026-12-07T07:14Z,Unknown,[Bright Bikes] Winter sale: 20% off,Other,Low,None,2,0,Y,',
    'T-0002,2026-12-07T07:45Z,Supplier,[Bright Bikes] Parts running late,Supplier delay,Normal,Draft,9,3,Y,Told Max',
    'T-0003,2026-12-07T08:14Z,Customer,[Bright Bikes] Can I collect today?,Status,Low,Approved,4,1,Y,',
    'T-0004,2026-12-07T08:40Z,Customer,"[Bright Bikes] Brakes failed, nearly hit a car",Escalate,High,None,6,,Y,Max to call',
  ].join('\n'),
  bad: [
    HEAD,
    'T-0001,2026-12-07T07:14Z,customer,[Bright Bikes] Winter sale: 20% off,Other,low,None,2,0,Y,',
    'T-0002,2026-12-07T07:45Z,Supplier,Parts running late,Late parts,Normal,Draft,9,3,yes,',
    'T-0002,yesterday,Customer,[Bright Bikes] Can I collect today?,Status,Low,SentToSelf,4,1,N,',
    'T-0004,2026-12-07T08:40Z,Customer,[Bright Bikes] Brakes failed, nearly hit a car,Escalate,High,None,6,,Y,',
  ].join('\n'),
};
const MAX_BYTES = 2_000_000;
const SHOW = 25;

export function startSelfCheck() {
  const $ = <T extends HTMLElement = HTMLElement>(s: string) => document.querySelector<T>(s)!;
  $('[data-sc-nojs]').hidden = true;
  $('[data-sc-in]').hidden = false;
  const out = $('[data-sc-out]');
  const live = $('[data-sc-live]');

  const fill = (name: string, items: Item[]) => {
    const group = out.querySelector<HTMLElement>(`[data-sc-group="${name}"]`)!;
    const list = group.querySelector('.sc-list')!;
    group.hidden = items.length === 0;
    list.replaceChildren(
      ...items.slice(0, SHOW).map((it) => {
        const li = document.createElement('li');
        if (it.row > 0) {
          const where = document.createElement('strong');
          where.textContent = `Row ${it.row}${it.column ? `, ${it.column}` : ''}: `;
          li.append(where);
        }
        li.append(it.message);
        return li;
      }),
    );
    if (items.length > SHOW) {
      const li = document.createElement('li');
      li.textContent = `And ${items.length - SHOW} more like these. Fix the ones above first.`;
      list.append(li);
    }
  };

  // A short message in the result box, for input we cannot check row by row.
  const say = (head: string, summary: string, next = '') => {
    out.hidden = false;
    out.dataset.state = 'fix';
    $('[data-sc-head]').textContent = head;
    $('[data-sc-summary]').textContent = summary;
    for (const g of ['problems', 'flags', 'notes']) fill(g, []);
    $('[data-sc-next]').textContent = next;
    live.textContent = `${head}. ${summary}`;
    $('[data-sc-head]').focus();
  };

  const run = (text: string, source: string, own: boolean) => {
    if (!text.trim()) {
      say('Nothing to check yet', `${source}: there is no text in it.`, 'Paste your log or choose your triage-log.csv file.');
      return;
    }
    const first = text.trim().split('\n')[0];
    const split = first.includes(',') ? '' : first.includes('\t') ? 'tabs' : first.includes(';') ? 'semicolons' : '';
    if (split) {
      say('Nearly there', `${source}: the cells are split by ${split}, not commas.`, 'Save it from your spreadsheet as a CSV file with commas. Then choose that file here.');
      return;
    }
    const r = checkLog(parseCsv(text));
    const flags: Item[] = r.flags ?? [];
    const pass = r.ok && r.rows > 0;
    out.dataset.state = !r.ok ? 'fix' : flags.length ? 'flag' : 'pass';
    out.hidden = false;
    const s = (n: number) => (n === 1 ? '' : 's');
    $('[data-sc-head]').textContent = !r.ok ? 'Nearly there' : r.rows === 0 ? 'An empty log' : flags.length ? 'It passes, with one habit to look at' : 'Your log passes';
    $('[data-sc-summary]').textContent = !r.ok
      ? `${source}: ${r.rows} row${s(r.rows)}, ${r.problems.length} thing${s(r.problems.length)} to fix. Each one says what to change.`
      : `${source}: ${r.rows} row${s(r.rows)}. Every column looks right.`;
    fill('problems', r.problems);
    fill('flags', flags);
    fill('notes', r.notes);
    const next = $('[data-sc-next]');
    if (pass && own) {
      update((p) => (p.selfCheckAt = new Date().toISOString()));
      next.innerHTML = `You won the Log keeper badge. <a href="${out.dataset.base}/trophies/">See your trophy shelf</a>. Keep this file for Level 200 and 300.`;
    } else if (pass) {
      next.textContent = 'That was our sample. Check your own log to win the Log keeper badge.';
    } else {
      next.textContent = r.ok ? 'Sort a few emails in the practice inbox, then download the log again.' : 'Fix the file in a spreadsheet or text editor. Then check it again.';
    }
    live.textContent = `${$('[data-sc-head]').textContent}. ${$('[data-sc-summary]').textContent}`;
    $('[data-sc-head]').focus();
  };

  const readFile = async (file: File | undefined) => {
    if (!file) return;
    if (file.size > MAX_BYTES) {
      say('That file is too big', 'A triage log is small. Pick the triage-log.csv file.');
      return;
    }
    try {
      run(await file.text(), file.name, true);
    } catch {
      live.textContent = 'Could not read that file. Try again or paste the text.';
    }
  };

  const input = $<HTMLInputElement>('[data-sc-file]');
  input.addEventListener('change', () => {
    void readFile(input.files?.[0]);
    input.value = '';
  });
  const drop = $('[data-drop]');
  const over = (on: boolean) => (e: DragEvent) => {
    e.preventDefault();
    drop.classList.toggle('is-over', on);
  };
  drop.addEventListener('dragenter', over(true));
  drop.addEventListener('dragover', over(true));
  drop.addEventListener('dragleave', over(false));
  drop.addEventListener('drop', (e) => {
    over(false)(e);
    void readFile(e.dataTransfer?.files[0]);
  });

  $('[data-sc-check]').addEventListener('click', () => run($<HTMLTextAreaElement>('[data-sc-text]').value, 'Pasted text', true));
  for (const b of document.querySelectorAll<HTMLButtonElement>('[data-sample]')) {
    b.addEventListener('click', () => run(SAMPLES[b.dataset.sample!], b.textContent!.trim(), false));
  }
}
