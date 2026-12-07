// Pure game rules for FEARLESS. No DOM, so it runs under node --test.
export const TYPES = [
  { id: 0, name: 'BULWARK', color: '#2dd4ff', shape: 'square' },
  { id: 1, name: 'RAZOR',   color: '#ff4d6d', shape: 'triangle' },
  { id: 2, name: 'HEX',     color: '#b57bff', shape: 'diamond' },
  { id: 3, name: 'LANCE',   color: '#ffd23f', shape: 'circle' },
  { id: 4, name: 'WARDEN',  color: '#3ddc97', shape: 'hex' },
];
const NAMES = [
  ['Rampart', 'Keystone', 'Anvil'], ['Sliver', 'Knifewind', 'Ember'], ['Murmur', 'Sigil', 'Veil'],
  ['Pinpoint', 'Longshot', 'Tracer'], ['Lattice', 'Sentry', 'Mooring']];
export const OPERATIVES = NAMES.flatMap((ns, t) => ns.map((name, v) => ({ id: t * 3 + v, type: t, name })));

// Type t is strong against t+1 and t+2 (mod 5) and weak against t-1 and t-2.
export function rel(pick, threat) {
  const d = (threat - pick + 5) % 5;
  if (d === 0) return 0;
  return d <= 2 ? 1 : -1;
}

// Small seeded PRNG so a daily seed gives everyone the same run.
export function rng(seed) {
  let s = seed >>> 0 || 1;
  return () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; };
}

export const LOCK_ROUNDS = 6; // Fearless rule: a picked operative is locked for 6 rounds
export const START_TIME = 45;

export function newRun(seed = Date.now()) {
  return { rand: rng(seed), round: 0, score: 0, combo: 0, best: 0, clock: START_TIME,
    locked: {}, perfect: 0, over: false, hand: [], threats: [], log: [] };
}

export function roundTime(round) { return Math.max(1.6, 4.2 - round * 0.09); }
export function threatCount(round) { return round >= 10 ? 2 : 1; }

export function deal(run) {
  const r = run.rand;
  const pool = OPERATIVES.filter(o => !(run.locked[o.id] > run.round));
  const hand = [];
  while (hand.length < 5 && pool.length) hand.push(pool.splice(Math.floor(r() * pool.length), 1)[0]);
  // Threats are drawn after the hand from what one hand card beats, so every round is winnable.
  const ans = hand[Math.floor(r() * hand.length)];
  const beaten = [0, 1, 2, 3, 4].filter(t => rel(ans.type, t) > 0);
  const ok = [0, 1, 2, 3, 4].filter(t => rel(ans.type, t) >= 0);
  const n = threatCount(run.round);
  run.threats = [beaten[Math.floor(r() * beaten.length)]];
  while (run.threats.length < n) run.threats.push(ok[Math.floor(r() * ok.length)]);
  run.threats.sort(() => r() - 0.5);
  run.hand = hand;
  run.dealtAt = run.round;
  return run;
}

// pickIndex: 0..4, or -1 for timeout.
export function pick(run, pickIndex, timeLeftFrac = 0.5) {
  const threats = run.threats;
  let net = 0;
  let o = null;
  if (pickIndex >= 0 && run.hand[pickIndex]) {
    o = run.hand[pickIndex];
    for (const t of threats) net += rel(o.type, t);
    run.locked[o.id] = run.round + LOCK_ROUNDS + 1;
  } else net = -threats.length;
  let pts = 0;
  if (net > 0) {
    run.combo += 1;
    pts = Math.round((100 * net + 60 * timeLeftFrac) * Math.min(1 + 0.25 * (run.combo - 1), 3));
    run.clock += net >= threats.length ? 0.35 : 0.1;
    if (net >= threats.length) run.perfect += 1;
  } else if (net === 0) { pts = 10; }
  else { run.combo = 0; pts = -40; run.clock -= 3; }
  run.clock -= 0.012 * run.round; // tempo tax: the run always ends, even for a perfect player
  run.score = Math.max(0, run.score + pts);
  run.best = Math.max(run.best, run.combo);
  run.log.push({ round: run.round, pick: o && o.id, net, pts });
  run.round += 1;
  return { net, pts };
}

export function grade(score) {
  if (score >= 22000) return 'CHAMPION';
  if (score >= 12000) return 'ANALYST';
  if (score >= 5000) return 'COACH';
  if (score >= 1500) return 'SCOUT';
  return 'ROOKIE';
}
