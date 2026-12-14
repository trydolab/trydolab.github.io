// Pilot card numbers. Pure, so the unit tests and the progress page can share them.
// Time back only counts when the helper is right at least 9 of 10 times and is faster.

/** @param {number} min */
export const WEEK_MINUTES = 7 * 24 * 60;

export function minutesText(min) {
  const m = Math.round(min);
  if (m >= WEEK_MINUTES) return 'More than a whole week';
  if (m < 60) return `${m} min`;
  const h = Math.floor(m / 60);
  const r = m % 60;
  return r ? `${h} h ${r} min` : `${h} h`;
}

/** Read a typed number. Blank, negative or not a number gives undefined. */
export function num(s) {
  const n = Number(s);
  return s !== undefined && s !== null && s !== '' && Number.isFinite(n) && n >= 0 ? n : undefined;
}

function wholeNumber(s, min, max) {
  const n = num(s);
  return n !== undefined && Number.isInteger(n) && n >= min && n <= max ? n : undefined;
}

/**
 * Go needs the numbers and both safety rules. A safety rule only counts once the learner says they tested it.
 * @param {{ hand?: number, helper?: number, right?: number, week?: number, real?: boolean, person?: boolean, traps?: boolean }} x
 */
export function pilotNumbers(x) {
  const measured = x.hand !== undefined && x.helper !== undefined;
  const rightOk = x.right !== undefined && x.right >= 9;
  const faster = measured && x.helper < x.hand;
  const safe = !!x.person && !!x.traps;
  let saved;
  let note;
  let minutes;
  if (!measured || x.week === undefined) {
    saved = 'Not measured yet';
    note = 'Time both ways and add emails a week.';
  } else if (x.right === undefined) {
    saved = 'Not checked yet';
    note = 'Count right answers first. Fast but wrong does not count.';
  } else if (!rightOk) {
    saved = 'Does not count';
    note = `Only ${x.right} of 10 right. Fast but wrong does not count.`;
  } else if (!faster) {
    saved = 'None';
    note = 'The helper is not faster here. That is a fine answer too.';
  } else {
    minutes = ((x.hand - x.helper) * x.week) / 60;
    saved = minutesText(minutes);
    note =
      minutes >= WEEK_MINUTES
        ? 'A week is not that long. Check your numbers.'
        : x.real
          ? 'time back a week, as a rough estimate. You said these are real pilot numbers.'
          : 'time back a week. Practice numbers only.';
  }
  let suggest = '';
  if (measured && x.right !== undefined) {
    if (!rightOk || !faster) suggest = 'later';
    else if (minutes !== undefined && minutes < WEEK_MINUTES) suggest = safe ? 'go' : 'safety';
  }
  return { saved, note, rightOk, faster, measured, safe, suggest, minutes };
}

/** Go is only allowed when the numbers and both tested safety rules agree. */
export function callAllowed(call, r) {
  return call !== 'go' || r.suggest === 'go';
}

/**
 * Limited capacity estimate from matched rows. Every row stays in, right or wrong.
 * A wrong row's helper minutes must already include finishing it by hand.
 * @param {{ hand: number, helper: number, right?: boolean }[]} rows
 */
export function capacityEstimate(rows) {
  const n = rows.length;
  const hand = rows.reduce((s, r) => s + r.hand, 0);
  const helper = rows.reduce((s, r) => s + r.helper, 0);
  const wrong = rows.filter((r) => r.right === false).length;
  const perTask = n ? (hand - helper) / n : undefined;
  return { n, hand, helper, wrong, perTask, costsTime: perTask !== undefined && perTask < 0 };
}

/** Turn the saved pilot form answers into numbers. */
export function pilotFromSaved(v = {}) {
  const x = {
    hand: wholeNumber(v.hand, 1, 3600),
    helper: wholeNumber(v.helper, 1, 3600),
    right: wholeNumber(v.right, 0, 10),
    week: wholeNumber(v.week, 1, 100000),
    real: v.real === 'on',
    person: v.person === 'on',
    traps: v.traps === 'on',
  };
  return x;
}
