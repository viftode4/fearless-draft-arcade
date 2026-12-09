import { OPERATIVES, TYPES } from './logic.js';
import { ROSTER, THREATS, TARGET, matchup, replayDraft } from './draft-puzzle.js';

const schedule = document.querySelector('#schedule');
const roster = document.querySelector('#roster');
const status = document.querySelector('#status');
const undo = document.querySelector('#undo');
const restart = document.querySelector('#restart');
const picks = [];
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

  schedule.replaceChildren();
  THREATS.forEach((threats, index) => {
    const row = document.createElement('li');
    if (index === run.round) row.setAttribute('aria-current', 'step');
    appendText(row, 'strong', 'Round ' + (index + 1));
    appendText(row, 'span', threats.map(typeName).join(' + '), 'threats');
    const result = run.log[index];
    if (result) {
      const signedPoints = (result.pts >= 0 ? '+' : '−') + Math.abs(result.pts);
      appendText(row, 'span', OPERATIVES[result.pick].name + ' · ' + signedPoints, 'result');
    }
    schedule.append(row);
  });

  roster.replaceChildren();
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
      appendText(button, 'span', net > 0 ? 'Win' : net === 0 ? 'Draw' : 'Loss');
    }
    button.addEventListener('click', event => {
      picks.push(id);
      render();
      if (event.detail === 0) (roster.querySelector('button:enabled') || undo).focus();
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
