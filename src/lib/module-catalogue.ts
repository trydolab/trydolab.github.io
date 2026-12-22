import type { LearningModule } from '../data/modules/types';
import { tagId } from './feedback.mjs';
import terms from '../../scripts/audit/terms.json' with { type: 'json' };

export const platformNames = [
  'Copilot Studio', 'Agent Builder', 'Microsoft 365 Copilot', 'Copilot Cowork',
  'Power Platform', 'Copilot Code', 'GitHub Copilot', 'Microsoft Azure',
  'Microsoft Fabric', 'Microsoft Agent 365', 'SharePoint', 'Dataverse',
];

export const platformAnchor = (name: string) => `platform-${tagId(name)}`;
export const routeFamily = (name: string) => {
  if (['Microsoft 365 Copilot', 'Agent Builder', 'Copilot Cowork'].includes(name)) return 'm365';
  if (['Copilot Studio', 'Power Platform'].includes(name)) return 'studio';
};

const aliases: Record<string, string[]> = {
  'Microsoft 365 Copilot': ['M365 Copilot'],
  'Microsoft Agent 365': ['Agent 365'],
  'Microsoft Fabric': ['Fabric'],
  'Microsoft Azure': ['Azure'],
  'Copilot Cowork': ['Cowork'],
};

// A secondary product must be taught (tagged), not just mentioned in the story.
export function platformsFor(m: LearningModule) {
  return platformNames.filter((name) => name === m.platform || m.topics.some((topic) =>
    [name, ...(aliases[name] ?? [])].some((label) => new RegExp(`\\b${label}\\b`, 'i').test(topic))));
}

export function searchTerms(m: LearningModule) {
  const text = [m.platform, m.title, m.outcome, ...m.topics, ...m.exercises.map((e) => e.title)].join(' ');
  const extra = platformsFor(m).flatMap((name) => aliases[name] ?? []);
  if (m.slug === 'builder-web-tutor') extra.push('Copilot Studio Lite');
  if (m.slug === 'model-trial') extra.push('Azure AI Foundry');
  if (/Microsoft Copilot harness/i.test(text)) extra.push(terms.find((t) => t.id === 'github-copilot-harness')!.pattern);
  if (/Copilot Agent Kit/i.test(text)) extra.push('Power CAT Copilot Studio Kit');
  return [text, ...extra].join(' ').toLowerCase();
}
