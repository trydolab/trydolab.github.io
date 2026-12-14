// Read the page aloud, one block at a time, with the browser's built-in voice.
// Nothing is sent anywhere by this code. Loaded only when someone presses Read aloud.

const BLOCKS = 'h1, h2, h3, h4, p, li, dt, dd, th, td, figcaption, summary, pre, legend';
const SKIP = '.bb-reading, .bb-cheat, [data-no-read], [aria-hidden="true"], dialog, nav, template, script, style, .sl-hidden, starlight-toc, mobile-starlight-toc, .right-sidebar';

type Run = { blocks: HTMLElement[]; i: number; state: 'playing' | 'paused'; token: number };
let run: Run | null = null;
let tools: HTMLElement | null = null;
let rate = 1;
let token = 0;
let listening = false;

const synth = () => window.speechSynthesis;

const visible = (el: HTMLElement) => el.getClientRects().length > 0 && !el.closest(SKIP);
const textOf = (el: HTMLElement) => (el.innerText || el.textContent || '').replace(/\s+/g, ' ').trim();

/** The readable blocks in a part of the page, in order, without reading the same words twice. */
export function blocksIn(scope: HTMLElement): HTMLElement[] {
  const all = [...(scope.matches(BLOCKS) ? [scope] : []), ...scope.querySelectorAll<HTMLElement>(BLOCKS)].filter(visible);
  const set = new Set(all);
  return all.filter((el) => {
    for (const other of set) if (other !== el && el.contains(other)) return false;
    return textOf(el).length > 0;
  });
}

const pageScope = () => document.querySelector<HTMLElement>('main') ?? document.body;

const ui = () => {
  if (!tools) return;
  const label = tools.querySelector<HTMLElement>('[data-ra-label]');
  const stopBtn = tools.querySelector<HTMLElement>('[data-ra-stop]');
  if (label) label.textContent = !run ? 'Read aloud' : run.state === 'playing' ? 'Pause' : 'Keep reading';
  if (stopBtn) stopBtn.hidden = !run;
  document.documentElement.toggleAttribute('data-reading-aloud', run?.state === 'playing');
};

const mark = (el: HTMLElement | null) => {
  document.querySelectorAll('.bb-ra-now').forEach((x) => x.classList.remove('bb-ra-now'));
  if (!el) return;
  el.classList.add('bb-ra-now');
  const r = el.getBoundingClientRect();
  if (r.top < 80 || r.bottom > innerHeight - 40) {
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    el.scrollIntoView({ block: 'center', behavior: calm ? 'auto' : 'smooth' });
  }
};

const voiceFor = (lang: string) => {
  const voices = synth().getVoices().filter((v) => v.localService);
  const short = lang.toLowerCase().split('-')[0];
  return voices.find((v) => v.lang.toLowerCase() === lang.toLowerCase())
    ?? voices.find((v) => v.lang.toLowerCase().split('-')[0] === short)
    ?? voices[0];
};

const speak = () => {
  if (!run || run.state !== 'playing') return;
  const el = run.blocks[run.i];
  if (!el) {
    stop();
    return;
  }
  mark(el);
  const mine = run.token;
  const u = new SpeechSynthesisUtterance(textOf(el));
  u.lang = el.closest<HTMLElement>('[lang]')?.lang || document.documentElement.lang || 'en';
  const v = voiceFor(u.lang);
  if (!v) {
    stop();
    return;
  }
  u.voice = v;
  u.rate = rate;
  const next = () => {
    if (!run || run.token !== mine || run.state !== 'playing') return;
    run.i += 1;
    speak();
  };
  u.onend = next;
  u.onerror = (e) => {
    if (e.error === 'interrupted' || e.error === 'canceled') return;
    next();
  };
  synth().speak(u);
};

const listen = () => {
  if (listening) return;
  listening = true;
  addEventListener('pagehide', stop);
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && run && !document.querySelector('dialog[open]')) stop();
  });
};

const begin = (blocks: HTMLElement[], from = 0) => {
  synth().cancel();
  token += 1;
  run = blocks.length ? { blocks, i: from, state: 'playing', token } : null;
  ui();
  speak();
};

/** Read aloud from the first block near the top of the screen, or pause and carry on. */
export function toggle(root: HTMLElement) {
  tools = root;
  listen();
  const sel = tools.querySelector<HTMLSelectElement>('[data-ra-rate]');
  if (sel) rate = Number(sel.value) || 1;
  if (run?.state === 'playing') {
    run.state = 'paused';
    run.token = ++token;
    synth().cancel();
    ui();
    return;
  }
  if (run?.state === 'paused') {
    run.state = 'playing';
    run.token = ++token;
    ui();
    speak();
    return;
  }
  const blocks = blocksIn(pageScope());
  const start = Math.max(0, blocks.findIndex((b) => b.getBoundingClientRect().bottom > 72));
  begin(blocks, start);
}

/** Read just one part of the page, such as one step. */
export function readFrom(root: HTMLElement, scope: HTMLElement) {
  tools = root;
  listen();
  const sel = tools.querySelector<HTMLSelectElement>('[data-ra-rate]');
  if (sel) rate = Number(sel.value) || 1;
  begin(blocksIn(scope));
}

export function stop() {
  token += 1;
  run = null;
  synth().cancel();
  mark(null);
  ui();
}

export function setRate(value: number) {
  rate = value;
  if (run?.state === 'playing') {
    run.token = ++token;
    synth().cancel();
    speak();
  }
}
