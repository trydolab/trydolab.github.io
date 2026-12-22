import assert from 'node:assert/strict';
import test from 'node:test';
import { modules } from '../../../src/data/modules/index.ts';
import { platformNames, searchTerms } from '../../../src/lib/module-catalogue.ts';
import terms from '../terms.json' with { type: 'json' };

test('every module has a single address, a known product and an optional next step', () => {
  assert.equal(new Set(modules.map((m) => m.slug)).size, modules.length);
  assert.deepEqual(new Set(modules.map((m) => m.platform)), new Set(platformNames));
  for (const m of modules) {
    assert.match(m.slug, /^[a-z0-9]+(?:-[a-z0-9]+)*$/);
    assert.ok(m.minutes > 0 && m.exercises.length && m.topics.length && m.sources.length, m.slug);
    assert.match(m.next.href, /^\/[a-z0-9-]+\//, m.slug);
    assert.notEqual(m.next.href, `/modules/${m.slug}/`);
    for (const source of m.sources) assert.equal(new URL(source.href).protocol, 'https:', m.slug);
  }
});

test('each exercise is solvable with its own controls and has guidance for a retry', () => {
  for (const m of modules) {
    for (const e of m.exercises) {
      const id = `${m.slug}: ${e.title}`;
      assert.ok(e.steps.length >= 3 && e.steps.length <= 5, id);
      assert.ok(e.evidence.length && e.hint && e.why && e.takeaway, id);
      const task = e.task;
      if (task.kind === 'build') {
        assert.ok(task.fields.length, id);
        for (const f of task.fields) {
          assert.ok(f.answer && f.answer === f.answer.trim() && f.clue, id);
          if (f.kind !== 'number') assert.ok(f.options.length > 1 && f.options.includes(f.answer), id);
        }
      } else if (task.kind === 'keep') {
        assert.ok(task.rows.some((r) => r.keep) && task.rows.some((r) => !r.keep), id);
        assert.ok(task.rows.every((r) => r.clue), id);
      } else {
        assert.deepEqual(task.steps.map((s) => s.position).sort((a, b) => a - b), task.steps.map((_, i) => i + 1), id);
        assert.ok(task.steps.length > 1 && task.steps.every((s) => s.clue), id);
      }
    }
  }
});

test('an older harness query still finds Studio without relabelling it as a coding assistant', () => {
  const name = terms.find((t) => t.id === 'github-copilot-harness').pattern;
  const studio = modules.find((m) => m.slug === 'studio-routing-models');
  assert.equal(studio.platform, 'Copilot Studio');
  assert.ok(searchTerms(studio).includes(name.toLowerCase()));
});

test('both previous toolkit names find the current kit without appearing as topics', () => {
  const module = modules.find((m) => m.topics.includes('Copilot Agent Kit'));
  for (const name of ['Copilot Studio Kit', 'Power CAT Copilot Studio Kit']) {
    assert.ok(searchTerms(module).includes(name.toLowerCase()));
    assert.ok(!module.topics.includes(name));
  }
});
