// Colleague challenge. Built from this browser's results. Names live in the form only and are never saved.
import { challenge } from '../lib/glance.mjs';
import { load } from './progress';
import { glanceOf, type Facts } from './glance';

export function startColleague(form: HTMLFormElement) {
  const facts: Facts = JSON.parse(form.dataset.facts!);
  const g = glanceOf(load(), facts);
  const $ = (s: string) => document.querySelector<HTMLElement>(s)!;
  const me = form.elements.namedItem('me') as HTMLInputElement;
  const them = form.elements.namedItem('them') as HTMLInputElement;

  const paint = () => {
    const c = challenge(g, { me: me.value, them: them.value });
    $('[data-co-title]').textContent = c.title;
    $('[data-co-from]').textContent = c.from;
    $('[data-co-lines]').replaceChildren(
      ...c.lines.map((t) => {
        const li = document.createElement('li');
        li.textContent = t;
        return li;
      }),
    );
    $('[data-co-target]').textContent = c.target ? `To beat: ${c.target}` : '';
  };

  form.addEventListener('input', paint);
  form.addEventListener('submit', (e) => e.preventDefault());
  $('[data-co-print]').addEventListener('click', () => {
    $('[data-co-status]').textContent = 'Opening the print box.';
    window.print();
  });
  paint();
  // A colleague reads this on paper, so print the whole web address, not just the path.
  const path = $('.co-path');
  path.textContent = new URL(path.textContent!, location.href).href;
  $('[data-co-nojs]').hidden = true;
  form.hidden = false;
  form.dataset.ready = 'true';
}
