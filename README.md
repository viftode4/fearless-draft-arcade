# FEARLESS: the 75-second draft arcade

A booth game for Cloud9 events. A stranger learns it in five seconds and replays it to beat the score on the screen.

Each round an enemy threat appears (one of five classes). Pick the counter from five operatives in your hand before the bar runs out. Counters form a five-way cycle (the wheel top right). The **Fearless rule**, taken from pro League draft: an operative you pick is locked for the next 6 rounds, so you cannot spam the same answer. From round 10 two threats arrive at once. Perfect picks add time, wrong picks cost time and break the combo.

Play: keys `1`-`5` or tap. `?kiosk` = booth mode (any key starts, auto-resets, no initials). `?seed=daily` = same run for everyone that day.

All names, shapes and sound are original and generated in code; no Riot assets.

Run: `python3 -m http.server` then open `index.html`. Tests: `npm test` (the rules in `src/logic.js` are pure and tested).

MIT licensed. Made by SLIME.

## Balance
`node tools/balance-sim.mjs` plays 200 seeded runs per player type (random clicker; perfect-pick bots at 2.0s, 1.2s, 0.7s reaction). A tempo tax makes every run end; grade thresholds sit between those bots (random ≈ SCOUT, 1.2s bot ≈ CHAMPION). Found with the sim: the first version let a perfect player never lose and graded random clicks CHAMPION.
