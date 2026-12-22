// Facilitator kit pages: saved checklists, the session-length picker, one-sheet print and the zip builder.
// Every page reads fine without this script. It only adds saving, picking and building.

const PREFIX = 'bb-fk-';
const LEN_KEY = `${PREFIX}length`;
const workshopLengths = ['60', '90', '120'];

function read<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function write(key: string, value: unknown) {
  try {
    if (value === null) localStorage.removeItem(key);
    else localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* Private mode or storage full. The checklist still works, it just will not be saved. */
  }
}

function showJsOnly(root: ParentNode = document) {
  root.querySelectorAll<HTMLElement>('.fk-js-only').forEach((el) => (el.hidden = false));
  root.querySelectorAll<HTMLElement>('[data-fk-nojs]').forEach((el) => (el.hidden = true));
}

/** Checklists saved in this browser. Each list has data-fk-list="key". */
export function startChecklists(root: ParentNode = document) {
  root.querySelectorAll<HTMLElement>('[data-fk-list]').forEach((list) => {
    const key = PREFIX + list.dataset.fkList;
    const boxes = [...list.querySelectorAll<HTMLInputElement>('input[type="checkbox"]')];
    const status = list.parentElement?.querySelector<HTMLElement>(`[data-fk-status="${list.dataset.fkList}"]`);
    const reset = list.parentElement?.querySelector<HTMLButtonElement>(`[data-fk-reset="${list.dataset.fkList}"]`);
    const saved = new Set(read<string[]>(key, []));
    boxes.forEach((b) => (b.checked = saved.has(b.value)));
    const update = (announce = false) => {
      const done = boxes.filter((b) => b.checked).map((b) => b.value);
      write(key, done.length ? done : null);
      if (status) status.textContent = `${done.length} of ${boxes.length} done.${announce && done.length === boxes.length ? ' All done. Well done.' : ''}`;
    };
    boxes.forEach((b) => b.addEventListener('change', () => update(true)));
    reset?.addEventListener('click', () => {
      boxes.forEach((b) => (b.checked = false));
      update();
      boxes[0]?.focus();
    });
    update();
  });
}

/** Picks 60, 90 or 120 minutes. Shows the matching [data-fk-len] blocks. */
export function startLengthPicker(root: ParentNode = document) {
  const pickers = [...root.querySelectorAll<HTMLElement>('[data-fk-picker]')];
  if (!pickers.length) return;
  const apply = (len: string) => {
    root.querySelectorAll<HTMLElement>('[data-fk-len]').forEach((el) => (el.hidden = el.dataset.fkLen !== len));
    pickers.forEach((p) => p.querySelectorAll<HTMLInputElement>('input[type="radio"]').forEach((r) => (r.checked = r.value === len)));
    root.querySelectorAll<HTMLElement>('[data-fk-len-label]').forEach((el) => (el.textContent = `${len} minutes`));
    root.querySelectorAll<HTMLAnchorElement>('[data-fk-len-link]').forEach((a) => {
      a.href = a.dataset.fkLenLink!.replace('{len}', len);
    });
    write(LEN_KEY, len);
  };
  pickers.forEach((p) => {
    p.hidden = false;
    p.addEventListener('change', (e) => {
      const t = e.target as HTMLInputElement;
      if (t.type === 'radio') apply(t.value);
    });
  });
  const first = pickers[0].querySelector<HTMLInputElement>('input[type="radio"]:checked')?.value ?? '90';
  const saved = read<string>(LEN_KEY, first);
  apply(workshopLengths.includes(saved) ? saved : first);
}

/** Buttons with data-fk-print="id" print just that sheet. Plain data-fk-print prints the page. */
export function startPrint(root: ParentNode = document) {
  const html = document.documentElement;
  root.querySelectorAll<HTMLButtonElement>('[data-fk-print]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.fkPrint;
      const target = id ? document.getElementById(id) : null;
      if (target) {
        html.classList.add('fk-print-one');
        target.classList.add('fk-print-target');
      }
      window.print();
    });
  });
  const opened: HTMLDetailsElement[] = [];
  window.addEventListener('beforeprint', () => {
    document.querySelectorAll<HTMLDetailsElement>('details:is(.fk-answers, .fk-every):not([open])').forEach((d) => {
      d.open = true;
      opened.push(d);
    });
  });
  window.addEventListener('afterprint', () => {
    html.classList.remove('fk-print-one');
    document.querySelectorAll('.fk-print-target').forEach((el) => el.classList.remove('fk-print-target'));
    opened.splice(0).forEach((d) => (d.open = false));
  });
}

/** The workshop pack: pick a level and length, tick files, build one zip in the browser. */
export function startWorkshopPack(form: HTMLFormElement | null) {
  if (!form) return;
  const level = form.querySelector<HTMLSelectElement>('[data-fk-level]')!;
  const files = [...form.querySelectorAll<HTMLInputElement>('input[name="file"]')];
  const status = form.querySelector<HTMLElement>('[data-fk-zip-status]')!;
  const button = form.querySelector<HTMLButtonElement>('[data-fk-zip]')!;
  const count = form.querySelector<HTMLElement>('[data-fk-count]');
  const base = form.dataset.fkBase!;
  const lenNow = () => form.querySelector<HTMLInputElement>('input[name="length"]:checked')?.value ?? '90';
  const lengthOptions = form.querySelector<HTMLFieldSetElement>('[data-fk-pack-length]')!;
  const savedLength = read(LEN_KEY, lenNow());
  if (workshopLengths.includes(savedLength)) {
    lengthOptions.querySelectorAll<HTMLInputElement>('input').forEach((input) => (input.checked = input.value === savedLength));
  }

  // Only this session's files show until the learner asks for all of them.
  const showButton = form.querySelector<HTMLButtonElement>('[data-fk-show]');
  const groups = [...form.querySelectorAll<HTMLElement>('.fk-files-group')];
  let session = new Set<HTMLInputElement>();
  let showAll = false;
  const reveal = () => {
    files.forEach((f) => (f.closest('li')!.hidden = !(showAll || session.has(f) || f.checked)));
    groups.forEach((g) => (g.hidden = !g.querySelector('li:not([hidden])')));
    if (showButton) showButton.textContent = showAll ? 'Show fewer files' : `Show all ${files.length} files`;
  };

  const previews = [...document.querySelectorAll<HTMLElement>('[data-fk-sheet-preview]')];
  const finishes = [...form.querySelectorAll<HTMLElement>('[data-fk-finish]')];
  const finishNow = () => finishes.find((p) => !p.hidden);
  const sync = () => {
    const lv = level.value;
    const len = lenNow();
    lengthOptions.hidden = lv === 'manager';
    lengthOptions.disabled = lv === 'manager';
    files.forEach((f) => {
      const fl = f.dataset.level ?? '';
      const fLen = f.dataset.length ?? '';
      const kind = f.dataset.kind;
      let on = false;
      if (kind === 'pack') on = f.dataset.always === 'true' || (lv === 'all' ? !!f.dataset.levels : (f.dataset.levels ?? '').split(' ').includes(lv));
      else if (kind === 'manager') on = lv === 'manager';
      else if (kind === 'pilot') on = false;
      else if (fl) on = (lv === 'all' || lv === fl) && (!fLen || fLen === len);
      else if (f.dataset.deck === 'manager-15') on = lv === 'manager';
      f.checked = on;
    });
    previews.forEach((p) => (p.hidden = !(p.dataset.level === lv && p.dataset.length === len)));
    finishes.forEach((p) => (p.hidden = !(p.dataset.level === lv && p.dataset.length === len)));
    const none = document.querySelector<HTMLElement>('[data-fk-sheet-none]');
    if (none) none.hidden = previews.some((p) => !p.hidden);
    session = new Set(files.filter((f) => f.checked));
    reveal();
    counted();
  };
  const counted = () => {
    if (count) count.textContent = `${files.filter((f) => f.checked).length} files ticked.`;
  };

  level.addEventListener('change', sync);
  form.addEventListener('change', (e) => {
    const t = e.target as HTMLInputElement;
    if (t.name === 'length') {
      write(LEN_KEY, lenNow());
      sync();
    }
    else if (t.name === 'file') counted();
  });
  showButton?.addEventListener('click', () => {
    showAll = !showAll;
    reveal();
  });
  form.querySelector('[data-fk-all]')?.addEventListener('click', () => {
    files.forEach((f) => (f.checked = true));
    showAll = true;
    reveal();
    counted();
  });
  form.querySelector('[data-fk-none]')?.addEventListener('click', () => {
    files.forEach((f) => (f.checked = false));
    counted();
  });

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const picked = files.filter((f) => f.checked).map((f) => f.value);
    const lv = level.value;
    const length = lv === 'manager' ? '15' : lenNow();
    if (!picked.length) {
      status.textContent = 'Tick at least one file first.';
      return;
    }
    button.disabled = true;
    status.textContent = `Building your zip with ${picked.length} files...`;
    try {
      const { zipSync, strToU8 } = await import('fflate');
      const out: Record<string, Uint8Array> = {};
      for (const name of picked) {
        const res = await fetch(`${base}/${name}`);
        if (!res.ok) throw new Error(`${name} did not load`);
        out[`workshop-pack/${name}`] = new Uint8Array(await res.arrayBuffer());
      }
      const fin = finishNow();
      const finText = fin ? [...fin.querySelectorAll('p')].map((p) => p.textContent?.trim()).filter(Boolean).join('\n\n') : '';
      out['workshop-pack/README.md'] = strToU8(
        `# Bright Bikes workshop pack\n\nYou picked these files on the workshop pack page.\nBright Bikes is a made-up shop. All data is fictional.\n\n${finText ? `${finText}\n\n` : ''}${picked.map((p) => `- ${p}`).join('\n')}\n`,
      );
      const blob = new Blob([zipSync(out, { level: 6 }) as BlobPart], { type: 'application/zip' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `bright-bikes-workshop-${lv}-${length}.zip`;
      document.body.append(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 30_000);
      status.textContent = `Done. Your zip has ${picked.length + 1} files. Check your downloads folder.`;
    } catch (err) {
      status.textContent = `Sorry, the zip did not build. ${(err as Error).message}. Try the full kit link instead.`;
    } finally {
      button.disabled = false;
    }
  });

  form.hidden = false;
  sync();
}

export function startFacilitatorPage() {
  showJsOnly();
  startChecklists();
  startLengthPicker();
  startPrint();
  startWorkshopPack(document.querySelector<HTMLFormElement>('[data-fk-pack]'));
}
