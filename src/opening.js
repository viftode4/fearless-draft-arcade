import { TYPES, OPERATIVES } from './logic.js';
import { ROSTER, THREATS, matchup, replayDraft } from './draft-puzzle.js';

const openers = document.querySelector('#openers');
for (const id of ROSTER) {
  const { name, type } = OPERATIVES[id];
  const net = matchup(id, THREATS[0]);
  const score = replayDraft([id]).score;
  const card = document.createElement('a');
  card.href = 'draft.html?race=252&open=' + id;
  card.style.setProperty('--t', TYPES[type].color);
  const label = document.createElement('small');
  label.textContent = TYPES[type].name;
  const result = document.createElement('span');
  result.textContent = (net > 0 ? 'Win' : net < 0 ? 'Loss' : 'Draw') + (score ? ' +' + score : ' 0');
  card.append(label, name, result);
  openers.append(card);
}
