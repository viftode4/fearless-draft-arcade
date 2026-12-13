import { eventDay, readEvent, recordRun } from './event-board.js';
import { TYPES, OPERATIVES, rel, newRun, deal, pick, roundTime, grade } from './logic.js';
const cv = document.getElementById('c'), g = cv.getContext('2d');
const W = 1280, H = 720;
const q = new URLSearchParams(location.search);
const KIOSK = q.has('kiosk'), AUTO = q.has('auto'); // ?auto = self-playing attract/demo bot (for recording)
const draftLink = document.getElementById('draft-link');
const queueCode = new Image();
if (KIOSK) queueCode.src = new URL('./draft-qr.svg', import.meta.url);

function drawQueueCode() {
  if (!queueCode.naturalWidth) return;
  const size = queueCode.naturalWidth / 2;
  g.drawImage(queueCode, 160 - size / 2, 382 - size / 2, size, size);
  text('WAITING IN LINE?', 160, 260, 21, '#87ddff');
  text('Scan for 6 picks', 160, 500, 18);
}

let botAt = 0, parts = [];
const daySeed = () => { const d = new Date(); return d.getUTCFullYear() * 10000 + (d.getUTCMonth() + 1) * 100 + d.getUTCDate(); };
const FONT = 'ui-monospace, "SF Mono", Menlo, Consolas, monospace';
let state = 'attract', run = null, tLeft = 0, tMax = 1, name = '', flash = null, popups = [], shake = 0, idleAt = 0, daily = false;
const BOARD_KEY = 'fearless.board.v1';
// Keep the leaderboard usable in kiosks with storage disabled or full.
let scores;
let kioskBoard = KIOSK ? readEvent() : null;
function board() {
  if (KIOSK) {
    if (kioskBoard.day !== eventDay()) kioskBoard = readEvent();
    return kioskBoard.top;
  }
  if (!scores) {
    try {
      const stored = JSON.parse(localStorage.getItem(BOARD_KEY));
      if (Array.isArray(stored)) scores = stored.filter(e => Number.isFinite(e?.score)).slice(0, 50);
    } catch { /* Local scores are optional. */ }
    scores ??= [];
  }
  return scores;
}
function saveBoard(entry) {
  scores = [...board(), entry].sort((a, b) => b.score - a.score).slice(0, 50);
  try { localStorage.setItem(BOARD_KEY, JSON.stringify(scores)); }
  catch { /* Retain scores in memory for the rest of the event. */ }
}

// ---- audio (WebAudio, no assets)
let ac = null;
function beep(f, d = 0.08, type = 'square', v = 0.05) {
  try { ac = ac || new (window.AudioContext || window["webkitAudioContext"])();
    const o = ac.createOscillator(), a = ac.createGain(); o.type = type; o.frequency.value = f;
    a.gain.value = v; a.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + d);
    o.connect(a); a.connect(ac.destination); o.start(); o.stop(ac.currentTime + d); } catch {}
}
const sfx = { good: (c) => { beep(440 + 60 * Math.min(c, 8), 0.09); setTimeout(() => beep(660 + 60 * Math.min(c, 8), 0.1), 60); },
  bad: () => beep(110, 0.25, 'sawtooth', 0.07), lock: () => beep(300, 0.05, 'triangle', 0.04), end: () => [523, 392, 330, 262].forEach((f, i) => setTimeout(() => beep(f, 0.2), i * 120)) };

// ---- drawing helpers
function glyph(x, y, s, type, fill = true) {
  const t = TYPES[type]; g.save(); g.translate(x, y); g.fillStyle = t.color; g.strokeStyle = t.color; g.lineWidth = 4; g.beginPath();
  const poly = (n, rot = -Math.PI / 2) => { for (let i = 0; i < n; i++) { const a = rot + i * 2 * Math.PI / n; g[i ? 'lineTo' : 'moveTo'](Math.cos(a) * s, Math.sin(a) * s); } g.closePath(); };
  if (t.shape === 'square') { g.rect(-s * .8, -s * .8, s * 1.6, s * 1.6); } else if (t.shape === 'triangle') poly(3);
  else if (t.shape === 'diamond') poly(4); else if (t.shape === 'circle') g.arc(0, 0, s * .9, 0, 7); else poly(6, 0);
  fill ? g.fill() : g.stroke(); g.restore();
}
function text(s, x, y, size, color = '#e8f1ff', align = 'center', weight = 700) {
  g.font = `${weight} ${size}px ${FONT}`; g.fillStyle = color; g.textAlign = align; g.textBaseline = 'middle'; g.fillText(s, x, y);
}
function wheel(cx, cy, r) { // the counter cycle: arrow from A to what A beats
  const pts = TYPES.map((t, i) => { const a = -Math.PI / 2 + i * 2 * Math.PI / 5; return [cx + Math.cos(a) * r, cy + Math.sin(a) * r]; });
  g.lineWidth = 2; g.strokeStyle = 'rgba(160,190,230,.35)';
  for (let i = 0; i < 5; i++) for (const k of [1, 2]) { const j = (i + k) % 5; // arrow i -> j means i beats j
    const [x1, y1] = pts[i], [x2, y2] = pts[j], a = Math.atan2(y2 - y1, x2 - x1), m = 0.62;
    g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke();
    const hx = x1 + (x2 - x1) * m, hy = y1 + (y2 - y1) * m; g.fillStyle = 'rgba(160,190,230,.7)';
    g.beginPath(); g.moveTo(hx + Math.cos(a) * 7, hy + Math.sin(a) * 7); g.lineTo(hx + Math.cos(a + 2.5) * 7, hy + Math.sin(a + 2.5) * 7); g.lineTo(hx + Math.cos(a - 2.5) * 7, hy + Math.sin(a - 2.5) * 7); g.fill(); }
  pts.forEach((p, i) => glyph(p[0], p[1], 14, i));
}
function bg(t) {
  g.fillStyle = '#05080f'; g.fillRect(0, 0, W, H);
  g.strokeStyle = 'rgba(0,174,239,.08)'; g.lineWidth = 1;
  for (let x = (t / 40) % 60; x < W; x += 60) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, H); g.stroke(); }
  for (let y = 0; y < H; y += 60) { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); }
}
function card(i, o, x, y, w, h) {
  g.save(); g.translate(x, y);
  g.fillStyle = '#0c1424'; g.strokeStyle = TYPES[o.type].color; g.lineWidth = 3;
  g.beginPath(); g.roundRect(0, 0, w, h, 14); g.fill(); g.stroke();
  glyph(w / 2, h * .38, 44, o.type);
  text(o.name.toUpperCase(), w / 2, h * .72, 20); text(TYPES[o.type].name, w / 2, h * .82, 14, TYPES[o.type].color);
  text(String(i + 1), 22, 22, 22, '#7d93b5', 'center');
  g.restore();
}
const cardRect = (i) => [60 + i * 238, 450, 218, 190];

function startRun() {
  parts = []; shake = 0;
  daily = q.get('seed') === 'daily';
  run = newRun(daily ? daySeed() : (Date.now() & 0x7fffffff)); next(); state = 'play'; flash = null; popups = [];
}
function next() { deal(run); tMax = tLeft = roundTime(run.round); }
function choose(i) {
  if (state !== 'play') return;
  const frac = Math.max(0, tLeft / tMax);
  const r = pick(run, i, frac);
  const [x, y, w] = i >= 0 ? cardRect(i) : [W / 2 - 100, 300, 0];
  popups.push({ t: 0, x: x + w / 2, y: y - 10, s: (r.pts >= 0 ? '+' : '') + r.pts, c: r.net > 0 ? '#3ddc97' : r.net === 0 ? '#9fb3d1' : '#ff4d6d' });
  if (r.net > 0) for (let k = 0; k < 14; k++) { const a = Math.random() * 6.283, v = 120 + Math.random() * 220; parts.push({ x: x + w / 2, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 80, t: 0 }); }
  if (r.net > 0) sfx.good(run.combo); else sfx.bad(); if (r.net < 0) shake = 12;
  flash = { t: 0, net: r.net };
  if (run.clock <= 0) return end(); next();
}
function end() {
  state = 'over'; run.over = true; sfx.end(); idleAt = performance.now();
  if (KIOSK && !AUTO) {
    kioskBoard = recordRun(kioskBoard, run.score, run.best);
    name = kioskBoard.latest.name;
    run.saved = true;
  }
}
addEventListener('keydown', (e) => {
  if (e.repeat) return;
  if (ac && ac.state === 'suspended') ac.resume();
  if (state === 'attract') { if (KIOSK || e.key === ' ' || e.key === 'Enter') startRun(); return; }
  if (state === 'play') { const n = parseInt(e.key, 10); if (n >= 1 && n <= 5) choose(n - 1); return; }
  if (state === 'over') {
    if (!KIOSK && /^[a-zA-Z]$/.test(e.key) && name.length < 3) name += e.key.toUpperCase();
    else if (e.key === 'Backspace') name = name.slice(0, -1);
    else if (e.key === 'Enter' || e.key === ' ') { if (!KIOSK && !run.saved) { saveBoard({ name: name || '???', score: run.score, best: run.best, daily, t: Date.now() }); run.saved = true; } else { state = 'attract'; name = ''; } }
  }
});
cv.addEventListener('pointerdown', (e) => {
  // The canvas bitmap is centered by object-fit: contain.
  const r = cv.getBoundingClientRect();
  const scale = Math.min(r.width / W, r.height / H);
  const x = (e.clientX - r.left - r.width / 2) / scale + W / 2;
  const y = (e.clientY - r.top - r.height / 2) / scale + H / 2;
  if (state === 'attract') return startRun();
  if (state === 'play') for (let i = 0; i < 5; i++) { const [cx, cy, w, h] = cardRect(i); if (x > cx && x < cx + w && y > cy && y < cy + h) return choose(i); }
  if (state === 'over') { if (!run.saved && !KIOSK) { saveBoard({ name: name || '???', score: run.score, best: run.best, daily, t: Date.now() }); run.saved = true; } else { state = 'attract'; name = ''; } }
});

let last = performance.now();
function frame(now) {
  draftLink.hidden = state !== 'attract' || KIOSK || AUTO;
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  bg(now);
  const shaking = shake > .5;
  if (shaking) { g.save(); g.translate((Math.random() - .5) * shake, (Math.random() - .5) * shake); shake *= .85; }
  if (state === 'attract') {
    text('FEARLESS', W / 2, 150, 120, '#00aeef'); text('DRAFT ARCADE · START WITH 45s', W / 2, 235, 28, '#9fb3d1');
    wheel(W / 2, 400, 90);
    if (KIOSK) drawQueueCode();
    text('Read the threat. Pick the counter. Fearless rule: a pick is locked for 6 rounds.', W / 2, 540, 22);
    if (Math.floor(now / 500) % 2) text(KIOSK ? 'PRESS ANY KEY / TAP TO PLAY' : 'PRESS SPACE / TAP TO PLAY', W / 2, 620, 34, '#ffd23f');
    const b = board().slice(0, 5); b.forEach((e, i) => text(`${i + 1}. ${e.name}  ${e.score}`, 1060, 90 + i * 30, 20, '#9fb3d1', 'left'));
    if (b.length) text('TOP 5', 1060, 60, 20, '#00aeef', 'left');
  } else if (state === 'play') {
    run.clock -= dt; tLeft -= dt;
    if (run.clock <= 0) end();
    else if (tLeft <= 0) choose(-1);
    // HUD
    text(`SCORE ${run.score}`, 40, 40, 34, '#e8f1ff', 'left'); text(`${Math.max(0, run.clock).toFixed(1)}s`, W - 40, 40, 44, run.clock < 10 ? '#ff4d6d' : '#00aeef', 'right');
    text(run.combo > 1 ? `x${Math.min(1 + .25 * (run.combo - 1), 3).toFixed(2)} COMBO ${run.combo}` : '', W / 2, 40, 28, '#ffd23f');
    wheel(1150, 130, 60);
    // threat
    text('ENEMY THREAT' + (run.threats.length > 1 ? 'S' : ''), W / 2, 110, 22, '#7d93b5');
    run.threats.forEach((t, i) => { const x = W / 2 + (i - (run.threats.length - 1) / 2) * 200; glyph(x, 230, 70, t); text(TYPES[t].name, x, 330, 26, TYPES[t].color); });
    if (run.round < 3) { const good = TYPES.filter((_, k) => run.threats.every(t => rel(k, t) > 0)).map(x => x.name); const ok = TYPES.filter((_, k) => run.threats.reduce((n, t) => n + rel(k, t), 0) > 0).map(x => x.name); text('HINT: arrows point at what a type beats. Pick ' + (good.length ? good : ok).join(' or '), W / 2, 372, 20, '#3ddc97'); }
    // round timer bar
    g.fillStyle = '#12203a'; g.fillRect(60, 400, W - 120, 14); g.fillStyle = tLeft / tMax < .3 ? '#ff4d6d' : '#00aeef'; g.fillRect(60, 400, (W - 120) * Math.max(0, tLeft / tMax), 14);
    run.hand.forEach((o, i) => { const [x, y, w, h] = cardRect(i); card(i, o, x, y, w, h); });
    const lockedNow = OPERATIVES.filter(o => run.locked[o.id] > run.round);
    text(`LOCKED (${lockedNow.length}): ` + lockedNow.map(o => o.name).join(', '), 60, 680, 16, '#5a6f93', 'left');
    if (flash) { flash.t += dt; if (flash.t < .25) { g.fillStyle = (flash.net > 0 ? 'rgba(61,220,151,' : flash.net < 0 ? 'rgba(255,77,109,' : 'rgba(150,170,200,') + (.18 * (1 - flash.t / .25)) + ')'; g.fillRect(0, 0, W, H); } }
  } else if (state === 'over') {
    text(KIOSK && !AUTO ? 'RUN ' + name : 'RUN OVER', W / 2, 120, 80, '#00aeef'); text(String(run.score), W / 2, 230, 110, '#ffd23f');
    text(`RANK: ${grade(run.score)}   BEST COMBO ${run.best}   ROUNDS ${run.round}   PERFECT ${run.perfect}`, W / 2, 320, 26);
    if (daily) text('DAILY SEED', W / 2, 355, 18, '#7d93b5');
    if (!run.saved && !KIOSK) { text('INITIALS: ' + (name + '___').slice(0, 3).split('').join(' '), W / 2, 430, 44); text('type 3 letters, ENTER to save', W / 2, 480, 20, '#9fb3d1'); }
    else { board().slice(0, 8).forEach((e, i) => text(`${String(i + 1).padStart(2)}. ${e.name}  ${String(e.score).padStart(5)}`, W / 2 - 140, 400 + i * 34, 26, run.saved && e.score === run.score && e.name === (name || '???') ? '#ffd23f' : '#c6d6ee', 'left')); text('ENTER / TAP to play again', W / 2, 690, 20, '#9fb3d1'); }
    if (KIOSK && performance.now() - idleAt > 12000) { state = 'attract'; name = ''; }
  }
  if (AUTO) {
    if (state === 'attract' && now - botAt > 1500) startRun();
    else if (state === 'over' && now - idleAt > 4000) { state = 'attract'; name = ''; botAt = now; }
    else if (state === 'play' && now - botAt > 700 + Math.random() * 500) { botAt = now;
      let bi = 0, bs = -9; run.hand.forEach((o, i) => { if (run.locked[o.id] > run.round) return; const sc = run.threats.reduce((n, t) => n + rel(o.type, t), 0); if (sc > bs) { bs = sc; bi = i; } }); choose(bi); }
  }
  for (const p of parts) { p.t += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 500 * dt; g.fillStyle = `rgba(255,210,63,${Math.max(0, 1 - p.t / .6)})`; g.fillRect(p.x, p.y, 6, 6); }
  parts = parts.filter(p => p.t < .6);
  for (const p of popups) { p.t += dt; p.y -= 40 * dt; text(p.s, p.x, p.y, 36, p.c); }
  popups = popups.filter(p => p.t < .8);
  if (shaking) g.restore();
  requestAnimationFrame(frame);
}
if (q.has('demo')) startRun();
requestAnimationFrame(frame);
window.__fearless = { get state() { return state; }, get run() { return run; }, startRun, choose };
