// The one storage name for the learning path you last moved along. Listed on the privacy page.
// It is written only when you start or continue a path from its path page, or move along it from a lab.
// Practice pages, tools and the home page never write it.
export const JOURNEY_KEY = 'copilot-skills-labs:journey:v1';

export function rememberJourney(id: string): void {
  try {
    localStorage.setItem(JOURNEY_KEY, id);
  } catch {
    /* Storage can be off. The address still keeps the path. */
  }
}

export function rememberedJourney(): string | null {
  try {
    return localStorage.getItem(JOURNEY_KEY);
  } catch {
    return null;
  }
}