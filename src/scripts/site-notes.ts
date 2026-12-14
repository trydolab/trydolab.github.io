// Site notes (report an issue, "real screenshots coming") sit above the lab by default.
// On a phone, or in Easy reading, they move below the task so the lesson comes first.
// The element moves in the page, so reading order and tab order stay the same as what you see.
const PHONE = '(max-width: 50rem)';

export function placeSiteNotes(doc: Document = document) {
  const top = doc.querySelector<HTMLElement>('[data-site-notes-top]');
  const end = doc.querySelector<HTMLElement>('[data-site-notes-end]');
  if (!top || !end) return;
  const mq = matchMedia(PHONE);
  const lab = end.closest<HTMLElement>('[data-lab]');
  const toggle = end.querySelector<HTMLButtonElement>('[data-step-feedback-toggle]');
  const toggleRow = toggle?.parentElement ?? null;
  toggle?.addEventListener('click', () => {
    const on = toggle.getAttribute('aria-pressed') !== 'true';
    toggle.setAttribute('aria-pressed', String(on));
    lab?.setAttribute('data-step-feedback', on ? 'on' : 'off');
  });
  const place = () => {
    const low = mq.matches || doc.documentElement.dataset.reading === 'easy';
    const target = low ? end : top;
    for (const note of doc.querySelectorAll<HTMLElement>('[data-site-note]')) {
      if (note.parentElement !== target) target.insertBefore(note, low ? toggleRow : null);
    }
    end.hidden = !low;
    lab?.setAttribute('data-notes', low ? 'end' : 'top');
  };
  place();
  mq.addEventListener('change', place);
  new MutationObserver(place).observe(doc.documentElement, { attributes: true, attributeFilter: ['data-reading'] });
}
