// Retrieval steps that work on an agent you made in an earlier step (integration critic, navigation round, 21 Dec 2026).
// Their "You need" lines used to say "Nothing to build or set up first", which was wrong for these three.
// `from` lists the steps that make a suitable agent, in path order. Revert: delete this file and its two uses.
export const PRIOR_AGENT = {
  'agent-builder-instructions': { what: 'The handbook agent you made in', from: ['agent-builder-ground-in-files'] },
  'agent-builder-test-answers': { what: 'An Agent Builder agent you made in', from: ['agent-builder-web-research', 'agent-builder-ground-in-files'] },
  'agent-builder-share': { what: 'An Agent Builder agent you made in', from: ['agent-builder-web-research', 'agent-builder-ground-in-files'] },
};

/** The plain words after the links. These steps still need no environment, solution or publisher. */
export const PRIOR_AGENT_TAIL = 'No Power Platform setup.';
