// One game window writes scores. Spectator windows only read them.
export const EVENT_KEY = 'fearless.kiosk.v1';
export const eventDay = () => Math.floor(Date.now() / 86400000);

export function readEvent(day = eventDay()) {
  try {
    const saved = JSON.parse(localStorage.getItem(EVENT_KEY));
    if (saved?.day === day && Number.isSafeInteger(saved.count) && Array.isArray(saved.top)
        && saved.top.every(item => Number.isFinite(item?.score))) return saved;
  } catch { /* The game can keep scores in memory. */ }
  return { day, count: 0, top: [], latest: null };
}

export function recordRun(board, score, best, day = eventDay()) {
  if (board.day !== day) board = readEvent(day);
  const count = board.count + 1;
  const latest = { name: '#' + String(count).padStart(3, '0'), score, best };
  const top = [...board.top, latest].sort((a, b) => b.score - a.score).slice(0, 50);
  const next = { day, count, top, latest };
  try { localStorage.setItem(EVENT_KEY, JSON.stringify(next)); }
  catch { /* Continue with a single-screen leaderboard. */ }
  return next;
}
