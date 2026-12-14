// One place for the site name, promise and feedback settings.
// Plain JavaScript so astro.config.mjs, components and unit tests can all import it.
// See docs/BRAND.md for the open naming and publisher questions.

/** The site name. Never lead with a Microsoft mark. */
export const SITE_NAME = 'DoLab';

/**
 * The made-up business in every lab, pack and desk. One place, so a later rename is one change.
 * The name is the owner's decision and is still open. Do not rename it here without them.
 */
export const COMPANY = 'Bright Bikes';

/** Short promise used in the hero, the header and page descriptions. */
export const PROMISE = 'Fix one messy inbox. Learn Copilot on the way.';
export const TAGLINE = 'Four short levels. One made-up bike shop. No special access to start.';
export const DESCRIPTION =
  'Learn Copilot by doing. Short hands-on labs that teach Copilot at four levels, using one made-up bike shop and its messy inbox.';

/** Products named as plain text only. No logos or icons. */
export const PRODUCTS = ['Microsoft Copilot', 'Copilot Cowork', 'Copilot Studio', 'Power Platform'];

/**
 * Approved product icons. Keep false. Microsoft trademark rules do not allow
 * product icons without a licence. Turn on only after written release approval,
 * and only with icon files the approval names. See docs/BRAND.md.
 */
export const SHOW_PRODUCT_ICONS = false;

/** GitHub Discussions link. Null until Discussions is turned on (TO CONFIRM). */
export const DISCUSSIONS_URL = null;

/** Response promise. TO CONFIRM with the maintainers before release. */
/** What learners see today. It promises no reply time, because none is agreed yet. */
export const READ_NOTE = 'We do not promise a reply time yet.';

/** Draft only. TO CONFIRM with the owners. Not shown to learners until they agree they can keep it. */
export const RESPONSE_PROMISE =
  'We read every report. We aim to reply within 5 working days. If a step is blocked, we aim to post a notice within 2 days.';

/** Independent-resource disclaimer. Draft wording, TO CONFIRM with legal review. */
export const DISCLAIMER = `${SITE_NAME} is an independent training resource. It is not affiliated with, authorised, sponsored or approved by Microsoft Corporation. Microsoft, Microsoft 365, Microsoft Copilot, Microsoft Copilot Studio, Outlook, Power Automate, Power Platform and Teams are trademarks of the Microsoft group of companies. All other trademarks are the property of their respective owners. All people, companies and emails in these labs are made up.`;

/** Licence line. The licence is TO CONFIRM, so the site says so plainly. */
export const LICENCE_NOTE = 'Licence: to be confirmed. Please do not copy or reuse the labs yet.';
