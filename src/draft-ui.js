import { OPERATIVES, TYPES } from './logic.js';
import { ROSTER, THREATS, TARGET, matchup, replayDraft, turningPoint } from './draft-puzzle.js';

const schedule = document.querySelector('#schedule');
const roster = document.querySelector('#roster');
const status = document.querySelector('#status');
const undo = document.querySelector('#undo');
const restart = document.querySelector('#restart');
const review = document.querySelector('#review');
const retry = document.querySelector('#retry');
const picks = [];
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

  const miss = completed && turningPoint(picks);
  review.hidden = !completed;
  retry.hidden = !miss;
  roster.hidden = completed;
  if (completed) {
    document.querySelector('#headline').textContent = miss
      ? 'Best possible after ' + OPERATIVES[picks[miss.index]].name + ' in round ' + (miss.index + 1) +
        ' · ' + format.format(miss.ceiling)
      : 'Perfect draft · Five straight wins after a loss';
    document.querySelector('#reason').textContent = !miss
      ? 'Sentry took the loss at zero. You saved a HEX for the final double counter worth 520.'
      : miss.index === 0
        ? 'Sentry can’t win any round. When can you afford to lose without giving up points or a streak?'
        : 'Your earlier picks still work. Save a HEX for round six and aim for two counters on every double threat.';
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
render();
