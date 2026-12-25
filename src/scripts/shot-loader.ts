// Lab pictures on a poor connection: ask for them early, a few at a time, and never leave a silent blank
// space. The "Picture loading" note is plain CSS (pictures.css); this adds the slow and failed states.
const PARALLEL = 4;
const SLOT_MS = 8000; // a hung picture frees its place, so it never holds up the rest
const SLOW_MS = 8000;

type Theme = 'light' | 'dark';
type State = 'slow' | 'failed';

const theme = (): Theme => {
  const t = document.documentElement.dataset.theme;
  return t === 'light' || t === 'dark' ? t : matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
};
const themeOf = (img: HTMLImageElement): Theme | 'any' =>
  img.classList.contains('bb-shot-dark') ? 'dark' : img.classList.contains('bb-shot-light') ? 'light' : 'any';
const loaded = (img: HTMLImageElement) => img.classList.contains('bb-img-ok') || (img.complete && img.naturalWidth > 0);
// The inline script in the lab page marks every error, even ones before this module arrives.
const failed = (img: HTMLImageElement) => img.classList.contains('bb-img-err');

const timers = new WeakMap<HTMLImageElement, number>();
const asked = new WeakMap<HTMLImageElement, number>();
const retried = new WeakSet<HTMLImageElement>();
let status: HTMLElement | null = null;
let asks = 0;

function say(text: string) {
  if (!status) {
    status = Object.assign(document.createElement('p'), { className: 'sr-only' });
    status.setAttribute('role', 'status');
    document.body.append(status);
  }
  status.textContent = '';
  setTimeout(() => (status!.textContent = text), 50);
}

const panelOf = (img: HTMLImageElement) =>
  img.closest('.bb-shot-frame')?.querySelector<HTMLElement>(`:scope > [data-picture-state][data-for="${themeOf(img)}"]`);

function show(img: HTMLImageElement, state: State) {
  const frame = img.closest<HTMLElement>('.bb-shot-frame');
  if (!frame) return;
  let box = panelOf(img);
  if (box?.dataset.pictureState === state) return;
  if (!box) {
    box = document.createElement('div');
    box.dataset.for = themeOf(img);
    // The theme class hides the panel of the picture that is not on screen.
    box.className = themeOf(img) === 'any' ? 'bb-shot-state' : `bb-shot-state bb-shot-${themeOf(img)}`;
    frame.append(box);
  }
  box.dataset.pictureState = state;
  box.innerHTML = '<div class="bb-shot-state-in"><p class="bb-shot-state-title"></p><p class="bb-shot-state-acts"><button type="button" class="bb-btn">Try again</button><a target="_blank" rel="noopener">Open the picture in a new tab</a></p><p class="bb-shot-state-alt" aria-hidden="true"></p></div>';
  box.querySelector('.bb-shot-state-title')!.textContent = state === 'failed' ? 'This picture did not load.' : 'This picture is taking a long time.';
  box.querySelector('a')!.href = img.src;
  // The words stay readable when the picture does not (screen readers already get them from the picture).
  box.querySelector('.bb-shot-state-alt')!.textContent = img.alt ? `It shows: ${img.alt}` : '';
  box.querySelector('button')!.addEventListener('click', () => retry(img));
  fitWords(box.firstElementChild as HTMLElement);
}

/** Drop the description where it would be cut off. The picture keeps it as alt text. */
function fitWords(inner: HTMLElement) {
  const line = inner.querySelector<HTMLElement>('.bb-shot-state-alt')!;
  const fit = () => {
    line.hidden = false;
    line.hidden = inner.scrollHeight > inner.clientHeight;
  };
  // Fit on the next frame, so hiding the line inside a size report cannot loop.
  const sizes = new ResizeObserver(() => requestAnimationFrame(fit));
  // The title grows with the reading text size. The line grows if the page font arrives late.
  for (const el of [inner, inner.firstElementChild!, line]) sizes.observe(el);
}

function clear(img: HTMLImageElement) {
  clearTimeout(timers.get(img));
  timers.delete(img);
  const box = panelOf(img);
  // Removing the panel must not lose the keyboard's place: it moves to the picture, or the dialog button.
  if (box?.contains(document.activeElement)) {
    const next = box.parentElement!.querySelector<HTMLElement>(':scope > a.bb-shot-link') ?? box.closest('dialog')?.querySelector('button');
    next?.focus({ preventScroll: true });
  }
  box?.remove();
}

/** Show the slow or failed state for a picture that has been asked for, until it arrives. */
export function watchPicture(img: HTMLImageElement) {
  if (loaded(img)) return clear(img);
  if (failed(img)) return show(img, 'failed');
  if (timers.has(img)) return;
  const since = asked.get(img) ?? Date.now();
  asked.set(img, since);
  timers.set(img, window.setTimeout(() => !loaded(img) && !failed(img) && show(img, 'slow'), Math.max(0, since + SLOW_MS - Date.now())));
}

function retry(img: HTMLImageElement) {
  clear(img);
  img.classList.remove('bb-img-err');
  retried.add(img);
  asked.delete(img);
  // The same address would only join a request still on its way, so ask with a new one (sw-template.js).
  img.src = `${img.getAttribute('src')!.split('?')[0]}?again=${++asks}`;
  watchPicture(img);
}

function onLoadOrError(e: Event) {
  const img = e.target;
  if (!(img instanceof HTMLImageElement) || !img.closest('.bb-shot-frame')) return;
  if (e.type === 'load') clear(img);
  else {
    clearTimeout(timers.get(img));
    timers.delete(img);
    show(img, 'failed');
  }
  if (retried.delete(img)) say(e.type === 'load' ? 'Picture loaded.' : 'The picture still did not load.');
}

/** Load this page's pictures early, in reading order, for the current theme only. */
export function startPictures() {
  const images = [...document.querySelectorAll<HTMLImageElement>('[data-lab] img[loading="lazy"]')];
  if (!images.length) return;
  let queue: HTMLImageElement[] = [];
  let active = 0;
  let began = false;

  const pump = () => {
    while (active < PARALLEL && queue.length) {
      const img = queue.shift()!;
      if (loaded(img) || failed(img) || img.loading === 'eager') continue;
      active += 1;
      let freed = false;
      const free = () => {
        if (freed) return;
        freed = true;
        active -= 1;
        pump();
      };
      img.addEventListener('load', free, { once: true });
      img.addEventListener('error', free, { once: true });
      setTimeout(free, SLOT_MS);
      const top = img.closest('.bb-shot-frame')?.getBoundingClientRect().top ?? 0;
      if (top > innerHeight) img.fetchPriority = 'low';
      img.loading = 'eager';
      watchPicture(img);
    }
  };
  const fill = () => {
    if (!began || (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData) return;
    const t = theme();
    queue = images.filter((img) => [t, 'any'].includes(themeOf(img)) && img.loading === 'lazy');
    pump();
  };

  document.addEventListener('load', onLoadOrError, true);
  document.addEventListener('error', onLoadOrError, true);
  // A picture the learner can see is being asked for, early load or not.
  const seen = new IntersectionObserver((entries) => entries.forEach((e) => e.isIntersecting && watchPicture(e.target as HTMLImageElement)));
  images.forEach((img) => (failed(img) ? show(img, 'failed') : seen.observe(img)));

  // Start once the page is usable, never before the first paint.
  const begin = () => {
    if (began) return;
    began = true;
    'requestIdleCallback' in window ? requestIdleCallback(fill, { timeout: 1500 }) : setTimeout(fill, 200);
  };
  if (document.readyState === 'complete') begin();
  else {
    addEventListener('load', begin, { once: true });
    setTimeout(begin, 3000); // one stuck file must not hold up the pictures
  }
  new MutationObserver(fill).observe(document.documentElement, { attributeFilter: ['data-theme'] });
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', fill);
}
