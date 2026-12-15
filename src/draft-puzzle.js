import { newRun, OPERATIVES, pick, rel } from './logic.js';

// A fixed, untimed draft. Each pick locks for the remainder of this six-round match.
export const ROSTER = [1, 3, 6, 8, 11, 13];
export const THREATS = [[3], [3], [3, 4], [4, 4], [2, 1], [4, 3]];
export const TARGET = 1850;

export function matchup(id, threats) {
  return threats.reduce((net, threat) => net + rel(OPERATIVES[id].type, threat), 0);
}

export function replayDraft(picks) {
  const run = newRun(1);
  for (const id of picks) {
    if (run.round >= THREATS.length || !ROSTER.includes(id) || run.locked[id] > run.round) {
      throw new RangeError('Illegal draft pick');
    }
    run.hand = [OPERATIVES[id]];
    run.threats = THREATS[run.round];
    pick(run, 0, 1);
  }
  return run;
}

// Cache the best attainable score below each ordered prefix of the 720 drafts.
const ceilings = new Map();
export function bestFinish(picks) {
  const key = picks.join(',');
  if (!ceilings.has(key)) {
    const next = ROSTER.filter(id => !picks.includes(id));
    const score = next.length
      ? Math.max(...next.map(id => bestFinish([...picks, id])))
      : replayDraft(picks).score;
    ceilings.set(key, score);
  }
  return ceilings.get(key);
}

export function turningPoint(picks) {
  for (let i = 0; i < picks.length; i++) {
    const ceiling = bestFinish(picks.slice(0, i + 1));
    if (ceiling < TARGET) return { index: i, ceiling };
  }
  return null;
}

// Mixed-radix rank in roster order. Offset by 100 so every code has three digits.
export function draftCode(picks) {
  if (picks.length !== ROSTER.length) throw new RangeError('Incomplete draft');
  const remaining = [...ROSTER];
  let rank = 0;
  for (const id of picks) {
    const index = remaining.indexOf(id);
    if (index < 0) throw new RangeError('Illegal draft pick');
    rank = rank * remaining.length + index;
    remaining.splice(index, 1);
  }
  return String(rank + 100);
}

export function readDraft(code) {
  if (typeof code !== 'string' || !/^[1-8][0-9]{2}$/.test(code)) throw new RangeError('Invalid code');
  let rank = Number(code) - 100;
  const digits = [];
  for (let base = 1; base <= ROSTER.length; base++) {
    digits.unshift(rank % base);
    rank = Math.floor(rank / base);
  }
  if (rank) throw new RangeError('Invalid code');
  const remaining = [...ROSTER];
  return digits.map(index => remaining.splice(index, 1)[0]);
}
