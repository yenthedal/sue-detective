// Story and clues of Case 1. Everything here is invented.
export default {
  number: 1,
  title: 'The Silent Scan',
  goal: 'Find out why the digger hit a pipe.',
  call: [
    'A survey report says the ground is clear. The next morning a digger breaks a plastic water pipe and floods the market street.',
    'Nobody is hurt. Everyone blames the digger operator.',
    '{detective.short} turns up his collar. "Everyone, already? That was quick. Go and look, will you? You have time for five visits before the rain wins."',
  ],
  // The practice ground and the market street, for the scanner. Positions and depths are only picture places.
  sites: {
    yard: { ground: 'sand', things: [{ x: 0.2, depth: 0.16 }, { x: 0.52, depth: 0.44 }, { x: 0.82, depth: 0.72 }] },
    street: { ground: 'clay', things: [{ x: 0.14, depth: 0.12 }, { x: 0.38, depth: 0.2 }, { x: 0.6, depth: 0.1 }, { x: 0.9, depth: 0.17 }, { x: 0.72, depth: 0.7 }] },
  },
  visits: [
    { id: 'scan', place: 'The scanner', type: 'solid', links: [1], lab: true, clue: 'Clear echoes near the top. Lower down the picture fades to grey.', found: 'The printout on the clipboard shows the same picture.' },
    { id: 'tea', place: 'Tea stall', type: 'shaky', links: [3], who: 'The tea stall owner', clue: '"Some men opened that lid last summer. I made them tea."', found: 'She points her ladle across the street, then goes back to pouring.' },
    { id: 'diary', place: 'Dig diary', type: 'solid', links: [4], clue: 'Work began at 7:00. No small hole dug by hand is recorded.', found: 'The pages are damp but every line can be read.' },
    { id: 'report', place: 'Survey report', type: 'solid', links: [2], clue: 'One page. "No utilities present." No mention of depth or limits.', found: 'It is signed, dated and very tidy.' },
    { id: 'operator', place: 'Digger operator', type: 'shaky', links: [4], who: 'The digger operator', clue: '"The paper said clear. I stopped the moment I felt something."', found: 'The engine has been cold since morning.' },
    { id: 'lid', place: 'Iron cover', type: 'solid', links: [3], clue: 'An old valve cover, half hidden by a fruit cart. It is exactly in line with the break.', found: 'It takes two hands to move the crate off it.' },
    { id: 'surveyor', place: 'The surveyor', type: 'shaky', links: [2], who: 'The surveyor', clue: '"We saw nothing, so I wrote none. They wanted one page."', found: 'The surveyor is wringing out a hat.' },
    { id: 'boots', place: 'Muddy boots', type: 'solid', links: [1], clue: 'Heavy, sticky, soaking wet clay.', found: 'One boot refuses to let go of the mat.' },
  ],
  // link 0 means the idea does not hold
  causes: [
    { id: 'careless', link: 0, text: 'The digger operator was careless', why: 'The operator stopped at once, and had a paper saying clear.' },
    { id: 'words', link: 2, text: 'The report turned "we saw nothing" into "nothing is there"' },
    { id: 'hole', link: 4, text: 'Nobody opened a small hole to check' },
    { id: 'broken', link: 0, text: 'The scanner was broken', why: 'It still shows clear echoes near the top, so it was working.' },
    { id: 'depth', link: 1, text: 'The scan could not see deep enough in this ground' },
    { id: 'secret', link: 0, text: 'Someone laid the pipe secretly at night', why: 'Nothing you could visit points to it.' },
    { id: 'surface', link: 3, text: 'A clue on the surface was ignored' },
  ],
  endings: {
    closed: ['Case closed', '{detective.short} reads your chain twice and puts the cap back on his pen. "That will do nicely."'],
    nearly: ['Nearly there', '{detective.short} nods slowly. "Most of it stands up. One leg of the table is short."'],
    cold: ['The trail goes cold', '"So has my tea," says {detective.short}. "Luckily, both can be warmed up. Go round once more."'],
  },
  // Only the review and the facilitator's papers use the working words of the trade.
  review: {
    idea: '"Not found" does not mean "not there".',
    term: 'In subsurface utility engineering (SUE) this is about the limits of detection. A good report says what the scan could not see, and a trial hole checks it.',
    says: {
      chain: { all: '"Four links, all pulling the same way," says {detective.short}. "And not a villain among them."', some: '"What you have holds," says {detective.short}. "There is a gap in it, that is all. Look."', wrong: '"One of these came in from the rain," says {detective.short}. "It happens. Everybody was saying it."' },
      walk: { same: '"I would have walked it the same way," says {detective.short}. "Perhaps slower. There was tea."', differ: '"Five visits, eight doors," says {detective.short}. "Here is where I would have knocked instead."' },
      trust: 'You trusted each clue exactly as far as it could carry you.',
      idea: '{detective.short} folds the report. "Everybody told the truth, you know. It just got shorter each time."',
    },
    visits: {
      scan: 'it shows for itself where the machine stops seeing.',
      boots: 'wet clay is the reason the picture went grey, and it is still on the boots.',
      report: 'only the page itself shows how far its words went.',
      surveyor: 'honest, but it is one memory of one long day. The page says it in ink.',
      lid: 'iron in the road, in line with the break. It cannot remember it wrongly.',
      tea: 'a true story, but still a story. The cover she talks about can be touched.',
      diary: 'what was not written down is there for everybody to see.',
      operator: 'fair and honest, but it is one person\'s word. The diary was kept at the time.',
    },
  },
  rewind: {
    intro: 'The rain climbs back into the clouds. It is the evening before. You may change one thing.',
    choices: [
      { id: 'word', title: 'Change one word in the report', act: 'word', words: ['No', 'utilities', 'present.'], change: 2, to: 'found.', wrong: 'That word is doing its job. Try another.', after: 'The operator reads "none found" and asks, "Found how far down?" Nobody can say, so nobody digs until somebody can.' },
      { id: 'cover', title: 'Lift the iron cover', act: 'cover', after: 'A valve needs a pipe. They draw its line along the street in chalk, and the digger works around it.' },
      { id: 'hole', title: 'Dig one small hole by hand', act: 'hole', after: 'Everybody comes to look at the pipe. The digger starts late, and in the right place.' },
    ],
    dry: 'The pipe stays whole. The market opens in the morning.',
    end: '"Three ways to stop a flood," says {detective.short}, "and none of them clever. Somebody only had to ask."',
  },
  // For the person who leads the session.
  teach: {
    paper: 'On paper there is no practice yard. Read the call aloud instead and show the scene sheet.',
    rewind: 'Ask the team to choose one of these, then read what happens. Any of them stops the flood.',
    plan: [['The call and the practice yard', 2], ['Five visits', 6], ['Evidence board', 3], ['Review', 2], ['Rewind: change one decision', 2]],
    questions: ['Who in this story told a lie? If nobody did, where did the mistake get in?', 'The report was one tidy page. What would you have added to it, in one line?', 'When did you last read "nothing found" as "nothing there"?'],
    ideas: [['The machine must have been broken.', 'It showed clear echoes near the top. It worked, and it had a limit.'], ['A signed report is a promise that the ground is empty.', 'It says what one method found on one day.'], ['More scanning would have fixed it.', 'The same machine in the same wet clay goes grey at the same place. A different kind of look was needed.']],
  },
};
