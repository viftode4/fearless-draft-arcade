# FEARLESS DRAFT ARCADE: how to check the entry in minutes

A stranger can recheck each line below with the command shown. Checked 23 Dec 2026 (UTC).

| Claim | Check | Result on 23 Dec |
|---|---|---|
| Playable build is live | `curl -s -o /dev/null -w "%{http_code}" https://viftode4.github.io/fearless-draft-arcade/draft.html` | 200 |
| Source is public | `git ls-remote https://github.com/viftode4/fearless-draft-arcade HEAD` | HEAD c66cd76 |
| Source is licensed | `head -1 LICENSE` | MIT License |
| Full demo video (134.42 s, 1280x720) | `sha256sum docs/fearless.mp4` | 1460df5a0c65514f39df6e6fe3482c6b8cb0a3f1a6ad39ad86d3808478811d29 |
| 103-second cut (1280x720, 103.000 s) | `sha256sum` on the cut file held by the owner | dd4a2219173beedbcc07dbc54b049327b859f307e945eaddedf22838328a47a9 |
| Tests pass | `npm test` | 14 pass (per DEVPOST.md) |
| AI workflow story | `docs/AI-WORKFLOW.md` | present |

Not verified here and not claimed: the public YouTube link and the Devpost entry receipt. Those need the owner's sign-in. The organizer's decision is outside this repo.
