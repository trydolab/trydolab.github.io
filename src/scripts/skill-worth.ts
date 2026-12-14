// Skill Worth Calculator. Local rules only: nothing is sent anywhere.
import {
  QUESTION_IDS, EXAMPLES, VERDICTS, scoreWorth, breakEven, finalVerdict, resultLines, chartSvg, chartRows, chartTimeText, weeksText,
} from '../lib/skill-worth.mjs';
import { load, update } from './progress';

const $ = <T extends HTMLElement = HTMLElement>(s: string, root: ParentNode = document) => root.querySelector<T>(s)!;
const NUMBER_IDS = ['build', 'saved', 'uses', 'upkeep', 'weeks'] as const;

export function startWorth() {
  const form = $<HTMLFormElement>('[data-worth]');
  $('[data-worth-nojs]').hidden = true;
  form.hidden = false;
  form.addEventListener('submit', (e) => e.preventDefault());

  const result = $('[data-result]');
  const status = $('[data-status]');
  const live = $('[data-live]');
  const example = $<HTMLSelectElement>('[data-example]');
  const task = $<HTMLInputElement>('[data-task]');
  const auto = $<HTMLInputElement>('[data-auto]');
  const field = (id: string) => form.elements.namedItem(id) as HTMLInputElement;

  let statusTimer = 0;
  const say = (msg: string) => {
    status.textContent = msg;
    clearTimeout(statusTimer);
    statusTimer = window.setTimeout(() => (status.textContent = ''), 6000);
  };

  function values() {
    const v: Record<string, string> = { task: task.value.trim().slice(0, 120) };
    for (const id of QUESTION_IDS) {
      const picked = form.querySelector<HTMLInputElement>(`input[name="${id}"]:checked`);
      if (picked) v[id] = picked.value;
    }
    if (auto.checked) v.auto = 'on';
    for (const id of NUMBER_IDS) if (field(id).value.trim()) v[id] = field(id).value.trim().slice(0, 65);
    return v;
  }

  function fill(v: Record<string, string>) {
    task.value = v.task ?? '';
    for (const id of QUESTION_IDS) {
      for (const r of form.querySelectorAll<HTMLInputElement>(`input[name="${id}"]`)) r.checked = r.value === v[id];
    }
    auto.checked = v.auto === 'on';
    for (const id of NUMBER_IDS) field(id).value = v[id] ?? (id === 'weeks' ? '12' : '');
  }

  let liveTimer = 0;
  let practice = '';
  let current = { verdict: '' as string, v: {} as Record<string, string> };
  function paint() {
    const v = values();
    v.practice = practice;
    const score = scoreWorth(v, v.auto === 'on');
    const sum = breakEven(v);
    const final = finalVerdict(score, sum, v);
    const lines = resultLines(sum, Boolean(practice));
    const verdict = final?.verdict ?? 'none';
    current = { verdict, v };
    result.dataset.verdict = verdict;

    const taskLine = $('[data-out-task]');
    taskLine.hidden = !v.task;
    taskLine.textContent = v.task ? `Task: ${v.task}` : '';
    $('[data-out-verdict]').textContent = final ? VERDICTS[final.verdict as keyof typeof VERDICTS].name : 'Your answer will appear here.';
    $('[data-out-line]').textContent = final
      ? VERDICTS[final.verdict as keyof typeof VERDICTS].line
      : `Answer all six questions to see the answer. ${score.answered} of 6 done.`;
    $('[data-out-reasons]').replaceChildren(...(final?.reasons ?? []).map((r) => {
      const li = document.createElement('li');
      li.textContent = r;
      return li;
    }));

    $('[data-out-week]').textContent = sum.ok ? lines.week : lines.payback;
    $('[data-out-origin]').textContent = practice
      ? 'Illustrative example. These numbers are made up. Start again to enter your own.'
      : 'These are your numbers, not a promise. Measure the real ones in a pilot.';
    $('[data-out-year]').textContent = sum.ok ? lines.year : '';
    $('[data-out-payback]').textContent = sum.ok ? lines.payback : '';
    $('[data-out-net]').textContent = sum.ok ? lines.net : '';
    const warn = $('[data-out-warn]');
    warn.textContent = sum.ok ? lines.warn : '';
    warn.hidden = !warn.textContent;

    // The chart is built from numbers only, never from typed words, so it is safe as markup.
    $('[data-chart]').innerHTML = sum.ok ? chartSvg(sum, 'sw-chart') : '';
    $('[data-chart]').hidden = !sum.ok;
    $('[data-table]').replaceChildren(...(sum.ok ? chartRows(sum) : []).map((r) => {
      const tr = document.createElement('tr');
      for (const t of [String(r.week), chartTimeText(r.saved), chartTimeText(r.cost)]) {
        const td = document.createElement('td');
        td.textContent = t;
        tr.append(td);
      }
      return tr;
    }));
    $('[data-table-box]').hidden = !sum.ok;
    form.querySelectorAll<HTMLElement>('.sw-figure').forEach((f) => (f.hidden = !sum.ok));
    $('[data-next-build]').hidden = verdict !== 'build';
    $('[data-next-prompt]').hidden = verdict !== 'prompt';

    clearTimeout(liveTimer);
    liveTimer = window.setTimeout(() => {
      const head = final ? `${VERDICTS[final.verdict as keyof typeof VERDICTS].name}.` : `${score.answered} of 6 questions answered.`;
      live.textContent = sum.ok ? `${head} ${lines.week} ${Number.isFinite(sum.payback) ? `Pays back in ${weeksText(sum.payback)}.` : 'It never pays back.'}` : head;
    }, 800);
  }

  form.addEventListener('input', paint);
  form.addEventListener('change', paint);

  // Desk examples live on their option, so the lens data never ships in this script.
  const deskSelect = document.querySelector<HTMLSelectElement>('[data-desk-select]');
  const findExample = (id: string) => {
    const known = EXAMPLES.find((x) => x.id === id);
    if (known) return known;
    const raw = id ? deskSelect?.querySelector<HTMLOptionElement>(`option[value="${CSS.escape(id)}"]`)?.dataset.deskExample : undefined;
    return raw ? { id, ...(JSON.parse(raw) as Pick<(typeof EXAMPLES)[number], 'task' | 'answers' | 'numbers'>) } : undefined;
  };

  const loadExample = (id: string, other: HTMLSelectElement | null) => {
    const e = findExample(id);
    if (!e) return;
    if (other) other.value = '';
    practice = e.id;
    const v: Record<string, string> = { task: e.task, weeks: '12' };
    for (const [k, n] of Object.entries(e.answers)) v[k] = String(n);
    for (const [k, n] of Object.entries(e.numbers)) v[k] = String(n);
    fill(v);
    paint();
    say(`Example loaded: ${e.task}. It is made up, not measured.`);
  };
  example.addEventListener('change', () => loadExample(example.value, deskSelect));
  deskSelect?.addEventListener('change', () => loadExample(deskSelect.value, example));

  $('[data-save]').addEventListener('click', () => {
    if (current.verdict === 'none') {
      say('Answer all six questions first. Then you can save.');
      form.querySelector<HTMLInputElement>('input[type="radio"]:not(:checked)')?.focus();
      return;
    }
    const first = !load().skillWorthAt;
    let pilotTask = false;
    update((p) => {
      p.skillWorth = { ...current.v, verdict: current.verdict, at: new Date().toISOString() };
      p.skillWorthAt ??= new Date().toISOString();
      if (!practice && current.v.task && !p.pilot?.task) {
        p.pilot = { ...p.pilot, task: current.v.task };
        pilotTask = true;
      }
    });
    say(`Saved to your progress.${pilotTask ? ' Your task name is on your pilot card too.' : ''}${first ? ' You earned points for checking a skill.' : ''}`);
  });

  $('[data-print]').addEventListener('click', () => window.print());
  const printMarker = document.createComment('skill worth result');
  window.addEventListener('beforeprint', () => {
    if (printMarker.isConnected) return;
    result.before(printMarker);
    document.body.append(result);
    document.body.classList.add('sw-printing');
    $('[data-out-date]').textContent = new Date().toLocaleDateString('en', { day: 'numeric', month: 'long', year: 'numeric' });
  });
  window.addEventListener('afterprint', () => {
    printMarker.replaceWith(result);
    document.body.classList.remove('sw-printing');
  });

  $('[data-clear]').addEventListener('click', () => {
    practice = '';
    fill({});
    example.value = '';
    if (deskSelect) deskSelect.value = '';
    paint();
    task.focus();
    say('Cleared. Your saved result is still in your progress.');
  });

  const saved = load().skillWorth;
  if (saved) {
    const deskId = [...(deskSelect?.querySelectorAll<HTMLOptionElement>('option[data-desk-example]') ?? [])].find((o) => findExample(o.value)?.task === saved.task)?.value ?? '';
    practice = saved.practice ?? EXAMPLES.find((e) => e.task === saved.task)?.id ?? deskId;
    if (deskSelect && deskId && practice === deskId) deskSelect.value = deskId;
    else example.value = practice;
    fill(saved);
    say('Your last saved check is back.');
  }
  paint();
  form.dataset.ready = 'true';
}
