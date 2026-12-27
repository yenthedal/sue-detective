# Progress

Branch: `main` (built on `cases`, moved to `main` when all six cases were accepted). One step at a time. Stop after each step and wait for confirmation.

- [x] 1. Sample picture: `sample.html`, screenshots in `docs/screenshots/`. Look accepted ("its ok").
- [x] 2. Playable Case 1 with simple graphics: `site/`.
- [x] 3. Full art, animation, sound and help for Case 1.
- [x] 4. Review, rewind, print version, office page and notes. Accepted.
- [x] 5. Cases 2 to 6. Asked for in one go ("complete all other cases").
  - [x] Case 2
  - [x] Case 3
  - [x] Case 4
  - [x] Case 5
  - [x] Case 6
- [x] 6. All six cases accepted by the project owner ("Accept all cases").
- [ ] 7. Technical check by Vignesh. All six cases stay "Draft" until then. All 30 points are on one page: `docs/for-vignesh.html`, made by `node docs/make-check-page.mjs` from the notes and the cases.

## Look of each case
See all six in `samples.html`. Each picture is `samples/case-N.html`. Screenshots in `docs/screenshots/`.
Case 6 has a second look for its part 2: `samples/case-6.html?later`. Never show it to players before they reach it.

| Case | Look | Approved |
|---|---|---|
| 1 The Silent Scan | Ink and watercolour, rainy night, split view | Yes |
| 2 The Pipe That Moved | Drawing table at noon, blueprint and tracing film, top view | Yes |
| 3 Four Honest Witnesses | Charcoal on brown paper, one lamp, face to face | Yes |
| 4 The Pipe Nobody Owns | Old engraving, maroon and brass, table from above | Yes |
| 5 A Quiet Sunday | Cut-paper scrapbook, seasons side by side | Yes |
| 6 An Easy Job | Painted 3D street corner, festival colours | Yes |

## Notes from step 2
- Run it: `python3 -m http.server 8000 --directory site`, then open `http://localhost:8000`. Tests: `node --test`.
- The practice yard at the start is an addition. It lets every player use the scanner, even if they never visit it on the street. It gives no evidence, so the 5 visits and the scoring stay as in docs/CASES.md.
- The diary clue says "No small hole dug by hand" because "trial hole" is a trade term.
- "Class on one screen" plays like solo for now. Demo, moving help on every screen, sound and art come in step 3; the detective's review and rewind in step 4.
- TO CHECK (Vignesh): the scanner picture. Sand stays readable and wet clay fades lower down. It is drawn without any real depth or number.

## Notes from step 3
- The street is painted in code when the page opens (`art.js`), then rain, water and lamps move on top (`stage.js`). `icons.js` is gone.
- Shared for all cases: `settings.js` (mute, calm movement), `sound.js` (sound kit), `help.js` (moving hand, "?" sheet). Each case has its own sounds, for Case 1 in `noises.js`.
- The moving hand visits all the places in turn, so it never hints at one.
- On a phone held sideways the street is taller than the screen, so the player scrolls.
- Not tried on a real phone yet, and nobody has listened to the sounds. Checked in a browser only.

## Notes from step 4
- Shared for all cases: `path.js` (review rules, tested), `review.js` (three review pages), `cases.js` (the six files; set `open: true` when a case is ready), `print.js` (paper version), `office.js` and `credits.html`.
- Each case adds `review`, `rewind` and `teach` to its `data.js`, and a `pictures.js` for the paper version. Only `review` and `teach` may use trade words. A test checks this.
- Seven walks give a Solid clue for every link. The review shows the one nearest to the player's own walk.
- A low score offers a second try first. The review is one tap further, because it gives the answer away.
- Case 1 notes are in `docs/NOTES-01.md`, with the list for Vignesh.
- Printed pages were checked as PDF only, not on a real printer.

## Notes from Case 2
- Shared for Cases 2 and later: `game.js` (the whole flow: start, visits, board, result, review, rewind; each case hands in its own pictures and tools), `brush.js` (painting kit), `hand.js`. Case 1 keeps its own `main.js`.
- Fitting one sheet over another (`sheets.js`) is used three times: practice, wedding photo, last hole.
- The last hole comes after the board and does not change the score. After a cold trail it waits until the player asks for the review, because it gives the answer away.
- The paper version has one extra page: two street sheets to cut out and hold against a window.
- `print.js` now takes its case-specific lines from `teach.paper` and `teach.rewind`.
- Case 2 notes are in `docs/NOTES-02.md`, with the list for Vignesh.
- Not tried on a real phone or printer, and nobody has listened to the sounds.

## Notes from Cases 3 to 6
- Case 3: ask and compare four witnesses under one lamp. Case 4: slide files across a table, then a decision with a seal. Case 5: turn a season wheel, then put five moments in order. Each has its own `docs/NOTES-0N.md`.
- Case 6 does not use `game.js`, because it has two parts. Its course is in its own `main.js`; the turning corner is `corner.js` (drawn live) and `stage.js`. It brings its own paper sheets through `sheets()` in `pictures.js`.
- Case 6 has a surprise. Do not describe it in titles, links, the office page or messages to players. A test guards the game text.
- Checked in a browser at 360 px, laptop and projector, alone, as a team and as a class, by keyboard, with calm movement and with sound off. Printed pages checked as PDF.
- Not tried: a real phone, a real printer, real players, and nobody has listened to the sounds.

## Website
- Public link: `https://yenthedal.github.io/sue-detective/` (GitHub Pages, from `main`). The top `index.html` sends people to `site/`.
- `_config.yml` keeps the notes, tests and samples off the website. They can still be read in the GitHub project while it is public.
- Printed sheets: `site/leaders.html`. No page for players links to it, and a test guards this.

## Playing with several phones and several teams
- First page of Cases 1 to 5: "Everybody has a phone". `site/shared/own.js`. The phones never talk to each other: each player gets a share of the five visits, and a 4-letter code carries what was seen to the phone with the board. No server, no login.
- Case 6 stays on one phone for each team, because its decisions follow each other.
- In Case 3 the exact words kept on the other phones do not travel with the code. The players tell them.
- `site/scores.html`: points of up to 12 teams for the big screen, kept only on that device. `site/how.html`: how to play, for every mode.
- Checked with three phones at once in a browser for all five cases. Not tried with real phones.
