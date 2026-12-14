## What changed

<!-- One or two plain sentences. -->

## Checks

- [ ] `npm run check` passes (audit, unit tests, build, URL contract, Playwright).
- [ ] No real names, emails or customer data. Only `example.com` or `.invalid` addresses.
- [ ] Facts checked on Microsoft Learn. Anything unchecked says TO VERIFY.
- [ ] UI labels are written as `{{ui:id}}` and live in `src/data/ui-labels.yml`.
- [ ] `last_verified` was updated only if a person walked every step.

## Accessibility (WCAG 2.2 AA)

- [ ] Works with the keyboard only. Focus is always visible and not hidden behind the header.
- [ ] Buttons and links are at least 24 by 24 pixels.
- [ ] Anything that moves stops under `prefers-reduced-motion`.
- [ ] Text contrast is at least 4.5 to 1. Pictures have alt text that says what they show.
- [ ] Nothing needs a drag. Help is in the same place.
