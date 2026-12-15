import test from 'node:test';
import assert from 'node:assert/strict';
import { ROSTER, draftCode, readDraft, replayDraft } from '../src/draft-puzzle.js';

test('each of 720 codes recovers one legal draft', () => {
  for (let n = 100; n <= 819; n++) {
    const picks = readDraft(String(n));
    assert.equal(replayDraft(picks).round, 6);
    assert.equal(draftCode(picks), String(n));
  }
  assert.deepEqual(readDraft('100'), ROSTER);
  assert.deepEqual(readDraft('819'), [...ROSTER].reverse());
});

test('reject invalid rivals and unfinished runs', () => {
  for (const code of ['099', '820', '1234', ' 12', '1e2', 'abc', null]) {
    assert.throws(() => readDraft(code), RangeError);
  }
  assert.throws(() => draftCode([]), RangeError);
  assert.throws(() => draftCode(Array(6).fill(1)), RangeError);
});
