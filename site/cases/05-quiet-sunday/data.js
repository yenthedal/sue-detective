// Story and clues of Case 5. Everything here is invented. `at` counts seasons from spring 2021 (0) to spring 2026 (20).
const tool = { hint: 'Turn the wheel to the date on the scrap.', skip: 'Just stick it in' };
export default {
  number: 5,
  title: 'A Quiet Sunday',
  who: 'The scrapbook is on the table. Who turns the pages?',
  goal: 'Find out why the pipe burst on a quiet Sunday.',
  call: [
    'On a calm Sunday in 2026 a steel water main bursts and floods the library garden. The library was closed and nobody is hurt.',
    'No one has worked on this street for years. So why today?',
    '{detective.short} brings the scrapbook of the street. "Same fence, every year," he says. "There are eight scraps left, and glue for five. Let us see where they belong."',
  ],
  practice: { title: 'First, the cat', text: 'Turn the wheel. It goes through the seasons and the years.', turn: 'Your turn. Take the wheel back to summer 2025.', done: 'There he is. He sat there all summer.', help: 'Turn the wheel until the date on the scrap comes round. The scrap sticks itself in.', at: 17 },
  visits: [
    { id: 'piece', at: 20, place: 'The broken piece', type: 'solid', links: [1], tool, clue: 'A straight, old gouge, with deep rust only along it.', found: 'The rest of the piece still shines a little.' },
    { id: 'librarian', at: 19, place: 'The librarian', type: 'shaky', links: [2], tool, clue: '"The wall has felt damp for months. I moved the poetry."', found: 'The cookbooks stayed. They are used to steam.' },
    { id: 'reports', at: 2, place: 'Damage reports, 2021', type: 'solid', links: [3], tool, clue: 'Nothing reported on this street.', found: 'The page has a coffee ring and nothing else.' },
    { id: 'inspector', at: 14, place: 'The inspector', type: 'shaky', links: [4], tool, clue: '"There were forty others on that list."', found: 'He still has the pencil. It is very short now.' },
    { id: 'invoice', at: 0, place: 'Fence invoice, 2021', type: 'solid', links: [1], tool, clue: 'Twelve post holes, drilled along this line.', found: 'Paid in full, with a smiling face next to the total.' },
    { id: 'specialist', at: 20, place: 'Rust specialist', type: 'solid', links: [2], tool, clue: '"This began at the scratch, years ago. The rest is healthy."', found: 'She counts the layers of rust with a needle, like rings in a tree.' },
    { id: 'worker', at: 0, place: 'Former fence worker', type: 'shaky', links: [3], tool, clue: '"We touched something. No leak. The boss said cover it."', found: 'He sells ice cream now. He says it is quieter.' },
    { id: 'list', at: 14, place: 'Inspection list, 2024', type: 'solid', links: [4], tool, clue: 'This spot: "odd reading, keep an eye on it".', found: 'Somebody has drawn a small eye beside it.' },
  ],
  causes: [
    { id: 'rust', link: 2, text: 'The small scrape slowly rusted deeper' },
    { id: 'pressure', link: 0, text: 'The water pressure jumped that morning', why: 'The rust is old. Nothing that happened on Sunday caused it.' },
    { id: 'covered', link: 3, text: 'The crew covered it and told nobody' },
    { id: 'old', link: 0, text: 'The pipe was simply too old', why: 'The rest of the pipe is healthy. Age would show everywhere.' },
    { id: 'scrape', link: 1, text: 'A fence post hole scraped the pipe in 2021' },
    { id: 'truck', link: 0, text: 'A heavy truck crushed the pipe', why: 'The gouge is straight and old, and the pipe is not crushed.' },
    { id: 'list', link: 4, text: 'A warning in 2024 was noted but not followed up' },
  ],
  order: {
    title: 'One last thing: what came first?', text: 'Five loose pictures. Stick them in, from the oldest to the newest.', wrong: 'Some of these will not stick there. Try again.', right: 'That is how it went. Five quiet years.',
    moments: { reading: 'Odd reading noted', scrape: 'Post hole scrapes the pipe', burst: 'The pipe bursts', rust: 'The rust grows', cover: 'The crew covers it' },
    shuffled: ['reading', 'burst', 'scrape', 'rust', 'cover'],
  },
  extra: { name: 'Five pictures to put in order', title: 'What came first?', text: 'Cut out the five pictures and mix them. After the board, lay them from the oldest to the newest.', labels: ['Odd reading noted', 'The pipe bursts', 'Post hole scrapes the pipe', 'The rust grows', 'The crew covers it'] },
  closing: { page: 'There is one page left in the book.', bloom: 'The garden is in bloom.', poetry: 'And the poetry is back on its shelf.' },
  endings: {
    closed: ['Case closed', '{detective.short} smooths the last page flat. "Five years in five pictures," he says. "The street told us all of it."'],
    nearly: ['Nearly there', '{detective.short} looks at the empty corner of the page. "Something is missing here. One small scrap."'],
    cold: ['The trail goes cold', '"We have glued the cat over the evidence," says {detective.short}. "It happens. He is a very large cat. Again?"'],
  },
  // Only the review and the facilitator's papers use the working words of the trade.
  review: {
    idea: 'Small damage that nobody reports keeps growing.',
    term: 'In subsurface utility engineering (SUE) this is about utility damage and reporting: a line that has been touched is reported and checked, even when nothing leaks.',
    says: {
      chain: { all: '"All four," says {detective.short}. "One scrape, one shovel of earth, one short pencil. And five years."', some: '"You read the garden well," says {detective.short}. "It had one more thing to say."', wrong: '"This one belongs in another book," says {detective.short}. "Look what the pipe says about it."' },
      walk: { same: '"The same five scraps as mine," says {detective.short}. "And you glue more neatly."', differ: '"The garden tells more than the people in it," says {detective.short}. "I would have cut these out first."' },
      trust: 'You trusted each scrap exactly as far as it could carry you.',
      idea: '{detective.short} closes the scrapbook. "No leak, they said. They were right. For five years they were right."',
    },
    visits: {
      piece: 'steel keeps the mark. The gouge is straight, old, and the only sick place.',
      librarian: 'she felt it on the wall. True, but a feeling cannot say where it began.',
      reports: 'an empty page is a fact too. Nobody wrote anything down.',
      inspector: 'an honest memory, and an understandable one. The list has it in pencil.',
      invoice: 'it puts twelve drill holes on the line of the pipe.',
      specialist: 'she measured the rust itself, so this is more than an opinion.',
      worker: 'he was there, and it cost him something to say it. Still a memory.',
      list: 'the warning is written down, with the year on it.',
    },
  },
  rewind: {
    button: 'Turn back the pages', title: 'Back through the book', intro: 'The pages turn back. You may change one thing.',
    choices: [
      { id: 'report', title: '2021: report the scrape', hint: 'Put the note in the letter box.', done: '"We touched something. No leak. Please come and look."', after: 'Somebody comes the same afternoon. It is a one-hour repair, and the fence worker makes the tea.' },
      { id: 'follow', title: '2024: go back to the odd reading', hint: 'Take the spade to the little flag.', done: 'There it is, still small.', after: 'It is a one-day repair. The poetry never has to move.' },
    ],
    dry: 'The Sunday stays quiet. Somebody reads a poem in the garden.',
    end: '"The best page in the book," says {detective.short}. "Nothing happens on it."',
  },
  teach: {
    plan: [['The call and the cat', 1], ['Five scraps', 6], ['Evidence board', 3], ['Put five moments in order', 1], ['Review', 2], ['Rewind: change one decision', 2]],
    paper: 'On paper, lay out the years 2021 to 2026 on six slips. After each visit the player puts the closed card under the year it belongs to. After the board, hand out the five pictures and let the team lay them from the oldest to the newest. The right order: post hole scrapes the pipe, the crew covers it, the rust grows, odd reading noted, the pipe bursts.',
    rewind: 'Ask the team to choose one of these, then read what happens. In 2021 it is a one-hour repair. In 2024 it is a one-day repair.',
    questions: ['There was no leak. Why did the crew think that was good enough?', 'Forty places on one list. How would you choose where to go first?', 'What would make it easy for a crew to say "we touched something"?'],
    ideas: [['It did not leak, so nothing happened.', 'The scrape took the skin off the steel. The rust did the rest, slowly.'], ['It burst on Sunday, so the cause was on Sunday.', 'Sunday was only the day it became visible.'], ['Old pipes burst, that is all.', 'The rest of this pipe was healthy. Only the scraped line was thin.']],
  },
};
