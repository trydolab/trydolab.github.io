// Celebration: confetti plus a CSS 3D badge and a bike that rides across.
// Loaded only after a pass (dynamic import). Skipped for reduced motion or when Quiet mode is on.
import { load, reducedMotion } from './progress';

const COLOURS = ['#ffc933', '#0b6b73', '#c2410c', '#2ec4a6', '#fff9ec'];

export type CelebrateInput = { title: string; level: number; host: string; trophyHref: string };

export function celebrate({ title, level, host, trophyHref }: CelebrateInput) {
  if (reducedMotion() || load().settings?.quiet) return;
  document.querySelector('.bb-celebrate')?.remove();

  const root = document.createElement('div');
  root.className = 'bb-celebrate';
  root.innerHTML = `
    <div class="bb-confetti" aria-hidden="true"></div>
    <div class="bb-ride" aria-hidden="true">
      <svg viewBox="0 0 120 70" width="150" height="88" fill="none" stroke="#12202a" stroke-width="4" stroke-linecap="round" stroke-linejoin="round">
        <g class="bb-ride-wheel"><circle cx="24" cy="48" r="16" fill="#fffbf2"/><path d="M24 32v32M8 48h32" stroke-width="2"/></g>
        <g class="bb-ride-wheel"><circle cx="96" cy="48" r="16" fill="#fffbf2"/><path d="M96 32v32M80 48h32" stroke-width="2"/></g>
        <path d="M24 48 42 22h30M42 22l14 26h40M72 22l24 26M36 16h12"/>
        <rect x="60" y="6" width="34" height="22" rx="4" fill="#ffc933"/>
      </svg>
    </div>
    <div class="bb-celebrate-card" role="status">
      <div class="bb-coin-stage" aria-hidden="true">
        <div class="bb-coin-3d"><div class="bb-coin-3d-face"><span>${level}</span></div><div class="bb-coin-3d-face bb-coin-3d-back"><span>${host ? 'BB' : level}</span></div></div>
      </div>
      <div>
        <p class="bb-celebrate-title">${host ? `${host} says: ` : ''}You passed the quiz and won the quiz badge!</p>
        <p class="bb-celebrate-sub"></p>
        <p><a href="${trophyHref}">See your trophy shelf</a> <button type="button" class="bb-btn bb-btn-quiet" data-close>Close</button></p>
      </div>
    </div>`;
  root.querySelector('.bb-celebrate-sub')!.textContent = title;

  const bits = root.querySelector('.bb-confetti')!;
  for (let i = 0; i < 36; i++) {
    const s = document.createElement('i');
    s.style.setProperty('--x', `${Math.round(Math.random() * 100)}vw`);
    s.style.setProperty('--d', `${(Math.random() * 0.8).toFixed(2)}s`);
    s.style.setProperty('--t', `${(2.2 + Math.random() * 1.6).toFixed(2)}s`);
    s.style.setProperty('--r', `${Math.round(Math.random() * 720 - 360)}deg`);
    s.style.background = COLOURS[i % COLOURS.length];
    bits.append(s);
  }

  const close = () => {
    root.remove();
    document.removeEventListener('keydown', onKey);
    clearTimeout(timer);
  };
  const onKey = (e: KeyboardEvent) => e.key === 'Escape' && close();
  root.querySelector('[data-close]')!.addEventListener('click', close);
  document.addEventListener('keydown', onKey);
  document.body.append(root);
  const timer = setTimeout(close, 9000);
}
