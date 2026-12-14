// Shared facts for the two skill tools. One place, so a slug or a fact changes once.

/**
 * The Cowork skills lab. The pages look the lab up at build time.
 * If it is missing, the build fails, so no page promises a lab that is not there.
 */
export const SKILLS_LAB_SLUG = 'level-100-learn-create-use-skills';

/** Find the skills lab: the set slug first, then any lab whose slug names a skill. */
export function findSkillsLab(labs = []) {
  const data = labs.map((l) => l?.data ?? l).filter((l) => l && typeof l.slug === 'string');
  return data.find((l) => l.slug === SKILLS_LAB_SLUG) ?? data.find((l) => /(^|-)skills?(-|$)/.test(l.slug) && !l.placeholder) ?? null;
}

const USE = 'https://learn.microsoft.com/copilot/cowork/use-cowork#cowork-skills';
const CUSTOMIZE = 'https://learn.microsoft.com/copilot/cowork/cowork-customize';
const APPROACH = 'https://learn.microsoft.com/copilot/cowork/guidance/choose-implementation-approach';
const FORMAT = 'https://learn.microsoft.com/copilot/cowork/cowork-plugin-development#skillmd-frontmatter-fields';

/**
 * "What is a skill and where does it live?" Every line is checked on Microsoft Learn (last on 2026-12-13).
 * No screen labels, so none are invented.
 */
export const SKILL_FACTS = [
  { id: 'what', head: 'What it is', text: 'Think of a skill as a recipe for a job you repeat. Cowork comes with skills. Save your own steps in a text file named SKILL.md.', source: USE },
  { id: 'parts', head: 'What is inside', text: 'The file has a short name, a description and the steps.', source: USE },
  { id: 'when', head: 'How Cowork picks it', text: 'Cowork reads the description to decide when to use the skill. So the description must say when.', source: CUSTOMIZE },
  { id: 'where', head: 'Where it lives', text: 'Your own skills are saved in your OneDrive, in Documents, then Cowork, then skills. Each skill has its own folder.', source: USE },
  { id: 'who', head: 'Who sees it', text: 'Keep a skill you create private, or choose who to share it with.', source: CUSTOMIZE },
  { id: 'access', head: 'What it cannot do', text: 'A skill guides what Cowork does. It does not give Cowork new access.', source: APPROACH },
  { id: 'test', head: 'How to try it', text: 'Try a new skill in a new conversation.', source: CUSTOMIZE },
  { id: 'trust', head: 'Stay safe', text: 'A skill tells the AI what to do. Only add skills from people you trust.', source: CUSTOMIZE },
];

/**
 * Limits. The count (50 custom skills) and the 1 MB file size are from "Use Cowork, Cowork skills" (USE,
 * page dated 2026-11-25). The name and description targets are from the packaged skill format (FORMAT).
 */
export const SKILL_FACTS_CHECKED = '2026-12-13';
export const SKILL_COUNT_LIMIT = { max: 50, source: USE, checked: SKILL_FACTS_CHECKED };
export const SKILL_LIMITS_TEXT = `Cowork keeps up to ${SKILL_COUNT_LIMIT.max} custom skills. A single skill file can be up to 1 MB. This starter limits names to 64 characters and descriptions to 1,024 characters.`;
export const SKILL_LIMITS_SOURCE = FORMAT;

/** Every sentence above, for the plain-language audit. */
export const SKILL_FACTS_TEXT = [...SKILL_FACTS.flatMap((f) => [f.head, f.text]), SKILL_LIMITS_TEXT].join('\n');
