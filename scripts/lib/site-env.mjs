// Where the site lives. One place, so astro.config, Playwright and the helper scripts agree.
// SITE_URL is the origin. BASE_PATH is the folder, such as /DoLab/. SITE_BASE is the older name for it.
// With neither set, nothing changes: the private preview keeps its placeholder origin and folder.
export const DEFAULT_SITE = 'https://trydolab.github.io';
export const DEFAULT_BASE = '';

/** "/DoLab/", "DoLab" and "/DoLab" all become "/DoLab". The root becomes "". */
export function normalizeBase(raw) {
  const trimmed = String(raw ?? '').trim().replace(/^\/+|\/+$/g, '');
  if (/[\s?#\\]/.test(trimmed)) throw new Error(`BASE_PATH must be a plain folder path, not "${raw}".`);
  return trimmed ? `/${trimmed}` : '';
}

/** The site origin and base folder (no trailing slash) from the environment. */
export function siteEnv(env = process.env) {
  const site = (env.SITE_URL || DEFAULT_SITE).replace(/\/+$/, '');
  const base = normalizeBase(env.BASE_PATH ?? env.SITE_BASE ?? DEFAULT_BASE);
  return { site, base };
}
