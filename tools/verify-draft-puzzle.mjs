import assert from 'node:assert/strict';
import { OPERATIVES } from '../src/logic.js';
import { ROSTER, THREATS, TARGET, matchup, replayDraft, turningPoint } from '../src/draft-puzzle.js';

function* permutations(ids, picks = []) {
  if (ids.length === 0) yield picks;
  for (const id of ids) {
    yield* permutations(ids.filter(remaining => remaining !== id), [...picks, id]);
  }
}

const openings = Object.fromEntries(ROSTER.map(id => [id, { best: -Infinity, draft: null, lines: 0 }]));
for (const draft of permutations(ROSTER)) {
  const result = openings[draft[0]];
  const { score } = replayDraft(draft);
  result.lines++;
  if (score > result.best) Object.assign(result, { best: score, draft });
}

// Independent reference: the first mismatch with every perfect line.
const drafts = [...permutations(ROSTER)].map(ids => ({ ids, score: replayDraft(ids).score }));
const perfect = drafts.filter(d => d.score === TARGET);
for (const { ids } of drafts) {
  const miss = turningPoint(ids);
  let candidates = drafts;
  for (let i = 0; i < ids.length; i++) {
    candidates = candidates.filter(d => d.ids[i] === ids[i]);
    if (candidates.some(d => perfect.includes(d))) continue;
    assert.deepEqual(miss, { index: i, ceiling: Math.max(...candidates.map(d => d.score)) });
    break;
  }
  if (replayDraft(ids).score === TARGET) assert.equal(miss, null);
}
console.log(perfect.length, 'perfect drafts. Verified retry points for all', drafts.length);

const name = id => OPERATIVES[id].name;
const rows = ROSTER.map(id => ({
  opening: name(id),
  net: matchup(id, THREATS[0]),
  maxScore: openings[id].best,
  drafts: openings[id].lines,
  bestLine: openings[id].draft.map(name).join(' → '),
})).sort((a, b) => b.maxScore - a.maxScore);

assert.equal(rows.reduce((sum, row) => sum + row.drafts, 0), 720);
assert.equal(rows[0].maxScore, TARGET);
assert.equal(rows[0].net, -1);
assert.ok(rows[1].maxScore < TARGET);
assert.equal(Math.max(...rows.filter(row => row.net > 0).map(row => row.maxScore)), 1685);
console.table(rows);
