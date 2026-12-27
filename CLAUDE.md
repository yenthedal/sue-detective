# SUE Detective: project rules

Six detective cases about things that go wrong under the street. The player is the investigator. A senior detective reviews their thinking at the end.

**Why it is needed:** SUE is detective work. Engineers judge incomplete evidence about things they cannot see, then act on it. People often trust the wrong evidence, or trust the right evidence too much.
**How it works:** the player has fewer visits than places to visit, builds a chain of causes, and says how sure they are. They score for the right causes and for honest certainty.

At the start of every session read this file and PROGRESS.md. In docs/CASES.md read "Shared rules" and only the current case.

## Names live in one place
`site/shared/config.js` is the only file that may contain the detective's name:
```js
export const CAST = { detective: { name: "Doug Deeper", short: "Doug", role: "Senior Detective" } };
export const GAME = { title: "SUE Detective" };
```
- All other text uses `{detective.name}`, `{detective.short}` or `{game.title}`, filled in when shown.
- This includes page titles, buttons, alt text, printed pages and slides.
- Add a test that fails if the name appears in any other file inside `site/`.
- Do not draw the name into a picture.

## Session
12 to 15 minutes, never more than 20. The facilitator can skip to the review at any time.
| Part | Minutes |
|---|---|
| The call: scene and mystery | 1 |
| Investigate | 6 |
| Evidence board and accusation | 3 |
| Review by the detective | 2 |
| Rewind: change one decision | 2 |

## Learning without noticing
- No SUE terms in titles, clues, buttons or help. The review names the idea in one sentence.
- Never hint that a clue is important. Weak and strong clues look equally interesting.
- The detective is dry, warm and brief. He never lectures and never mocks the player.
- The review shows the player's path beside the best path, and the reason for each difference.
- No villains. Every person had an understandable reason.

## Easy to understand
- 5-second animated demo of the main action, can be skipped.
- The goal stays visible in one short line, along with the visits left.
- A moving hand shows the first action, and returns after 5 seconds without a tap.
- "?" replays the demo and pauses the timer.
- A new player should be playing correctly within 15 seconds.

## Solo and team
- **Solo:** one player does everything.
- **Team of 2 to 5:** pass one device. Each visit is seen by one player, who then reports it from memory. The board opens for everybody at the end.
- **Everybody has a phone (Cases 1 to 5):** the five visits are shared out. A short code brings each player's clues to one phone with the board. No server.
- **Projector:** the facilitator reveals visits chosen by the class.

## Each case is its own world
Cases share hidden code only. Colours, lettering, layout, camera view, main action, sound and transitions must all differ. Each case has its own style.css.
Avoid the generic AI look: no purple or neon gradients, glass panels, grids of rounded white cards, emoji as art, default fonts, or faceless cartoon people.
Start from real material: paper, rust, clay, rain, wood, tracing film, photographs. There are no photos, scans, sketches or sounds to start from: make all art and sound ourselves, in code (SVG, canvas, Web Audio). List anything that comes from elsewhere in CREDITS.md.

## Animation and sound
- Clues are picked up, turned over, pinned and tied with string. Everything has weight.
- Each case has its own background sound. Closing a case has a satisfying stamp and a short celebration that suits the story.
- Low scores get a kind, funny line and a second try.
- Tapping skips any animation. Include mute and "reduce motion". Make all sounds in code.

## Technical rules
- Plain HTML, CSS and JavaScript modules. No build step, login, tracking, paid tools or CDN.
- Works offline through a local server, and online. Relative links only.
- Works at 360 px phone width, laptop and projector. Touch and mouse. Tap targets at least 44 px. Never colour alone.
- Rules are pure functions in `logic.js`, tested with `node --test`. Story and clues are in `data.js`.
- Browser storage is optional and wrapped in try/catch.

```
site/                     the only folder that gets published
  index.html              the detective's office: six case files on a desk
  shared/                 config.js, text.js, board.js, score.js, sound.js, help.js
  cases/NN-name/          index.html, style.css, data.js, logic.js
  print.html              printable version of a case, made from the same data.js
docs/                     CASES.md, NOTES for each case, screenshots/
tests/
```

## Printable version
`print.html?case=1` makes clue cards, cause cards, a scene sheet, a score sheet and a facilitator sheet with the solution, on A4. It reads the same data.js, so both versions always match.

## Accuracy
- All six cases are invented. Say so on the credits page. Do not use real company or person names.
- Do not invent standards, statistics, clearances or test results. Write "TO CHECK" in the notes and leave it out of the game.
- Do not add confidence formulas or percentages from Vignesh's research. They are unpublished.
- Every case stays "Draft" until Vignesh has checked its technical content.

## Notes for every case
How it works, why it is needed, the idea, minute plan, three discussion questions, common wrong ideas, TO CHECK items.

## Done means
- [ ] Every expected value in docs/CASES.md passes as a test
- [ ] Played start to finish at three sizes, solo and team
- [ ] No SUE term appears before the review
- [ ] Looks and plays differently from the other cases
- [ ] Print version works
- [ ] PROGRESS.md updated

## Working style
Work one step at a time. Stop after each step and wait for my confirmation.
Commit and push after each small working part. Edit only what changes. Do not print whole files. Do not use subagents. If the same problem fails 3 times, note it and move on.
