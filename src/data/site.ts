import { execSync } from 'node:child_process';

// One place for repository facts used by "Report this step" links.
export const REPO_URL = process.env.REPO_URL ?? 'https://github.com/trydolab/trydolab.github.io';

function sha() {
  if (process.env.GITHUB_SHA) return process.env.GITHUB_SHA.slice(0, 7);
  try {
    return execSync('git rev-parse --short HEAD', { stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim();
  } catch {
    return 'unknown';
  }
}
export const COMMIT = sha();

// Freshness thresholds in days (see docs/MAINTAINING.md). Over RED blocks a release.
export const FRESH_GREEN_DAYS = 45;
export const FRESH_RED_DAYS = 90;

export function reportStepUrl(opts: { slug: string; stepId: string; pageUrl: string; lastVerified: string }) {
  const q = new URLSearchParams({
    template: 'step-broken.yml',
    title: `[${opts.slug}] ${opts.stepId} is broken`,
    labels: `bug,lab:${opts.slug}`,
    lab: opts.slug,
    step: opts.stepId,
    page: opts.pageUrl,
    verified: opts.lastVerified,
    commit: COMMIT,
  });
  return `${REPO_URL}/issues/new?${q.toString()}`;
}
