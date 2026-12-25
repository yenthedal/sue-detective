// Story and clues of Case 2. Everything here is invented.
export default {
  number: 2,
  title: 'The Pipe That Moved',
  who: 'Who is at the drawing table today?',
  goal: 'Find out why the pipe is not where the drawing says.',
  call: [
    'A water pipe needs repair. The drawing is signed, stamped and correct. The crew digs exactly where it says. Nothing.',
    'Three holes later, still nothing. Who took the pipe?',
    '{detective.short} puts a cup of tea on the corner of the drawing to hold it flat. "Pipes do not go for walks," he says. "Something else did. You have five visits before lunch."',
  ],
  practice: {
    title: 'First, two drawings of one garden',
    text: 'They were made years apart. Slide the clear sheet until it fits the blue one.',
    turn: 'Your turn. Drag the clear sheet until it clicks.',
    done: 'Click. They fit. You can do this.',
    help: 'Two sheets: drag the top one until it fits the one below.',
  },
  visits: [
    { id: 'drawing', place: 'The 1998 drawing', type: 'solid', links: [1], clue: '"Pipe 2.0 m outside the east road edge."', found: 'It is written in red pencil, in very careful lettering.' },
    { id: 'surveyor', place: 'Retired surveyor', type: 'shaky', links: [1], who: 'The retired surveyor', clue: '"We had no satellites. The road edge was good enough."', found: 'The old instrument is still polished every Sunday.' },
    { id: 'photo', place: 'Wedding photo, 1999', type: 'solid', links: [2], tool: { hint: 'Slide the old photo over the new one until they fit.', skip: 'Just look at the photo' }, clue: 'A narrow road, with an old milestone standing well back from it.', found: 'The bride is laughing at something outside the picture.' },
    { id: 'contract', place: 'Road contract, 2011', type: 'solid', links: [2], clue: '"Widen the road by 3.0 m on the east side."', found: 'Forty pages. Somebody has pressed a flower in the middle.' },
    { id: 'holes', place: 'The three holes', type: 'solid', links: [3], clue: 'All three are 2.0 m outside the present road edge.', found: 'The notes are neat, and the holes are very square.' },
    { id: 'leader', place: 'Crew leader', type: 'shaky', links: [3], who: 'The crew leader', clue: '"We followed the drawing. To the centimetre!"', found: 'The tape measure has its own little leather case.' },
    { id: 'register', place: 'File register', type: 'solid', links: [4], clue: 'Last change to this drawing: 1998.', found: 'The lines below it are empty.' },
    { id: 'clerk', place: 'Records clerk', type: 'shaky', links: [4], who: 'The records clerk', clue: '"The road office never tells us anything."', found: 'The road office is across the corridor.' },
  ],
  causes: [
    { id: 'forgery', link: 0, text: 'The drawing is a forgery', why: 'It was right on the day it was made.' },
    { id: 'record', link: 4, text: 'Nobody updated the record after the road changed' },
    { id: 'today', link: 3, text: "The crew measured from today's road edge" },
    { id: 'stolen', link: 0, text: 'The pipe was stolen for scrap', why: 'The pipe is still there. Only the measuring went to the wrong place.' },
    { id: 'wider', link: 2, text: 'The road was widened later' },
    { id: 'tape', link: 0, text: 'The crew cannot use a tape measure', why: 'All the holes are exactly 2.0 m out. They measured well.' },
    { id: 'moves', link: 1, text: 'The pipe was measured from something that can move' },
  ],
  dig: {
    title: 'One last thing: where do we dig?',
    text: 'The clear sheet is the 1998 drawing. The blue one is the street today. Fit them together, then drag the yellow square to the spot.',
    match: 'Click. The old road edge and the new one are not the same line.',
    miss: ['Clay, a bottle top and one surprised worm. No pipe.', 'Another very square hole. No pipe. The crew leader says nothing, quite loudly.', '"Look for something on both sheets that could not have walked," says {detective.short}.'],
  },
  closing: { lift: 'The square of asphalt lifts like a lid.', there: 'And there it is. It never moved at all.', kiss: 'The crew leader kisses his tape measure.' },
  endings: {
    closed: ['Case closed', '{detective.short} rolls up the drawing. "Good measuring, all round. Yours included."'],
    nearly: ['Nearly there', '{detective.short} taps the table. "The pipe is found. The story of how it was lost still has a hole in it."'],
    cold: ['The trail goes cold', '"Four holes now, if we count this one," says {detective.short}. "Finish your tea. Then once more around the town."'],
  },
  // Only the review and the facilitator's papers use the working words of the trade.
  review: {
    idea: 'A measurement is only as good as the point it was measured from.',
    term: 'In subsurface utility engineering (SUE) that point is called the reference. A fixed one, such as a milestone or a survey mark, keeps an old record useful after the street has changed.',
    says: {
      chain: { all: '"All four, in a straight line," says {detective.short}. "And everybody in it was careful."', some: '"What you have is well drawn," says {detective.short}. "One line is missing. Here."', wrong: '"One of these was measured from the wrong place," says {detective.short}. "You are in good company today."' },
      walk: { same: '"I would have taken the same way," says {detective.short}. "With more sitting down."', differ: '"Eight doors, five visits," says {detective.short}. "These are the ones I would have opened."' },
      trust: 'You trusted each clue exactly as far as it could carry you.',
      idea: '{detective.short} moves the cup. "Two metres. Always two metres. Nobody asked: from what?"',
    },
    visits: {
      drawing: 'the sheet itself says what the pipe was measured from.',
      surveyor: 'a good memory of how it was done, but still a memory. The sheet says it in red.',
      photo: 'a camera has no opinion. The narrow road is there to be seen.',
      contract: 'it says how much, and on which side.',
      holes: 'they can be measured again by anybody.',
      leader: 'true, and proud of it, but it is one person\'s word. The holes show it.',
      register: 'an empty line is a fact too.',
      clerk: 'probably true, but it is a complaint. The register shows what was and was not done.',
    },
  },
  rewind: {
    button: 'Turn the years back', title: 'Back to the drawing table', intro: 'The date stamp runs backwards. You may change one thing.',
    choices: [
      { id: 'milestone', year: 1998, title: '1998: measure from the milestone', after: 'The drawing now says "5.3 m from the milestone". The road grows. The milestone stays where it is, as milestones do.' },
      { id: 'update', year: 2011, title: '2011: update the drawing', after: 'The drawing now shows the wide road, with the pipe 1.0 m inside its edge. Somebody has signed it, and the register has a second line.' },
    ],
    dry: 'The first hole finds the pipe. The crew is home for lunch.',
    end: '"Either one would have done," says {detective.short}. "A stone that stays, or a pencil that follows."',
  },
  teach: {
    plan: [['The call and the two garden drawings', 1], ['Five visits', 6], ['Evidence board', 3], ['Place the hole', 1], ['Review', 2], ['Rewind: change one decision', 2]],
    paper: 'On paper, use the two street sheets for the last action: cut them out, hold them together against a window and fit them. The pipe is 1.0 m inside the present road edge. Accept a mark within 0.3 m of it. The crew had dug 3.0 m away from it.',
    rewind: 'Ask the team to choose one of these, then read what happens. With either one, the first hole finds the pipe.',
    questions: ['Everybody measured well. So who made the mistake, or was there none?', 'What near your own work looks fixed, but could be moved one day?', 'Who should tell the records office when a street changes, and how would they know?'],
    ideas: [['The old drawing was wrong.', 'It was right when it was made. The thing it measured from has moved since.'], ['A more exact tape would have helped.', 'All three holes were exact. They were exact from the wrong line.'], ['A signature keeps a drawing true.', 'It says who checked it, and when. It says nothing about later.']],
  },
  // An extra page for the paper version
  extra: { title: 'Where do we dig?', text: 'After the board: cut out both sheets. Hold them together against a window and move the clear one until they fit. Mark on the blue one where you would dig. The scale is on both sheets.', labels: ['The street today', 'The 1998 drawing'] },
};
