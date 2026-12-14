// A placeholder picture's alt says what a real capture will show: "Placeholder picture. A real capture shows X."
// (also "The real picture will show X", "A real lab circles X" and others). Notes a learner reads keep only
// "It will show X." (parity critic fix 3: 103 notes read "It will show Placeholder picture").
const PLACE = /^Placeholder picture\.\s*(?:(?:a|the) real (?:capture|lab|mission|one|picture)\s+(?:will\s+)?(show|circle)s?\s+)?/i;

/** True when the alt text is a placeholder's ("Placeholder picture. ..."). */
export const isPlaceholderAlt = (alt) => /^Placeholder picture/.test(alt);

/** "Placeholder picture. A real capture shows the agent list." -> "It will show the agent list." */
export function willShow(alt) {
  const verb = (PLACE.exec(alt)?.[1] ?? 'show').toLowerCase();
  return `It will ${verb} ${alt.replace(PLACE, '').replace(/\.$/, '')}.`;
}
