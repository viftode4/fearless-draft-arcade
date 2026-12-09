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
