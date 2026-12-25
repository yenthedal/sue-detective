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
};
