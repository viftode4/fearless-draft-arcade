import { OPERATIVES, TYPES } from './logic.js';
import { ROSTER, THREATS, TARGET, draftCode, readDraft, matchup, replayDraft, turningPoint } from './draft-puzzle.js';

const schedule = document.querySelector('#schedule');
const roster = document.querySelector('#roster');
const status = document.querySelector('#status');
const undo = document.querySelector('#undo');
const restart = document.querySelector('#restart');
const review = document.querySelector('#review');
const retry = document.querySelector('#retry');
const picks = [];
let rival = null;
const duel = document.querySelector('#duel');
const solo = document.querySelector('#solo');
const codeInput = document.querySelector('#challenge input');
const invalid = document.querySelector('#invalid');

function setRival(line) {
  rival = line;
  invalid.textContent = '';
  solo.hidden = !line;
  document.querySelector('#challenge').open = false;
  picks.length = 0;
  render();
  roster.querySelector('button').focus();
}

document.querySelector('#challenge form').addEventListener('submit', event => {
  event.preventDefault();
  let line;
  try {
    line = readDraft(codeInput.value);
  } catch {
    invalid.textContent = 'Enter a code from 100 to 819.';
    return;
  }
  setRival(line);
});
solo.onclick = () => {
  codeInput.value = '';
  setRival(null);
};
const signed = points => (points >= 0 ? '+' : '−') + Math.abs(points);
const format = new Intl.NumberFormat('en-US');
const typeName = id => TYPES[id].name;
const cycle = TYPES.map(type => type.name);
document.querySelector('#cycle').textContent = [...cycle, cycle[0]].join(' → ');

function appendText(parent, tag, content, className = '') {
  const element = document.createElement(tag);
  element.className = className;
  element.textContent = content;
  parent.append(element);
  return element;
}

function render() {
  const run = replayDraft(picks);
  const completed = run.round === THREATS.length;
  const score = 'Score ' + format.format(run.score);
  status.textContent = completed
    ? score + (run.score === TARGET ? ' · Target reached' : ' · Target missed')
    : score + ' · Round ' + (run.round + 1) + ' of ' + THREATS.length;
  undo.disabled = restart.disabled = picks.length === 0;

  duel.hidden = !rival;
  if (rival) {
    const opponent = replayDraft(rival.slice(0, picks.length));
    const gap = run.score - opponent.score;
    const outcome = gap === 0 ? 'Tied' : (gap > 0 ? 'Ahead by ' : 'Behind by ') + Math.abs(gap);
    duel.textContent = 'Rival ' + draftCode(rival) + ' · ' + format.format(opponent.score) +
      ' pts · ' + (completed ? 'Final · ' : '') + outcome;
  }

  const miss = completed && turningPoint(picks);
  review.hidden = !completed;
  retry.hidden = !miss;
  roster.hidden = completed;
  if (completed) {
    document.querySelector('#pass').textContent = 'Your code · ' + draftCode(picks) + ' — Can a friend beat it?';
    document.querySelector('#headline').textContent = miss
      ? 'Best possible after ' + OPERATIVES[picks[miss.index]].name + ' in round ' + (miss.index + 1) +
        ' · ' + format.format(miss.ceiling)
      : 'Perfect draft · Five straight wins after a loss';
    document.querySelector('#reason').textContent = !miss
      ? 'Sentry took the loss at zero. You saved a HEX for the final double counter worth 520.'
      : miss.index === 0
        ? 'Sentry can’t win any round. When can you afford to lose without giving up points or a streak?'
        : 'Your earlier picks still work. Save a HEX for round six and aim for two counters on every double threat.';
    const link = document.querySelector('#race-link');
    link.hidden = location.protocol === 'file:';
    link.href = '?race=' + draftCode(picks);
    if (miss) {
      retry.textContent = 'Retry round ' + (miss.index + 1);
      retry.onclick = () => {
        picks.length = miss.index;
        render();
        roster.querySelector('button:enabled').focus();
      };
    }
  }

  let total = 0;
  schedule.replaceChildren();
  THREATS.forEach((threats, index) => {
    const row = document.createElement('li');
    if (index === run.round) row.setAttribute('aria-current', 'step');
    appendText(row, 'strong', 'Round ' + (index + 1));
    appendText(row, 'span', threats.map(typeName).join(' + '), 'threats');
    const result = run.log[index];
    if (result) {
      const delta = Math.max(-total, result.pts);
      total += delta;
      const signedPoints = delta === 0 ? 'Loss · 0' : signed(delta);
      if (miss && index === miss.index) row.className = 'miss';
      appendText(row, 'span', OPERATIVES[result.pick].name + ' · ' + signedPoints, 'result');
    }
    if (result && rival) appendText(row, 'span', 'vs ' + OPERATIVES[rival[index]].name, 'opponent');
    schedule.append(row);
  });

  roster.replaceChildren();
  if (completed) return;
  for (const id of ROSTER) {
    const operative = OPERATIVES[id];
    const button = document.createElement('button');
    const locked = picks.includes(id);
    button.type = 'button';
    button.disabled = completed || locked;
    button.style.setProperty('--class-color', TYPES[operative.type].color);
    appendText(button, 'strong', operative.name);
    appendText(button, 'span', typeName(operative.type));
    if (locked) {
      appendText(button, 'span', 'Locked');
    } else {
      const net = matchup(id, THREATS[run.round]);
      const outcome = net > 0 ? 'Win' : net === 0 ? 'Draw' : 'Loss';
      const delta = replayDraft([...picks, id]).score - run.score;
      appendText(button, 'span', outcome + ' ' + (delta === 0 ? '0' : signed(delta)));
    }
    button.addEventListener('click', event => {
      picks.push(id);
      render();
      if (!review.hidden) {
        review.scrollIntoView({ block: 'nearest' });
        if (event.detail === 0) (retry.hidden ? restart : retry).focus();
      } else if (event.detail === 0) (roster.querySelector('button:enabled') || undo).focus();
    });
    roster.append(button);
  }
}

undo.addEventListener('click', () => {
  picks.pop();
  render();
  if (undo.disabled) roster.querySelector('button').focus();
});
restart.addEventListener('click', () => {
  picks.length = 0;
  render();
  roster.querySelector('button').focus();
});
// A shared link starts a new race. Ignore unrelated or malformed parameters.
const invited = new URLSearchParams(location.search).get('race');
if (/^[1-8][0-9]{2}$/.test(invited) && Number(invited) <= 819) {
  codeInput.value = invited;
  rival = readDraft(invited);
  const opener = new URLSearchParams(location.search).get('open');
  const id = ROSTER.find(pick => String(pick) === opener);
  if (id !== undefined) picks.push(id);
  solo.hidden = false;
}
render();
