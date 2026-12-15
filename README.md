# FEARLESS: Draft Arcade

[Watch the booth demo](https://viftode4.github.io/fearless-draft-arcade/demo.html) · [Play the puzzle](https://viftode4.github.io/fearless-draft-arcade/draft.html)

A booth game for Cloud9 events. Start with 45 seconds. Chain counters to climb the local leaderboard.

Each round an enemy threat appears (one of five classes). Pick the counter from five operatives in your hand before the bar runs out. Counters form a five-way cycle (the wheel top right). The **Fearless rule**, taken from pro League draft: an operative you pick is locked for the next 6 rounds, so you cannot spam the same answer. From round 11 two threats arrive at once. Perfect picks add time, wrong picks cost time and break the combo.

Play: keys `1`-`5` or tap. `?kiosk` = booth mode (any key starts, auto-resets, no initials). `?auto` = self-playing demo bot (for recording). `?seed=daily` = same run for everyone that day.

All names, shapes and sound are original and generated in code; no Riot assets.

Run: `python3 -m http.server` then open `index.html`. Tests: `npm test` (the rules in `src/logic.js` are pure and tested).

## Draft puzzle

On a portrait phone, the arcade home page opens with six playable cards. Tap one to start round two against rival 252, or inspect the threat schedule before picking. Turn sideways for the timed arcade. Kiosk mode always opens the arcade.

Open `draft.html` for a six-round challenge with an untimed, visible threat schedule. Each operative can play once. The challenge uses the arcade's combo and matchup scoring with the time bonus fixed at its maximum. The goal is 1,850 points. After a miss, retry the first round that made the target unreachable. Earlier picks stay locked.

To race a friend, finish a draft and give them the three digits shown with your score. Under **Play against a friend** they enter the code and tap **Race** to start a fresh draft. Each pick reveals the matching rival pick. The code encodes the whole order, so anyone can replay it. It cannot verify identity or prevent cheating.

For a booth with no network, run `node tools/build-duel.mjs` and copy just `duel.html` to each device. Commit the rebuilt file with any changes. The Pages workflow checks that the download matches the source.

Run `node tools/verify-draft-puzzle.mjs` to enumerate all 720 possible drafts and see the best reachable score for each opening.

MIT licensed. Made by SLIME.

## Balance
`node tools/balance-sim.mjs` plays 200 seeded runs per player type (random clicker; perfect-pick bots at 2.0s, 1.2s, 0.7s reaction). A tempo tax makes every run end; grade thresholds sit between those bots (random ≈ SCOUT, 1.2s bot ≈ CHAMPION). Found with the sim: the first version let a perfect player never lose and graded random clicks CHAMPION.

## JetBrains tools used
- **WebStorm 2026.3 (WS-263.7307.348), headless inspections** run over the whole project with `inspect.sh` and the profile in `.idea/inspectionProfiles/`. Raw JSON reports are in `docs/webstorm-inspection/`. It flagged an unresolved `webkitAudioContext`, an unused `locked` parameter in `card()`, an unused local in the balance sim, and two undefined GitHub Actions parameters in `pages.yml`; the first two are fixed in the code.
- Project settings (`.idea/`) are committed so the same inspections run in any JetBrains IDE.
- Rider is the recommended engine tool for this category; this game is plain JS/canvas so it was built in WebStorm instead.

## Set up the booth

Open [the arcade in kiosk mode](https://viftode4.github.io/fearless-draft-arcade/?kiosk) on the main screen. The idle screen shows a code for the untimed puzzle. Print [the queue sign](https://viftode4.github.io/fearless-draft-arcade/queue.html) or leave it on a second screen so the next group can scan while a run is underway. The code opens the public puzzle even when the kiosk runs locally.

[WebStorm inspection case study and kiosk tests](docs/WEBSTORM.md)

## Two-screen competition

1. On one computer, open the [daily kiosk](https://viftode4.github.io/fearless-draft-arcade/?kiosk&seed=daily) and [live scores](https://viftode4.github.io/fearless-draft-arcade/board.html) in two windows of the same browser profile. Move the scores window to the second screen. Keep one game window active.
2. Finish a run. Match the number on the result screen to the latest score on the second screen. The board keeps the best 50 runs and shows the top five. Earlier runs win ties. Autoplay cannot enter. The board resets at midnight UTC.
3. For an offline booth, download the repository first and run `python3 -m http.server 8000 --bind 127.0.0.1` from its root. Open `/?kiosk&seed=daily` and `/board.html` on that local server. Enable local storage so both windows see the scores. If storage is blocked, the game keeps scores in memory for that window only. The optional phone puzzle QR links to the public site and needs connectivity on the phone.

![Second monitor after eight simulated offline kiosk runs](docs/leaderboard.png)
