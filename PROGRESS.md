# Progress

Branch: `cases`. One step at a time. Stop after each step and wait for confirmation.

- [x] 1. Sample picture: `sample.html`, screenshots in `docs/screenshots/`. Look accepted ("its ok").
- [x] 2. Playable Case 1 with simple graphics: `site/`.
- [x] 3. Full art, animation, sound and help for Case 1. Waiting for confirmation before step 4.
- [ ] 4. Review, rewind, print version, office page and notes
- [ ] 5. Cases 2 to 6, one at a time (sample pictures are already made, see below)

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
