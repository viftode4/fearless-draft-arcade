import { EVENT_KEY, readEvent, recordRun } from '../src/event-board.js';
import test from 'node:test';
import assert from 'node:assert/strict';

// Run the production frame loop against a controlled clock and a recording canvas.
let now = 0, depth = 0, frame;
let rect = { left: 0, top: 0, width: 1280, height: 720 };
const handlers = {};
const on = (name, callback) => { handlers[name] = callback; };
const context = new Proxy({
  save() { depth++; },
  restore() { depth--; }
}, { get: (target, key) => target[key] ?? (() => {}) });
const canvas = { getContext: () => context, getBoundingClientRect: () => rect, addEventListener: on };
const storage = new Map();
Object.assign(globalThis, {
  window: {}, location: { search: '?kiosk&seed=daily' }, Image: class {},
  document: { getElementById: id => id === 'c' ? canvas : {} },
  performance: { now: () => now }, requestAnimationFrame: callback => { frame = callback; },
  addEventListener: on, setTimeout: () => {},
  localStorage: { getItem: key => storage.get(key), setItem: (key, value) => storage.set(key, value) }
});
await import('../src/main.js');
const game = window.__fearless;
function step(ms = 50) { now += ms; frame(now); }

test('all five card centers work in portrait, landscape and ultrawide viewports', () => {
  for (const [width, height] of [[390,844],[1024,768],[1920,1080],[2560,1080]]) {
    rect = { left: 7, top: 12, width, height };
    const scale = Math.min(width / 1280, height / 720);
    game.startRun();
    for (let i = 0; i < 5; i++) {
      const expected = game.run.hand[i].id;
      handlers.pointerdown({
        clientX: rect.left + width / 2 + (169 + i * 238 - 640) * scale,
        clientY: rect.top + height / 2 + (545 - 360) * scale
      });
      assert.equal(game.run.log[i]?.pick, expected, width + 'px, card ' + (i + 1));
    }
  }
});

test('screen shake always restores its canvas transform', () => {
  game.startRun();
  game.choose(-1);
  const initial = depth;
  for (let i = 0; i < 100; i++) step();
  assert.equal(depth - initial, 0);
});

test('a held number key cannot pick through multiple deals', () => {
  game.startRun();
  handlers.keydown({ key: '1' });
  handlers.keydown({ key: '1', repeat: true });
  assert.equal(game.run.round, 1);
});

test('blocked storage cannot stop a kiosk run or the next reset', () => {
  const write = localStorage.setItem;
  try {
    localStorage.setItem = () => { throw new Error('Storage disabled'); };
    game.startRun();
    for (let i = 0; i < 20 && game.state === 'play'; i++) game.choose(-1);
    assert.equal(game.state, 'over');
    step(12001);
    assert.equal(game.state, 'attract');
  } finally { localStorage.setItem = write; }
});

test('100 consecutive players reset, keep only 50 scores and start with fresh clocks', () => {
  storage.clear();
  game.startRun();
  for (let player = 0; player < 100; player++) {
    assert.equal(game.state, 'play');
    assert.equal(game.run.score, 0);
    assert.equal(game.run.clock, 45);
    assert.equal(game.run.round, 0);
    for (let i = 0; i < 200 && game.state === 'play'; i++) {
      handlers.keydown({key: String(1 + (i + player) % 5)});
      step();
    }
    assert.equal(game.state, 'over');
    step(12001);
    assert.equal(game.state, 'attract');
    step();
    handlers.keydown({key: 'Enter'});
  }
  assert.equal(JSON.parse(storage.get(EVENT_KEY)).top.length, 50);
});

test('daily scores persist, ties stay in order and a new UTC day starts fresh', () => {
  storage.clear();
  let board = readEvent(100);
  for (let i = 0; i < 51; i++) board = recordRun(board, 500, 3, 100);
  const saved = readEvent(100);
  assert.equal(saved.latest.name, '#051');
  assert.equal(saved.top[0].name, '#001');
  assert.equal(saved.top.at(-1).name, '#050');
  assert.equal(readEvent(101).top.length, 0);
  const next = recordRun(saved, 20, 1, 101);
  assert.equal(next.latest.name, '#001');
  assert.deepEqual(next.top, [next.latest]);
});
