// The exact words on a certificate, its share card and its share text.
// Each kind says only what the learner really did. Pure, so the unit tests can read it.

/** @typedef {'quiz' | 'exercises' | 'inbox'} CertKind */

/**
 * @param {{ kind: CertKind, playful?: boolean, first?: string, what: string, levelLine?: string }} i
 *   what: the lab title, or the inbox line. levelLine: "Level 50: See it", when there is a level.
 */
export function certWords({ kind, playful = false, first = '', what, levelLine }) {
  const name = levelLine ?? what;
  const plain = {
    quiz: {
      title: 'Practice quiz passed',
      did: 'passed the practice quiz for',
      head: first ? `${first} passed the quiz` : 'Quiz passed',
      share: `I passed the practice quiz for ${name} in Bright Bikes Labs.`,
      means: 'The quiz checks what I learned. It does not show I did every exercise.',
    },
    exercises: {
      title: 'Practice lab done',
      did: 'passed the quiz and ticked every exercise in',
      head: first ? `${first} passed the quiz and ticked the exercises` : 'Quiz passed; exercises self-checked',
      share: `I passed the practice quiz and ticked every exercise in ${name} in Bright Bikes Labs.`,
      means: 'I ticked each exercise myself. Nobody checked my work.',
    },
    inbox: {
      title: 'Practice inbox sorted',
      did: 'sorted the Bright Bikes practice inbox',
      head: first ? `${first} sorted the inbox` : 'Inbox sorted',
      share: 'I sorted the Bright Bikes practice inbox by hand.',
      means: `That is ${what}.`,
    },
  }[kind];
  return {
    ...plain,
    title: playful ? 'Certificate of cleverness' : plain.title,
    anon: playful ? 'A clever learner' : 'A Bright Bikes learner',
    alt: kind === 'inbox' ? 'Practice inbox certificate' : kind === 'quiz' ? 'Practice quiz certificate' : 'Practice lab certificate',
  };
}
