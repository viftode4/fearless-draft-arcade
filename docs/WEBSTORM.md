# What WebStorm caught in FEARLESS

An early version of the arcade asked the renderer to draw a card with a `locked` flag. Could a locked operative ever reach the renderer?

[WebStorm's unused-symbol report](webstorm-inspection/JSUnusedLocalSymbols.json) showed the renderer never read that argument. The reason is in [the deal function](../src/logic.js). It removes locked operatives before drawing a hand. A used pick stays visible in the lock list below the hand, and the five cards on screen remain playable. We removed the unused argument and kept a test that follows a pick through all six locked rounds. The inspection also identified an unused variable in the balance simulator, which we removed.

We ran WebStorm 2026.3 headless inspections with the [project profile](../.idea/inspectionProfiles/Project_Default.xml). The [audio report](webstorm-inspection/JSUnresolvedReference.json) flagged a legacy browser property. We retained the optional fallback with bracket access. The [workflow report](webstorm-inspection/UndefinedParamsPresent.json) flagged two action inputs. We retained both and checked the actual Pages build. The reports record that first pass.

## Where the browser mattered

A five-card hand can be legal and still be impossible to tap. The canvas fits a 16:9 image inside the screen, but the original tap handler stretched coordinates across the entire viewport. In Chromium, injecting a pointer at each visible card center selected the expected card zero times out of five on a 390 × 844 viewport and three times on a 2560 × 1080 viewport. We now subtract the margins before mapping each tap back into the game.

Run `npm test` from the repository root with Node 22. The [kiosk tests](../test/kiosk.test.js) run the game loop with a controlled clock and a simulated canvas. They cover the five card centers at four screen sizes, held keys, blocked storage, canvas state after screen shake and 100 consecutive player resets. These tests check game state. They do not measure real booth throughput or frame rate.

Made by SLIME
