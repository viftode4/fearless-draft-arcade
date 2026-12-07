import test from 'node:test';
import assert from 'node:assert/strict';
import { rel, newRun, deal, pick, OPERATIVES, LOCK_ROUNDS, roundTime, TYPES } from '../src/logic.js';

test('counter relation is antisymmetric and balanced', () => {
  for (let a = 0; a < 5; a++) {
    let strong = 0, weak = 0;
    for (let b = 0; b < 5; b++) {
      assert.equal(rel(a, b) + rel(b, a), 0);
      if (rel(a, b) > 0) strong++; if (rel(a, b) < 0) weak++;
    }
    assert.equal(strong, 2); assert.equal(weak, 2);
  }
});
test('every deal offers a strong answer', () => {
  for (let seed = 1; seed < 400; seed++) {
    const run = newRun(seed);
    for (let i = 0; i < 25; i++) {
      deal(run);
      assert.equal(run.hand.length, 5);
      assert.ok(run.hand.some(o => run.threats.reduce((s, t) => s + rel(o.type, t), 0) > 0), `seed ${seed} round ${i}`);
      pick(run, 0, 0.5);
    }
  }
});
test('fearless lock removes a picked operative for LOCK_ROUNDS', () => {
  const run = newRun(7); deal(run);
  const id = run.hand[0].id; pick(run, 0, 0.5);
  for (let i = 0; i < LOCK_ROUNDS; i++) { deal(run); assert.ok(!run.hand.some(o => o.id === id), 'locked at ' + i); pick(run, 1, 0.5); }
});
test('timeout and wrong picks reset combo', () => {
  const run = newRun(3); deal(run);
  run.combo = 4; const r = pick(run, -1); assert.equal(run.combo, 0); assert.ok(r.pts < 0);
});
test('data sanity', () => { assert.equal(OPERATIVES.length, 15); assert.equal(TYPES.length, 5); assert.ok(roundTime(100) >= 1.6); });
