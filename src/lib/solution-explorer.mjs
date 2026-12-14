// The Solution Explorer's rules, with no screen code, so the page script and the unit tests share them.
// Everything here is practice: made-up solutions, made-up rooms and made-up result lines. It is not
// the product's screen and not the product's words. Same input, same answer: no AI decides a result.

/** Results are "passed" or "failed". A failed check must be fixed. There is no other kind of result. */
export const RESULT = { passed: 'passed', failed: 'failed' };

/** Current beats default. With neither, there is no value. */
export function effectiveValue(defaultValue, currentValue) {
  if (currentValue !== undefined && currentValue !== null && currentValue !== '') return { value: currentValue, from: 'current' };
  if (defaultValue !== undefined && defaultValue !== null && defaultValue !== '') return { value: defaultValue, from: 'default' };
  return { value: null, from: 'none' };
}

/**
 * The Power Platform CLI's prefix rule (command-line solution reference, read 2026-12-13):
 * 2 to 8 characters, letters and numbers only, starts with a letter, not "mscrm".
 * The maker form's own checks are TO VERIFY.
 */
export function prefixProblem(prefix) {
  const p = String(prefix ?? '');
  if (p.length < 2 || p.length > 8) return 'A prefix has 2 to 8 characters.';
  if (!/^[a-z0-9]+$/i.test(p)) return 'A prefix has letters and numbers only.';
  if (!/^[a-z]/i.test(p)) return 'A prefix starts with a letter.';
  if (/^mscrm/i.test(p)) return 'A prefix cannot start with mscrm.';
  return null;
}

/** 1 when a is higher, -1 when lower, 0 when the same. Four-part versions, like 1.0.0.3. */
export function compareVersions(a, b) {
  const pa = String(a).split('.').map(Number);
  const pb = String(b).split('.').map(Number);
  for (let i = 0; i < Math.max(pa.length, pb.length); i++) {
    const d = (pa[i] ?? 0) - (pb[i] ?? 0);
    if (d) return d > 0 ? 1 : -1;
  }
  return 0;
}

/**
 * What is wrong with a value for this note, or null. A number note needs a number, a Yes or No note
 * needs Yes or No, and a note with `mustBe` (a safety setting) must keep that value.
 */
export function valueProblem(variable, value) {
  const v = String(value ?? '').trim();
  if (variable.type === 'Decimal number' && !/^-?\d[\d,]*(?:\.\d+)?$/.test(v)) return `${variable.display} needs a number. "${v}" is not a number.`;
  if (variable.type === 'Two options' && !/^(?:yes|no)$/i.test(v)) return `${variable.display} needs Yes or No. "${v}" is neither.`;
  if (variable.mustBe && v.toLowerCase() !== variable.mustBe.toLowerCase()) return `${variable.display} is ${v}. ${variable.mustBeWhy}`;
  return null;
}

/**
 * A pretend import of a sample into its test room. It follows what a live run on the standard
 * harness showed (docs task-route proof, 2026-12-13): the import's connections step picks a key that
 * already exists in test for each connection reference, so you make the test keys before you import.
 * The variables step lists every variable, defaults filled in. Each workflow keeps the state it was
 * exported in (corrected by the second live run, E5). `carryDevValues` is the trap: adding a
 * part with its required parts pulled dev's current values back into the export, and the import
 * overwrote test's values with them.
 * Returns { ok, outcome, lines, effective }. Lines are practice words, not the product's log.
 */
export function simulateImport(sample, { bindings = {}, values = {}, carryDevValues = false } = {}) {
  const dev = sample.environments.find((e) => e.id === 'dev');
  const test = sample.environments.find((e) => e.id === 'test');
  const lines = [`Practice import of ${sample.file} into ${test.name}.`];
  const problems = [];
  const warnings = [];

  for (const ref of sample.references) {
    const key = bindings[ref.schema] ?? '';
    if (!key) {
      problems.push(`${ref.display} found no ${ref.connector} key in test, so it has no green check. ${ref.usedBy} cannot run. Make the key in test before you import.`);
    } else if (!test.keys.includes(key)) {
      problems.push(`${key} is not a key in ${test.name}. Keys never travel in the box.`);
    } else {
      lines.push(`${ref.display} picked ${key}. Green check.`);
      if (key === test.personalKey) warnings.push(`${ref.display} uses a personal key. It works, but it breaks if that person leaves.`);
    }
  }

  const effective = sample.variables.map((v) => {
    const carried = carryDevValues ? dev.values[v.schema] : undefined;
    const typed = String(values[v.schema] ?? '').trim();
    // The variables step shows the default filled in. Leaving it as it is sets no current value.
    const set = typed && typed !== String(v.default ?? '') ? typed : undefined;
    // A value the export carried in overwrites the value you set for test.
    const current = carried ?? set;
    const e = effectiveValue(v.default, current);
    return { schema: v.schema, display: v.display, default: v.default ?? null, current: current ?? null, value: e.value, from: carried !== undefined ? 'dev' : e.from };
  });

  sample.variables.forEach((v, i) => {
    const e = effective[i];
    if (e.value === null) {
      problems.push(`${e.display} has no value and no default. The first run that reads it fails.`);
      return;
    }
    if (e.from === 'dev') warnings.push(`${e.display} is now ${e.value}, dev's value. It rode along in the zip. The import showed it filled in, which is easy to click past. It overwrote test's value.`);
    else lines.push(`${e.display} is ${e.value} (from the ${e.from === 'current' ? 'value you set' : 'default'}).`);
    const bad = valueProblem(v, e.value);
    if (bad) problems.push(bad);
  });
  if (!problems.length) lines.push('Each workflow arrived in the state you exported it in. Export with triggers off, and check each one after import.');

  // A dev value in test is a failure too: the import "worked", but test now runs on dev settings.
  const devLeak = effective.some((e) => e.from === 'dev');
  const ok = problems.length === 0 && !devLeak;
  return { ok, outcome: ok ? RESULT.passed : RESULT.failed, lines: [...lines, ...warnings, ...problems], problems, warnings, effective };
}

/** Top wins. Returns the layer a person sees, and why. */
export function winningLayer(stack) {
  const top = stack[0];
  return { layer: top, why: top.kind === 'Unmanaged' ? 'An unmanaged layer sits on top of every managed one, so it wins.' : 'The top layer wins.' };
}

const has = (v) => typeof v === 'string' ? v.trim().length > 0 : !!v;
const NOT_MEANINGFUL = /\b(?:test|demo|copy|sample|temp)\b|\(\d+\)/i;
const DEFAULT_PUBLISHER = /^(?:defaultpublisher|cds default publisher|default publisher)/i;
const AUTO_PREFIX = /^cr[a-z0-9]{3}$/i;

/**
 * The 20 solution health checks (foundations-track F12), as deterministic rules on a sample export.
 * Each check reads only the export. `found` says what it saw; `fix` says what to do when it fails.
 */
export const GATE_CHECKS = [
  { id: 1, group: 'Ownership and names', title: 'A named owner for the helper, the environment and each connection', fix: 'Write a named owner next to each one.', test: (x) => has(x.owners?.helper) && has(x.owners?.environment) && has(x.owners?.connections), found: (x) => `Owners: ${x.owners?.helper || 'none'}; ${x.owners?.environment || 'none'}; ${x.owners?.connections || 'none'}.` },
  { id: 2, group: 'Ownership and names', title: 'Your own publisher, not the default, with a prefix you can explain', fix: 'Choose your own publisher before you make the parts. Parts keep their first prefix.', test: (x) => !DEFAULT_PUBLISHER.test(x.publisher?.name ?? '') && !DEFAULT_PUBLISHER.test(x.publisher?.display ?? '') && !AUTO_PREFIX.test(x.publisher?.prefix ?? '') && !prefixProblem(x.publisher?.prefix), found: (x) => `Publisher ${x.publisher?.display}, prefix ${x.publisher?.prefix}.` },
  { id: 3, group: 'Ownership and names', title: 'Meaningful display names, with no Test, Demo, Copy or (1)', fix: 'Rename the display names. Display names can change any time.', test: (x) => ![x.solution.display, ...x.components.map((c) => c.display)].some((n) => NOT_MEANINGFUL.test(n)), found: (x) => `${x.components.length + 1} display names read.` },
  { id: 4, group: 'Ownership and names', title: 'Solution name in PascalCase, and a four-part version that climbs', fix: 'Use a name like RequestDeskHelper and raise the version on every export.', test: (x) => /^[A-Z][A-Za-z0-9]*$/.test(x.solution.name) && /^\d+\.\d+\.\d+\.\d+$/.test(x.solution.version) && compareVersions(x.solution.version, x.solution.lastVersionInTest) > 0, found: (x) => `${x.solution.name}, version ${x.solution.version} (test has ${x.solution.lastVersionInTest}).` },
  { id: 5, group: 'What is in the box', title: 'Every part inside the solution, with nothing it needs left out', fix: 'Add every part the helper needs to the solution, then export again.', test: (x) => x.requiredObjectsAdded === true && x.missingDependencies.length === 0, found: (x) => (x.missingDependencies.length ? `Missing: ${x.missingDependencies.join(', ')}.` : 'No missing parts.') },
  { id: 6, group: 'What is in the box', title: 'One agent per solution, unless the agents are connected on purpose (team rule)', fix: 'Split the agents into their own solutions, or connect them on purpose.', test: (x) => x.components.filter((c) => c.kind === 'Agent').length <= 1 || x.connectedAgents === true, found: (x) => `${x.components.filter((c) => c.kind === 'Agent').length} agent(s).` },
  { id: 7, group: 'What is in the box', title: 'Every part the helper needs is in your own solution, not only in the Default Solution', fix: 'Add the part to your solution. Seeing it in the Default Solution as well is normal.', test: (x) => x.dependencies.every((d) => d.inSolution), found: (x) => `${x.dependencies.filter((d) => d.inSolution).length} of ${x.dependencies.length} parts are in the solution.` },
  { id: 8, group: 'Keys and settings', title: 'Every connector step uses a connection reference from this solution', fix: 'Point the step at your own named reference. Remove the one you do not use.', test: (x) => x.steps.every((s) => x.components.some((c) => c.kind === 'Connection reference' && c.schema === s.reference)), found: (x) => x.steps.map((s) => `${s.step}: ${s.reference}`).join('; ') + '.' },
  { id: 9, group: 'Keys and settings', title: 'No connection ids, dev current values or secrets in the export', fix: 'Remove the current value from the solution, then export again.', test: (x) => !x.carried.connectionIds.length && !x.carried.currentValues.length && !x.carried.secrets.length, found: (x) => (x.carried.currentValues.length ? `Current values carried: ${x.carried.currentValues.join(', ')}.` : 'Nothing extra carried.') },
  { id: 10, group: 'Keys and settings', title: 'A variable for every address, limit and location. Secrets only as the Secret type, kept in Azure Key Vault.', fix: 'Add an environment variable for the setting. Keep secrets in a Secret type backed by Azure Key Vault.', test: (x) => x.settings.every((s) => x.components.some((c) => c.kind === 'Environment variable' && c.schema === s.variable)) && !x.secretInText, found: (x) => `${x.settings.length} settings, each with a variable.` },
  { id: 11, group: 'Keys and settings', title: 'No addresses, emails or ids typed straight into a workflow or agent', fix: 'Read the value from its environment variable instead.', test: (x) => x.hardCoded.length === 0, found: (x) => (x.hardCoded.length ? x.hardCoded.map((h) => `${h.value} typed into ${h.where}`).join('; ') + '.' : 'Nothing typed in.') },
  { id: 12, group: 'Safety', title: 'A person approves on every path that sends or changes data', fix: 'Add an approval step before the change. Drafts first.', test: (x) => x.personApproves === true, found: (x) => (x.personApproves ? 'A person approves big requests.' : 'No approval step.') },
  { id: 13, group: 'Safety', title: 'All connectors in one data policy group in every room. No HTTP or custom connectors (team rule).', fix: 'Ask for the data policy first. Keep every connector in one group.', test: (x) => x.dataPolicy.oneGroupInEveryTarget && !x.dataPolicy.http && !x.dataPolicy.customConnector, found: (x) => (x.dataPolicy.oneGroupInEveryTarget ? 'One group in dev, test and production.' : 'Groups differ between rooms.') },
  { id: 14, group: 'Safety', title: 'Sign-in with a Microsoft work account for an internal helper', fix: 'Turn on Microsoft sign-in. No anonymous chat for internal helpers.', test: (x) => x.signIn === 'microsoft', found: (x) => `Sign-in: ${x.signIn === 'microsoft' ? 'Microsoft work account' : 'none'}.` },
  { id: 15, group: 'Safety', title: 'Shared with a security group, editors named, tested as a normal user', fix: 'Share with a group. Name each editor. Test as a normal user.', test: (x) => x.sharing.securityGroup && x.sharing.editorsNamed && x.sharing.testedAsUser, found: () => 'Group, named editors, normal-user test.' },
  { id: 16, group: 'Release and run', title: 'Solution checker run, with no findings at any level (team rule). In a Managed Environment, an admin can make the platform block critical findings.', fix: 'Run the checker on export and fix every finding.', test: (x) => x.checker.ran && x.checker.findings === 0, found: (x) => (x.checker.ran ? `${x.checker.findings} finding(s).` : 'Not run.') },
  { id: 17, group: 'Release and run', title: 'Managed in test and production. The same tested file moves on. Last good kept.', fix: 'Ship managed only. Promote the same file. Keep the last good source and file.', test: (x) => x.release.managedInTargets && x.release.sameArtifact && x.release.lastGoodKept, found: (x) => (x.solution.managed ? 'Exported as managed.' : 'Exported as unmanaged.') },
  { id: 18, group: 'Release and run', title: 'A post-import checklist done: sign-in, channels, sharing, keys, publish', fix: 'Walk the post-import checklist after each import.', test: (x) => x.postImportChecklist === true, found: (x) => (x.postImportChecklist ? 'Checklist done.' : 'No checklist.') },
  { id: 19, group: 'Release and run', title: 'Credits set aside, a per-agent limit, and someone reads the usage', fix: 'Ask for credits, set a limit, and name who reads the usage page.', test: (x) => x.credits.allocated && x.credits.agentLimit && has(x.credits.reader), found: (x) => `Usage read by ${x.credits.reader || 'nobody'}.` },
  { id: 20, group: 'Release and run', title: 'A stop switch tested once, and a run book that says who stops it', fix: 'Test the stop switch once. Write who stops it and who is told.', test: (x) => x.stop.switchTested && x.stop.runbook, found: (x) => (x.stop.switchTested ? 'Stop switch tested.' : 'Never tested.') },
];

export const GATE_GROUPS = [...new Set(GATE_CHECKS.map((c) => c.group))];

/**
 * Runs every check. Any failed check means "not ready": a person cannot approve it yet.
 * Fails closed: a check that cannot read its field counts as failed.
 */
export function runGate(exp) {
  const results = GATE_CHECKS.map((c) => {
    let ok = false;
    let found = '';
    try {
      ok = c.test(exp) === true;
      found = c.found(exp);
    } catch {
      ok = false;
      found = 'Could not read this part of the export.';
    }
    return { id: c.id, group: c.group, title: c.title, status: ok ? RESULT.passed : RESULT.failed, found, fix: c.fix };
  });
  const failed = results.filter((r) => r.status === RESULT.failed);
  return {
    results,
    passed: results.length - failed.length,
    failed: failed.length,
    ready: failed.length === 0,
    verdict: failed.length
      ? `Not ready. ${failed.length} ${failed.length === 1 ? 'check' : 'checks'} failed. Each one must be fixed before a person can approve.`
      : `All ${results.length} checks passed. A person can now approve. No answer means no release.`,
  };
}

/** Applies the chosen fix options (by check id) to a copy of the export. Wrong options change nothing. */
export function applyFixes(exp, fixes, chosen) {
  let next = structuredClone(exp);
  for (const [checkId, optionIndex] of Object.entries(chosen)) {
    const option = fixes[checkId]?.options?.[optionIndex];
    if (option?.right && option.patch) next = option.patch(next);
  }
  return next;
}
