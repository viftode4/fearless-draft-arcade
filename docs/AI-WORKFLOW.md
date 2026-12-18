# How FEARLESS DRAFT ARCADE was built

Made by SLIME

FEARLESS DRAFT ARCADE is a booth game: a six-pick draft, then a timed round against a public threat schedule. SLIME built it in about a week. Several SLIME members split the work. This page says who did what, what checked it, and what broke.

## Who did what

The rules, the canvas UI and the first tests came first. A balance simulator then played the game with a perfect player and with a random player. It caught a broken first version: the perfect player never died, and a random player won the top grade. The fix added a tempo tax, a 45 second start, smaller gains and a 3 second loss. The grade thresholds are now 1,500, 5,000, 12,000 and 22,000.

A separate checker replays all 720 six-pick orders. Only two of them reach the 1,850 target, and both need a specific losing opener. Each order is encoded as a code from 100 to 819, so any score can be reproduced from its code.

Browser checks ran in Chromium and WebKit. They covered both score paths, the controls, the first phone tap, the offline download and the kiosk entry.

## What checked it

The test suite passed 14 of 14 on the last commit. After each GitHub Pages deploy, the public pages were loaded and played, not only the build log checked. The standalone download was opened in fresh Chromium and WebKit contexts and played through the same round.

## What broke

GitHub reported two green builds while the offline file was missing. The legacy branch deployment published the commit without the generated `duel.html`. The fix commits that file and adds a rebuild comparison to the Pages workflow.

The first standalone download worked once and then returned 404.

Devpost rejected a Vimeo video. The rules ask for a public YouTube video of three minutes or less.

## What is not measured

No outside player has been measured yet. The comeback race at `?race=252` is playable and reachable, and the checks above show that it runs. The score thresholds come from the simulator, not from people.

## Reproduce

Run `npm install`, then `npm test`. The test script also runs the 720-order checker.

Source: https://github.com/viftode4/fearless-draft-arcade
