/**
 * Count only the boxes this lab actually renders, not old keys in a backup.
 * `exercises` is a count (exercise-1 to exercise-n) or the exact tick ids that count.
 */
export function exerciseTicks(ticks, exercises) {
  const ids = Array.isArray(exercises) ? exercises : Array.from({ length: Math.max(0, exercises || 0) }, (_, i) => `exercise-${i + 1}`);
  return ids.filter((id) => ticks?.[id] === true).length;
}

/** The simulator saves the numbered emails, starting at 1. */
export function sortedEmails(items, inboxSize) {
  let count = 0;
  for (let i = 1; i <= inboxSize; i++) {
    if (items?.[i]?.done === true) count++;
  }
  return count;
}
