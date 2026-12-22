import type { Tier } from '../scripts/progress';
import { ALL_PRACTICES } from './practices.mjs';

/** What each kind of access means, in plain words. */
export const TIER_INFO: Record<Tier, { name: string; what: string }> = {
  chat: { name: 'Copilot Chat', what: 'Use Chat if your work or school account can open it.' },
  cowork: { name: 'Copilot Cowork', what: 'Copilot Cowork on your own mailbox.' },
  studio: { name: 'Copilot Studio credits', what: 'Copilot Studio, with credits to test a helper.' },
  dev: { name: 'Developer tools', what: 'Developer tools on your own computer.' },
};

/** The least each path needs, per level. */
export const LEVEL_NEEDS: Record<number, { floor: Tier; ceiling: Tier }> = {
  50: { floor: 'chat', ceiling: 'cowork' },
  100: { floor: 'chat', ceiling: 'cowork' },
  200: { floor: 'studio', ceiling: 'studio' },
  300: { floor: 'studio', ceiling: 'dev' },
};

// Learn pages checked on Microsoft Learn. Chat: eligible work or school accounts need no Copilot licence.
const LEARN_CHAT = 'https://learn.microsoft.com/copilot/plan/microsoft-copilot-requirements#licensing-requirements';
const LEARN_STUDIO = 'https://learn.microsoft.com/microsoft-copilot-studio/requirements-licensing';

export type VerdictId = 'practice' | 'chat' | 'studio';

/** A verdict, not a list of licence names. No trial or checkout links. */
export const VERDICTS: { id: VerdictId; title: string; text: string; links: { text: string; href: string }[] }[] = [
  {
    id: 'practice',
    title: 'Practice now.',
    text: 'You need no account. Start with one made-up email.',
    links: [
      { text: 'Try one email', href: '/try-one/' },
      { text: 'Sort three emails', href: '/monday/' },
      { text: `See all ${ALL_PRACTICES.length} practices`, href: '/practice/' },
      { text: 'What Copilot Chat needs (Microsoft Learn)', href: LEARN_CHAT },
    ],
  },
  {
    id: 'chat',
    title: 'Chat works.',
    text: 'Levels 50 and 100 are open to you. For Level 200, ask your IT team to enable Copilot Studio.',
    links: [
      { text: 'Start Level 50', href: '/labs/level-50-see-it/' },
      { text: "Practise Level 200: borrow the approver's chair", href: '/practice/approver-chair/' },
      { text: 'Practise Level 300: fix a broken total', href: '/practice/broken-total/' },
      { text: 'What Copilot Studio needs (Microsoft Learn)', href: LEARN_STUDIO },
    ],
  },
  {
    id: 'studio',
    title: 'Ask your IT team.',
    text: 'Check that you can build in a practice space before using credits. Credits are units your workplace pays for.',
    links: [{ text: 'Start Level 200', href: '/labs/level-200-build-a-helper/' }],
  },
];

/** Which verdict fits. "Do not know" and "not said" both lead with practice. */
export function verdictFor(access: Tier[] | undefined, unsure: boolean): VerdictId {
  if (unsure || !access) return 'practice';
  return access.includes('studio') ? 'studio' : 'chat';
}
