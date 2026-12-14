# Devpost submission draft (Category 3: Event Mini Game)

**Name:** FEARLESS: Draft Arcade
**Tagline:** Counter-pick the threat before the bar runs out. Each pick locks for six rounds.
**Repo:** https://github.com/viftode4/fearless-draft-arcade (MIT)
**Play:** https://viftode4.github.io/fearless-draft-arcade/ (`?kiosk` booth mode, `?seed=daily` shared daily run)
**Demo preview** [Watch the game and puzzle](https://viftode4.github.io/fearless-draft-arcade/demo.html). Public video (Vimeo, fallback; rules say YouTube): https://vimeo.com/1255152739

## What it is
At a Cloud9 booth, one fan plays against a 45-second clock while friends in line can try the six-pick puzzle on their phones. Each round a threat of one of five classes appears. You pick the counter from five operatives. Counters form a five-way cycle. The Fearless rule from pro League draft applies: a pick is locked for 6 rounds. From round 11 two threats arrive at once. Perfect picks add time, wrong picks cost time and break the combo. All art, names and sound are original and generated in code (no Riot assets).

[Try the draft puzzle](https://viftode4.github.io/fearless-draft-arcade/draft.html). Can you score 1,850? Every opening win caps the score at 1,685. After a miss, the game checks the possible finishes and puts you back at the first pick that cost you the target. You can hand the phone to a friend right there.

## Why it fits a Cloud9 booth
![Live board after eight simulated offline runs](https://viftode4.github.io/fearless-draft-arcade/docs/leaderboard.png)

Open [live scores](https://viftode4.github.io/fearless-draft-arcade/board.html) on a second monitor in the same browser profile as the [daily kiosk](https://viftode4.github.io/fearless-draft-arcade/?kiosk&seed=daily). The result screen gives each fan a run number. Even if they miss the top five, the crowd sees their score and the mark to beat. The two windows exchange scores through local storage, so a locally served booth works without Wi-Fi.

Short run, readable from a distance, any-key start and auto-reset in kiosk mode, no initials to type, and a daily seed so everyone chases the same run.

## JetBrains tools and what each did
- **WebStorm 2026.3 headless inspections** over the whole project; the committed profile in `.idea/` re-runs in any JetBrains IDE. Raw reports: `docs/webstorm-inspection/`. They found an unresolved `webkitAudioContext`, an unused parameter and local, and two undefined GitHub Actions parameters; we removed both unused symbols and kept the audio fallback. [Read the WebStorm case study](https://github.com/viftode4/fearless-draft-arcade/blob/main/docs/WEBSTORM.md).
- Rider: recommended for this category; the game is plain JS/canvas, so WebStorm was the fit.

## Methodology
Pure rules in `src/logic.js` with node tests (`npm test`). `tools/balance-sim.mjs` plays 200 seeded runs for each of four player types. It showed the first version never ended for a perfect player and graded random clicks CHAMPION, so a tempo tax and new grade thresholds were added.

## Built with
JavaScript, HTML canvas, WebAudio, GitHub Pages, WebStorm.

**Bonus prize (Best AI-Powered Workflow Story)** The rules accept a public write-up file in the repository, so this entry does not wait on the YouTube link. Use https://github.com/viftode4/fearless-draft-arcade/blob/main/docs/WEBSTORM.md . It records what WebStorm 2026.3 headless inspections caught, with the reports. It does not describe Junie or Air use, because we did not use them. Do not claim them.

## Testing honesty
No human playtest has been run. Checks so far are automated: scripted 390px phone playback and tap tests, plus a screenshot read of the first screen. Do not claim stranger first-tap timing in the entry; say it was not measured.
