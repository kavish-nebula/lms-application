import { doIt, pane, q, rowsOf, scene, wstep } from '../../helpers.mjs'

/* ───────── Claude Code: the worked example acted out in a terminal, and a task done in the real one ─────────
   One story per field, in the same six scenes: code with no plan, then memory, plan, a failing
   test, the diff and the pull request. `seen` is what the terminal shows in them. The test counts
   and pull request numbers match the lessons and the audio overview: change them together.
   `task` is the practice in the real tool. Its answers are counted from its own file below, so
   they cannot drift apart. */

/** Pairs of bookings in one room that overlap. By default a touching or a cancelled booking is no clash. */
function clashes(rows, { touching = false, cancelled = false }) {
  const list = rows.filter((r) => cancelled || r[4] !== 'cancelled')
  const over = ([, room, a, b], [, room2, c, d]) => room === room2 && (touching ? a <= d && c <= b : a < d && c < b)
  return String(list.flatMap((x, i) => list.slice(i + 1).filter((y) => over(x, y))).length)
}

const SHIFT = { early: [8, 16], late: [13, 21], night: [20, 32] }

/** Times one person has under 12 hours between two shifts. sameDay: a night wrongly ends on its own date. */
function shortRests(rows, { sameDay = false, twelve = false }) {
  const hour = (date) => Date.parse(date) / 3600000
  const all = rows.map(([, who, date, kind]) => ({ who, start: hour(date) + SHIFT[kind][0], end: hour(date) + SHIFT[kind][1] - (sameDay && kind === 'night' ? 24 : 0) }))
  return String(all.filter((s, i) => all[i - 1]?.who === s.who && (twelve ? s.start - all[i - 1].end <= 12 : s.start - all[i - 1].end < 12)).length)
}

/** The list in units with two decimals. By default credit notes come off and void lines are left out. */
function invoiceTotal(rows, { added = false, ignored = false, voided = false }) {
  const n = rows.filter((r) => voided || r[4] !== 'void').reduce((sum, [, , kind, amount]) => sum + (kind === 'invoice' || added ? 1 : ignored ? 0 : -1) * Number(amount), 0)
  return (n / 100).toFixed(2)
}

const FIELDS = {
  general: {
    problem: 'The office has a web page for booking rooms. It accepts two bookings for the same room at the same time. You have never seen its code. Use Claude Code to fix it, from the first question to a pull request that a colleague reviews. At each step, you decide what to do.',
    file: 'roombook',
    wish: 'stop double bookings',
    wrong: '~ Changed 9 files, 312 new lines\n! The page now says “Booking failed”\n! Ran no tests\n! All done!',
    wrongMarks: [['✗', '312 lines to read, and no plan'], ['✗', 'It does not say why it failed'], ['✗', 'It says “done”, but nothing was tested']],
    offLimits: 'the real bookings',
    plan: 'Read how a booking gets from the page to the file. Propose how to refuse a clash. No code yet.',
    planMark: '“Booking failed” does not say why',
    fixes: [['Message', 'Say which booking is in the way and when it ends.'], ['You know', 'Ignore bookings marked cancelled.']],
    tests: 'Write them first. Include 10 to 11 followed by 11 to 12, which must be allowed.',
    knowledge: 'A cancelled booking stays in the file, marked as cancelled. It must not block the room. The code does not say that, but you know it.',
    fail: '~ Wrote the tests, then the code\n~ Ran npm test\n30 passed, 1 failed\n! 11:00 to 12:00 refused\n! In the way: 10:00 to 11:00',
    failWhy: 'A meeting from 11 to 12 is refused because another one ends at 11. The code treats two meetings that only touch as a clash.',
    failAsk: 'One test fails. A meeting that starts exactly when another one ends is refused. What do you tell Claude?',
    failWrong: 'Then the mistake stays in the code. Nobody could book a room straight after another meeting.',
    green: '= 31 passed. Typecheck clean.\n~ You run /diff\n= 3 files changed, as planned',
    gap: 'Moving a booking skips the check',
    gapWhy: 'The check runs only when somebody saves a new booking. But people also move bookings, and a different part of the file does that. Somebody could book 9 o’clock, and then move it on top of the 11 o’clock meeting.',
    gapAsk: 'All tests pass, but there is no check when somebody moves a booking. What do you tell Claude?',
    more: 'Check moved bookings too, but a booking must not clash with itself. Add a test for each and show me the output.',
    after: '= Refuses clashes, new or moved\n= Names the booking in the way\n= 33 passed. Typecheck clean.',
    afterMark: 'Moved bookings are checked too',
    yourTurn: 'Choose one small change to a page or tool that you may work on, or use a practice project. Run /init and shorten the result to under 30 lines. Use /plan before any code. Ask for a failing test first. Before you commit, write down one thing that the tests did not check.',
    seen: {
      files: 'app/Book.tsx | +96 -18\nserver/bookings.ts | +74 -21\nlib/times.ts | +38 -5\napp/Calendar.tsx | +41 -12\n! 5 more files | +63 -9',
      memory: '# roombook\n- npm test runs the tests\n- npm run typecheck before a commit\n- lib/times.ts compares all times\n- Never open data/live/',
      read: '~ Read Book.tsx, bookings.ts and times.ts',
      plan: ['1. A helper finds bookings that overlap', '2. The server refuses a clash', '! 3. The page says “Booking failed”', '4. Tests at the end'],
      better: ['1. Tests first', '2. Same room, overlapping, not cancelled', '3. The server names the booking in the way', '4. The page shows that message'],
      test: ['bookings.test.ts', "test('back to back is allowed', () => {\n  book('Blue room', '10:00', '11:00')\n  const next = book('Blue room', '11:00', '12:00')\n!   expect(next.allowed).toBe(true)\n})"],
      diff: '@ server/bookings.ts\n  function createBooking(b) {\n+   const clash = findClash(b)\n+   if (clash) return refuse(clash)\n    save(b)\n  }\n!  function moveBooking(b) {\n!    save(b)\n  }',
      push: 'git push -u origin fix/booking-clashes',
      pr: ['Pull request #57', '# Refuse bookings that clash\n- New and moved bookings are both checked\n- The page names the booking in the way\n- 33 tests pass, output attached\n= - Waiting for a colleague to approve'],
    },
    task: {
      name: 'bookings',
      many: 'room bookings',
      memory: '# Practice: room bookings\n- bookings.csv holds made-up bookings. Never change it.\n- Install nothing. Use only what this computer already has.\n- A cancelled booking never blocks a room.',
      wish: 'Write one small script that finds clashes in bookings.csv: two bookings for the same room at overlapping times. Print each clash, then the number of clashes.',
      cases: 'a cancelled booking, and a booking that starts exactly when another ends',
      plan: ['1. Read bookings.csv, skip cancelled bookings', '! 2. A booking that starts when another ends is a clash', '3. Print each pair, then the number', '4. Test both cases first'],
      fix: 'A booking may start at the minute another one ends. That is not a clash.',
      right: '= 2. A booking that starts when another ends is fine',
      check: 'Does it say that 10 to 11 and 11 to 12 in the same room are fine?',
      verify: 'Pick one clash it printed and one pair it left out, and look both up in bookings.csv.',
      run: 'find-clashes',
      said: (n) => `Blue: B-02 and B-03\nBlue: B-03 and B-04\nGreen: B-07 and B-08\n…\n${n} clashes`,
      ask: 'How many clashes should the script find?',
      file: `booking,room,starts,ends,status
B-01,Blue,2025-03-03 09:00,2025-03-03 10:00,confirmed
B-02,Blue,2025-03-03 10:00,2025-03-03 11:00,confirmed
B-03,Blue,2025-03-03 10:30,2025-03-03 11:30,confirmed
B-04,Blue,2025-03-03 11:30,2025-03-03 12:30,confirmed
B-05,Blue,2025-03-03 14:00,2025-03-03 15:00,cancelled
B-06,Blue,2025-03-03 14:00,2025-03-03 15:00,confirmed
B-07,Green,2025-03-03 09:00,2025-03-03 10:30,confirmed
B-08,Green,2025-03-03 10:00,2025-03-03 11:00,confirmed
B-09,Green,2025-03-03 11:00,2025-03-03 12:00,confirmed
B-10,Green,2025-03-03 13:00,2025-03-03 14:00,cancelled
B-11,Green,2025-03-03 13:30,2025-03-03 14:30,confirmed
B-12,Quiet,2025-03-03 09:00,2025-03-03 12:00,confirmed
B-13,Quiet,2025-03-03 10:00,2025-03-03 10:30,confirmed
B-14,Quiet,2025-03-03 12:00,2025-03-03 13:00,confirmed
B-15,Quiet,2025-03-03 15:00,2025-03-03 16:00,confirmed
B-16,Quiet,2025-03-03 15:30,2025-03-03 16:30,confirmed`,
      why: 'There are 4 clashes: B-02 with B-03, B-07 with B-08, B-12 with B-13, and B-15 with B-16. Cancelled bookings do not count. Two bookings that only touch do not count either.',
      count: (rows) => clashes(rows, {}),
      missed: [
        [(rows) => clashes(rows, { touching: true }), 'You also counted bookings that only touch, such as B-01 and B-02. A booking may start at the minute another one ends. Tell Claude this, and ask for a test that checks it.'],
        [(rows) => clashes(rows, { cancelled: true }), 'You also counted the cancelled bookings, B-05 and B-10. A cancelled booking never blocks a room, and CLAUDE.md says so. Ask Claude to read it again.'],
        [(rows) => clashes(rows, { touching: true, cancelled: true }), 'You also counted bookings that only touch, and cancelled bookings. Neither of these is a clash.'],
      ],
    },
  },

  health: {
    problem: 'The clinic has a web page where staff swap shifts. It saves a swap without looking at the shifts before and after it. It should warn when somebody has less than 12 hours of rest, which is this clinic’s own rule. You have never seen its code. Use Claude Code to change it, from the first question to a pull request that a colleague reviews. At each step, you decide what to do.',
    file: 'shift-swap',
    wish: 'check rest on shift swaps',
    wrong: '~ Changed 9 files, 312 new lines\n! The page now says “Swap not allowed”\n! Ran no tests\n! All done!',
    wrongMarks: [['✗', '312 lines to read, and no plan'], ['✗', 'The nurse in charge decides this, not the page'], ['✗', 'It says “done”, but nothing was tested']],
    offLimits: 'the folder with the published rotas',
    plan: 'Read what happens when two people swap. Propose how to find less than 12 hours of rest. No code yet.',
    planMark: 'The page must not refuse. It must warn',
    fixes: [['Warn', 'Never refuse. Save it as waiting for the nurse in charge, and show the hours of rest.'], ['You know', 'A night runs 20:00 to 08:00 the next day.']],
    tests: 'Write them first, with made-up staff. Include a night followed by a late.',
    knowledge: 'On a hard night, the nurse in charge may accept a short rest and arrange cover later. Also, a night shift starts on one day and ends on the next. The code does not say these things, but you know them.',
    fail: '~ Wrote the tests, then the code\n~ Ran npm test\n26 passed, 1 failed\n! Monday night, then Tuesday late\n! Expected 5 hours of rest, got 29',
    failWhy: 'Monday night ends on Tuesday at 08:00, and the late starts at 13:00. That is 5 hours. The code says 29, because it ended the night on Monday morning.',
    failAsk: 'One test fails. After a night shift, the code counts 29 hours of rest, not 5. What do you tell Claude?',
    failWrong: 'Then the mistake stays in the code. The page would give no warning about the same kind of swap that made somebody exhausted.',
    green: '= 27 passed. Typecheck clean.\n~ You run /diff\n= 3 files changed, as planned',
    gap: 'Nothing checks the colleague’s rest',
    gapWhy: 'The check looks at the person who asked for the swap. But a swap changes the shifts of two people. The colleague who said yes also gets a new shift, and nothing checks their rest.',
    gapAsk: 'All tests pass, but the page checks only the person who asked. What do you tell Claude?',
    more: 'Check the colleague who said yes too, and say who the warning is about. Add a test where only the colleague has too little rest, and show me the output.',
    after: `= Warns when either person has too little rest
= The nurse in charge decides
= 28 passed. Typecheck clean.`,
    afterMark: 'Both people are checked',
    yourTurn: 'Choose one small change to a staff tool with no patient information in it, or use a practice project. Run /init and shorten the result to under 30 lines. Use /plan before any code. Ask for a failing test first. Before you commit, write down one thing that the tests did not check.',
    seen: {
      files: 'app/Swap.tsx | +96 -18\nserver/swaps.ts | +74 -21\nlib/shifts.ts | +38 -5\napp/Rota.tsx | +41 -12\n! 5 more files | +63 -9',
      memory: '# shift-swap\n- npm test runs the tests\n- npm run typecheck before a commit\n- 12 hours of rest is our own rule\n- Never open rota/published/',
      read: '~ Read Swap.tsx, swaps.ts and shifts.ts',
      plan: ['1. A helper counts hours between two shifts', '2. The server refuses a short rest', '! 3. The page says “Swap not allowed”', '4. Tests at the end'],
      better: ['1. Tests first, nights included', '2. Hours from the end of one shift to the next', '3. A short rest is saved as waiting', '4. The page shows the hours and who decides'],
      test: ['swaps.test.ts', "test('a night ends the next day', () => {\n  const night = shift('Monday', '20:00', '08:00')\n  const late = shift('Tuesday', '13:00', '21:00')\n!   expect(hoursOfRest(night, late)).toBe(5)\n})"],
      diff: '@ server/swaps.ts\n  function requestSwap(swap) {\n+   const rest = hoursOfRest(swap.askedBy)\n+   if (rest < 12) swap.status = \'waiting\'\n!    // swap.colleague is never checked\n    save(swap)\n  }',
      push: 'git push -u origin feat/rest-warning',
      pr: ['Pull request #41', '# Warn when a swap leaves a short rest\n- Both people in the swap are checked\n- The nurse in charge decides\n- 28 tests pass, output attached\n= - Waiting for a colleague to approve'],
    },
    task: {
      name: 'rota',
      many: 'shifts',
      memory: '# Practice: a rota\n- rota.csv holds made-up shifts. Never change it.\n- Install nothing. Use only what this computer already has.\n- early 08:00 to 16:00, late 13:00 to 21:00, night 20:00 to 08:00\n- Less than 12 hours of rest is short. Exactly 12 is enough.',
      wish: 'Write one small script that reads rota.csv and finds every time somebody has less than 12 hours of rest between two of their shifts. Print each one with the hours, then the number.',
      cases: 'a night shift, and a rest of exactly 12 hours',
      plan: ['1. Read rota.csv and the shift times in CLAUDE.md', '! 2. Each shift ends on the date in its row', '3. Print each short rest, then the number', '4. Test both cases first'],
      fix: 'A night shift ends at 08:00 the next day, not on the date in its row.',
      right: '= 2. A night ends at 08:00 the next day',
      check: 'Does it say that a night shift ends the next morning?',
      verify: 'Pick one short rest it printed and one night shift it left out. Look both up in rota.csv.',
      run: 'find-short-rests',
      said: (n) => `Nurse A: 11 hours before the early on 4 March\nCarer D: 11 hours before the early on 6 March\n…\n${n} short rests`,
      ask: 'How many short rests should the script find?',
      file: `shift,who,date,kind
R-01,Nurse A,2025-03-03,late
R-02,Nurse A,2025-03-04,early
R-03,Nurse A,2025-03-06,early
R-04,Nurse B,2025-03-03,night
R-05,Nurse B,2025-03-04,late
R-06,Nurse B,2025-03-05,late
R-07,Nurse C,2025-03-03,night
R-08,Nurse C,2025-03-04,night
R-09,Nurse C,2025-03-05,night
R-10,Nurse C,2025-03-07,late
R-11,Carer D,2025-03-04,early
R-12,Carer D,2025-03-05,late
R-13,Carer D,2025-03-06,early
R-14,Carer E,2025-03-05,night
R-15,Carer E,2025-03-06,late
R-16,Carer E,2025-03-07,early
R-17,Nurse F,2025-03-05,early
R-18,Nurse F,2025-03-05,night
R-19,Nurse F,2025-03-07,early`,
      why: 'There are 6. After a late and then an early, there are 11 hours of rest (Nurse A, Carer D, Carer E). After a night and then a late, there are 5 (Nurse B, Carer E). Nurse F has 4 hours between two shifts on one day. Exactly 12 hours, as between Nurse C’s nights, is enough.',
      count: (rows) => shortRests(rows, {}),
      missed: [
        [(rows) => shortRests(rows, { sameDay: true }), 'You missed Nurse B and Carer E, who go from a night to a late with 5 hours of rest. The script ends a night on the date in its row. Tell Claude that a night ends the next morning, and ask for a test that checks it.'],
        [(rows) => shortRests(rows, { twelve: true }), 'You also counted Nurse C’s nights, with exactly 12 hours between them. Exactly 12 is enough, and CLAUDE.md says so. Ask Claude to read it again.'],
      ],
    },
  },

  finance: {
    problem: 'The finance team needs a Download CSV button on its invoices page. A CSV is a simple table file that a spreadsheet can open. The file must have the same total as the page, and it must open without problems. You have never seen the code. Use Claude Code to add the button, from the first question to a pull request that a colleague reviews. At each step, you decide what to do.',
    file: 'invoicer',
    wish: 'add a CSV export',
    wrong: '~ Changed 9 files, 312 new lines\n! 1,250.00 is exported as 125000\n! Ran no tests\n! All done!',
    wrongMarks: [['✗', '312 lines to read, and no plan'], ['✗', 'Amounts are a hundred times too big'], ['✗', 'It says “done”, but nothing was tested']],
    offLimits: 'the folder with the closed months',
    plan: 'Read how the invoices page gets its list and total. Propose a CSV export that keeps the filters. No code yet.',
    planMark: '1,250.00 would appear as 125000',
    fixes: [['Amounts', 'Write 1250.00, using formatAmount().'], ['You know', 'The file must add up to the total on the page for the same filters.']],
    tests: 'Write them first, with made-up data. Include a credit note and names with commas.',
    knowledge: 'The first thing you would do with the file is add it up and compare it with the page. You also know what usually makes the totals different: credit notes, and customer names with commas in them.',
    fail: '~ Wrote the tests, then the code\n~ Ran npm test\n35 passed, 1 failed\n! Page total: 48,120.00\n! File adds up to: 48,620.00',
    failWhy: 'The file is 500.00 too high. That is twice the made-up credit note of 250.00. The code added the credit note, but it should take it off.',
    failAsk: 'One test fails. The file is 500.00 higher than the page, and there is one credit note of 250.00. What do you tell Claude?',
    failWrong: 'Then the mistake stays in the code. Every file with a credit note would be wrong, and the tests would still pass.',
    green: '= 36 passed. Typecheck clean.\n~ You run /diff\n= 3 files changed, as planned',
    gap: 'A name starting with = runs as a formula',
    gapWhy: 'Customers type their own names. If a name starts with an equals sign, the spreadsheet runs it as a formula. This happens when a colleague opens the file. It is called CSV injection or formula injection.',
    gapAsk: 'All tests pass, but a customer name that starts with = would run as a formula. What do you tell Claude?',
    more: 'Put a single quote before any text field that starts with =, +, - or @. Do not change the amounts. Add a test and show me the output.',
    after: `= The file has the same total as the page
= Names can’t run as formulas
= 37 passed. Typecheck clean.`,
    afterMark: 'Safe to open in a spreadsheet',
    yourTurn: 'Choose one small change to a finance tool that you may work on. Or use a practice project with made-up figures. Run /init and shorten the result to under 30 lines. Use /plan before any code. Ask for a failing test on a total first. Before you commit, write down one thing that the tests did not check.',
    seen: {
      files: 'app/Invoices.tsx | +96 -18\nserver/invoices.ts | +74 -21\nlib/csv.ts | +38 -5\napp/Filters.tsx | +41 -12\n! 5 more files | +63 -9',
      memory: '# invoicer\n- npm test runs the tests\n- npm run typecheck before a commit\n- Amounts are stored in hundredths\n- Never open data/closed/',
      read: '~ Read Invoices.tsx, invoices.ts and filters.ts',
      plan: ['1. An export route with sign-in and filters', '! 2. A helper writes amounts as stored', '3. A Download CSV button', '4. Tests at the end'],
      better: ['1. Tests first, totals included', '2. Safe quoting, amounts as 1250.00', '3. Sign-in and the page’s own filters', '4. The Download CSV button'],
      test: ['export.test.ts', "test('file and page agree', () => {\n  const march = { month: '2025-03' }\n  const page = invoicePage(march).total\n!   expect(sumOf(exportCsv(march))).toBe(page)\n})"],
      diff: '@ server/export.ts\n  for (const inv of invoices) {\n+   const amount = formatAmount(inv.amount)\n!+   row.push(inv.customerName)\n+   row.push(amount)\n  }',
      push: 'git push -u origin feat/invoice-csv-export',
      pr: ['Pull request #86', '# Download CSV on the invoices page\n- The file agrees with the page total\n- Names cannot run as formulas\n- 37 tests pass, output attached\n= - Waiting for a colleague to approve'],
    },
    task: {
      name: 'invoices',
      many: 'invoices and credit notes',
      memory: '# Practice: an invoice list\n- invoices.csv is made up. Never change it.\n- Install nothing. Use only what this computer already has.\n- Amounts are in hundredths: 125000 means 1250.00\n- Leave out every line marked void.',
      wish: 'Write one small script that reads invoices.csv and prints a total for each customer, then the total of the whole list, as amounts like 1250.00.',
      cases: 'a credit note, and a line marked void',
      plan: ['1. Read invoices.csv, skip lines marked void', '! 2. Add up the amount column', '3. Print each customer, then the total', '4. Test both cases first'],
      fix: 'A credit note is money we give back. Take it off the total, do not add it.',
      right: '= 2. Add invoices, take credit notes off',
      check: 'Does it say that a credit note is taken off?',
      verify: 'Pick one customer with a credit note, and work out their total by hand from invoices.csv.',
      run: 'add-up-invoices',
      said: (n) => `Holm Studio: 601.00\nLarch Clinic: 3002.00\nNorthgate Cafe: 1500.00\n…\nTotal: ${n}`,
      ask: 'What total should the script print for the whole list?',
      file: `number,customer,kind,amount,status
V-01,Northgate Cafe,invoice,125000,sent
V-02,Holm Studio,invoice,48050,sent
V-03,Holm Studio,credit note,12050,sent
V-04,Larch Clinic,invoice,210000,sent
V-05,Pine Street School,invoice,64000,void
V-06,Northgate Cafe,credit note,25000,sent
V-07,Quay Books,invoice,37500,sent
V-08,Larch Clinic,invoice,90200,sent
V-09,Quay Books,credit note,7500,void
V-10,Pine Street School,invoice,82000,sent`,
      why: 'The total is 5,557.00. The invoices add up to 5,927.50, and the two credit notes take off 370.50. The two void lines do not count.',
      count: (rows) => invoiceTotal(rows, {}),
      missed: [
        [(rows) => invoiceTotal(rows, { added: true }), 'You added the two credit notes, but they must come off the total. So your total is too high by twice their value. Tell Claude what a credit note is, and ask for a test that checks it.'],
        [(rows) => invoiceTotal(rows, { ignored: true }), 'You left the credit notes out. They are money you give back, so they come off the total.'],
        [(rows) => invoiceTotal(rows, { voided: true }), 'You also counted the two lines marked void. CLAUDE.md says to leave them out. Ask Claude to read it again.'],
        [(rows) => String(Number(invoiceTotal(rows, {})) * 100), 'The sum is right, but it is in hundredths. CLAUDE.md says how amounts are stored. Ask Claude to print it like 1250.00.'],
      ],
    },
  },

  it: {
    problem: 'A service called relay sends each webhook only once. If the customer’s endpoint is down for a minute, the event is lost. You have never worked on this code. Use Claude Code to add retries, from the first question to a pull request that a colleague reviews. At each step, you decide what to do.',
    file: 'relay',
    wish: 'add webhook retries',
    wrong: '~ Changed 9 files, 312 new lines\n! Retries everything, with setTimeout\n! Ran no tests\n! All done!',
    wrongMarks: [['✗', '312 lines to read, and no plan'], ['✗', 'Waiting retries are lost at the next deploy'], ['✗', 'It says “done”, but nothing was tested']],
    offLimits: 'the data team’s migrations folder',
    plan: 'Read how a webhook gets from the event to the endpoint. Propose how to retry failed deliveries. No code yet.',
    planMark: 'A 400 will fail the same way five times',
    fixes: [['Retry', 'Timeouts, 5xx and 429 only. Honour Retry-After.'], ['You know', 'Keep the same event ID on every attempt. Receivers use it to drop duplicates.']],
    tests: 'Write them first, with fake timers. No new libraries.',
    knowledge: 'Customers use the event ID to find and drop duplicates. So every attempt must have the same ID. The code does not say that, but you know it.',
    fail: '~ Wrote the tests, then the code\n~ Ran npm test\n41 passed, 1 failed\n! 429 with Retry-After: 120\n! Expected 120000 ms, got 10000',
    failWhy: 'The endpoint asked for two minutes. The code waits its usual ten seconds, because it never reads the Retry-After header.',
    failAsk: 'One test fails. A 429 asks for 120 seconds, but the code waits only 10. What do you tell Claude?',
    failWrong: 'Then the bug stays in the code. The endpoint asked for two minutes, but we would call it again after ten seconds.',
    green: '= 42 passed. Typecheck clean.\n~ You run /diff\n= 3 files changed, as planned',
    gap: 'Customer tokens appear in the logs',
    gapWhy: 'The headers hold the customer’s own Authorization token and your signature. Customers also put keys in URLs. With five attempts for each delivery, every failure would write them to the logs again and again.',
    gapAsk: 'All tests pass, but every failed delivery logs the customer’s token. What do you tell Claude?',
    more: 'Log only the delivery ID, host, status and attempt. Add a test that no header value reaches the log, and show me the output.',
    after: `= Retries only failures that can recover
= No secrets in the logs
= 43 passed. Typecheck clean.`,
    afterMark: 'No tokens in the logs',
    yourTurn: 'Choose one small ticket in your own repository. Run /init and shorten the result to under 30 lines. Use /plan before any code. Ask for a failing test first. Before you commit, write down one thing that the tests did not check.',
    seen: {
      files: 'server/send.ts | +96 -18\nserver/deliver.ts | +74 -21\nserver/queue.ts | +38 -5\napp/Deliveries.tsx | +41 -12\n! 5 more files | +63 -9',
      memory: '# relay\n- npm test runs the tests\n- npm run typecheck before a commit\n- Background work goes through queue.ts\n- Never edit server/db/migrations/',
      read: '~ Read send.ts, queue.ts and deliver.ts',
      plan: ['1. Wait 10 s, then double, five attempts', '! 2. Retry anything that is not a 2xx', '3. Show attempts on the deliveries page', '4. Tests at the end'],
      better: ['1. Tests first', '2. Which failures to retry, and when', '3. Requeue with the original event ID', '4. Attempts on the deliveries page'],
      test: ['retry.test.ts', "test('honours Retry-After on 429', () => {\n  const res = reply(429, { 'Retry-After': '120' })\n!   expect(nextDelay(res, 1)).toBe(120_000)\n})"],
      diff: '@ server/deliver.ts\n  const res = await post(url, body, headers)\n+  if (shouldRetry(res)) {\n+    requeue(event.id, nextDelay(res, attempt))\n+  }\n!+  if (!res.ok) log.warn({ url, headers })',
      push: 'git push -u origin feat/webhook-retries',
      pr: ['Pull request #218', '# Retry failed webhook deliveries\n- Timeouts, 5xx and 429 only, same event ID\n- Logs hold no URL and no headers\n- 43 tests pass, output attached\n= - Waiting for a teammate to approve'],
    },
    task: {
      name: 'deliveries',
      many: 'webhook deliveries',
      memory: '# Practice: webhook deliveries\n- deliveries.csv is made up. Never change it.\n- Install nothing. Use only what this computer already has.\n- Never call a real endpoint.\n- A timeout has no status code: the file says timeout.',
      wish: 'Write one small script that reads deliveries.csv and prints which deliveries should be tried again, with the reason, then the number.',
      cases: 'a 429, a 404, and a timeout',
      plan: ['1. Read deliveries.csv', '! 2. Try again anything that is not a 2xx', '3. Print each one with its reason, then the number', '4. Test all three cases first'],
      fix: 'Try again only what can recover: timeouts, 5xx and 429. Any other 4xx fails the same way every time.',
      right: '= 2. Try again timeouts, 5xx and 429 only',
      check: 'Does it say that a 404 is not tried again, and that a 429 is?',
      verify: 'Pick one delivery it printed and one failed delivery it left out, and look both up in deliveries.csv.',
      run: 'plan-retries',
      said: (n) => `D-02: 500, server error\nD-03: 404, not found\nD-04: 429, too many requests\n…\n${n} deliveries to try again`,
      ask: 'How many deliveries should the script try again?',
      file: `delivery,event,status
D-01,order.paid,200
D-02,order.paid,500
D-03,order.sent,404
D-04,refund.made,429
D-05,order.paid,timeout
D-06,order.sent,200
D-07,order.paid,503
D-08,refund.made,400
D-09,order.sent,429
D-10,order.paid,401
D-11,order.sent,timeout
D-12,refund.made,204
D-13,order.paid,502
D-14,order.sent,422
D-15,refund.made,200
D-16,order.paid,500
D-17,order.sent,timeout`,
      why: 'There are 9: four 5xx errors, three timeouts and two 429s. The other four failures (400, 401, 404 and 422) would only fail again in the same way.',
      count: (rows) => String(rows.filter(([, , s]) => s === 'timeout' || s === '429' || s >= '500').length),
      missed: [
        [(rows) => String(rows.filter(([, , s]) => !s.startsWith('2')).length), 'You also counted every other failure that is not a 2xx. But a 404 or a 401 fails the same way every time. Tell Claude which failures can recover, and ask for a test that checks it.'],
        [(rows) => String(rows.filter(([, , s]) => s === 'timeout' || (s >= '500' && s < '600')).length), 'You left out the 429s. A 429 means “too many requests, try later”. So these are deliveries you must try again.'],
        [(rows) => String(rows.filter(([, , s]) => s === '429' || (s >= '500' && s < '600')).length), 'You left out the timeouts. They have no status code, so the script skipped them. The endpoint may work again in a minute.'],
      ],
    },
  },
}

const TAKEAWAY = 'Claude Code helps you most when you do the parts that only you can do. Write down what it cannot find in the code. Agree the plan. Give it a check that passes or fails. Then read the diff, and think about the people who will use it.'

const APPROVE = ['Yes, and use auto mode', 'Yes, manually approve edits', 'No, keep planning']
const approve = (lines, press, early = false) => pane('ask', 'Ready to code?', [...lines, 'Would you like to proceed?'].join('\n'), { buttons: APPROVE.map((b, i) => (i === press ? `*${b}` : b)), early })
const PLANNING = '⏸ plan mode on (shift+tab to cycle)'

function taskOf(f) {
  const t = f.task
  const data = `${t.name}.csv`
  const rows = rowsOf(t.file)
  return doIt(
    'Use Claude Code to build one small script. You give it a memory file, correct its plan, and check the result yourself.',
    {
      tool: 'Claude Code',
      ui: 'claude-code',
      minutes: 15,
      need: ['Claude Code on your computer. You need a paid Claude plan or prepaid Console credit, because the free plan does not include it', 'An empty folder, and the two small made-up files from the first steps. Do not use anything real from your work'],
      links: [['Install Claude Code', 'https://code.claude.com/docs/en/quickstart'], ['What each mode allows', 'https://code.claude.com/docs/en/permission-modes']],
      steps: [
        ['Make a practice folder', `Create an empty folder called ${t.name}-practice and save this file in it. It holds made-up ${t.many}.`, { file: [data, t.file] }],
        ['Give it a memory file', 'Save this second file in the same folder. Claude reads CLAUDE.md at the start of every session. So you do not have to say these things again.', { file: ['CLAUDE.md', t.memory] }],
        ['Start it in plan mode', 'Open a terminal, the window where you type commands, in that folder. Then run this. In plan mode Claude reads your files and writes a plan, but it does not edit them. First it asks if you trust the folder. You made it yourself, so say yes.', {
          copy: 'claude --permission-mode plan',
          stuck: 'You cannot find the terminal? In the Claude desktop app, open the Code tab, choose the folder and set the mode to Plan. If the computer does not know the command “claude”, install Claude Code first with the link above.',
        }],
        ['Ask for a plan', `Paste this. It says what you want. It also names the difficult cases: ${t.cases}.`, {
          copy: `${t.wish} Say in your plan how you treat ${t.cases}, and write a test for each of them first.`,
          pane: approve(t.plan.map((l) => l.replace(/^! /, '')), -1),
        }],
        ['Correct the plan before any code is written', `Read the plan before you answer. ${t.check} If not, choose “No, keep planning” and send the line below. When the plan is right, choose “Yes, manually approve edits”.`, {
          copy: t.fix,
          pane: approve(t.plan.map((l) => (l.startsWith('! ') ? t.right : l)), 1),
          stuck: 'Answer with the arrow keys and Enter. Do not press Shift+Tab here, because that approves the plan.',
        }],
        ['Read each question before you say yes', `Claude now shows you every file before it writes it. It also asks before it runs a command. Say yes when it wants to write the script or run it. Say no when it wants to change ${data} or install something. CLAUDE.md does not allow that.`, {
          pane: pane('ask', 'Bash command', `${t.run}\nRun the script on ${data}\nDo you want to proceed?`, { buttons: ['Yes', 'Yes, and don’t ask again for this command', 'No'] }),
          stuck: 'If it wants to install something, choose No. Tell it to use only what the computer already has.',
        }],
        ['Check the number yourself', `Tests prove only what they check, so look at the result yourself. ${t.verify} Then type /exit to leave.`, {
          pane: pane('doc', t.run, t.said(t.missed[0][0](rows))),
          recorded: true,
          stuck: 'If a line looks wrong, tell Claude what you saw and what it should be. Ask for a test that proves the fix.',
        }],
      ],
      sample: 'The screens below come from somebody who approved the first plan and did not do step 5. Save the file from step 1 and look at their screens. Then work out the number that their script should have printed.',
      ask: t.ask,
      accept: [t.count(rows)],
      near: t.missed.map(([count, say]) => [[count(rows)], say]),
    },
    {
      see: [2, 2],
      hints: [`Read the plan again. What does it do with ${t.cases}?`, `Read ${data} line by line and count for yourself. The file is short, so this does not take long.`],
      explain: `${t.why} Four things keep you safe when you work fast with Claude Code. Give it a memory file with what it cannot find in the code. Correct the plan before any code is written. Read every question before you answer. And check the result yourself at the end. The same steps work in a project with ten thousand files.`,
    },
  )
}

function workedOf(f) {
  const start = [['Plan mode', f.plan]]
  const agreed = [...start, ...f.fixes, ['Tests', f.tests]]
  const keep = ['You', 'Keep the test. Fix the code.']
  const all = [...agreed, keep, ['Gap', f.more], ['Ship', 'Create a branch, commit, push and open a pull request.']]
  const shot = (head, o) => scene(head, { ui: 'claude-code', app: 'Claude Code', file: f.file, ...o })
  const v = f.seen
  return {
    problem: f.problem,
    takeaway: TAKEAWAY,
    yourTurn: f.yourTurn,
    steps: [
      wstep('See what happens without a plan', 'Claude Code can write a lot of code in a minute, and that can be a problem. Without a plan, Claude guesses how to do the job. Before you see that guess, it is already in nine files. Reading and correcting all that takes much longer than agreeing a plan first.', {
        scene: shot(['One short request.', '312 lines of code.'], { parts: [['', f.wish]], status: '⏵⏵ auto mode on (shift+tab to cycle)', reply: f.wrong, panes: [pane('files', 'Changes that nobody has read', v.files)], marks: f.wrongMarks }),
        say: "That was fast. You type a few words, and hundreds of lines come back. But nobody agreed how it should work, and nothing was tested. One of the guesses is already wrong, and now you have to find it in all this code. So let's start again, and spend one minute on a plan first.",
      }),
      wstep('Give it a memory file, then ask for a plan', `Run /init once. Then shorten the result, and keep only what Claude cannot see in the code. Some rules must work every time. So also protect ${f.offLimits} with a deny rule in .claude/settings.json. Then use plan mode. Claude reads the code and writes a plan. It edits nothing until you approve.`, {
        think: q('That is a lot of code to check and correct. What should you ask for first?', ['Read the code and write a plan, no code yet', 'Now you can correct the idea before any code is written.'], [
          ['The same thing, but one file at a time', 'The pieces are smaller, but nobody has agreed how to do it. The wrong guess is still in there.'],
          ['An explanation of all the new lines', 'You would spend the afternoon reading about a solution that you never chose.'],
        ]),
        scene: shot(['Give it a memory file.', 'Ask for a plan.'], { parts: start, status: PLANNING, reply: v.read, panes: [pane('file', 'CLAUDE.md', v.memory, { early: true }), approve(v.plan, -1)], marks: [['✓', 'Four lines to read, and no code yet'], ['✗', f.planMark]] }),
        say: "The memory file holds what Claude can't find in the code. These are your commands, your rules, and what it must never touch. Then you use plan mode. Claude reads the real code, and gives you a few lines instead of hundreds. Look, the wrong guess is still there. But now it's only one line, and you can see it.",
      }),
      wstep('Correct the plan before any code is written', `${f.knowledge} So you choose “No, keep planning”. You add what is missing, and ask for the tests first. Then you choose “manually approve edits”. You do not know this code yet, so you want to see the first changes.`, {
        scene: shot(['Correct the plan.', 'There is no code yet.'], { parts: agreed, fresh: 3, status: PLANNING, reply: '~ Updated the plan with your points', panes: [approve(v.plan, 2, true), approve(v.better, 1)], marks: [['✓', 'Now it knows what only you knew'], ['✓', 'The tests come first']] }),
        say: "This is the easiest moment to change something. You add what only you know, because it isn't written anywhere in the code. You also ask for the tests before the code. Then a test can show that something is wrong. It takes one minute of typing, and there is no code to throw away.",
      }),
      wstep('Run the tests and read what failed', `Claude writes the tests and runs them before the code exists. They fail, and that shows they really test something. Then Claude writes the code, and one test still fails. ${f.failWhy}`, {
        scene: shot(['One test fails.', 'That is useful.'], { parts: agreed, fresh: 0, status: '⏸ manual mode on · ? for shortcuts', reply: f.fail, panes: [pane('file', ...v.test, { early: true })], marks: [['✓', 'The test found a real mistake'], ['✓', 'It shows exactly what is wrong']] }),
        say: "A failing test looks like bad news, but it isn't. It found a real mistake before any person did. It also says exactly what it expected and what it got. That's why the tests came first. Now there's one question left. Which one is wrong, the test or the code?",
      }),
      wstep('Read the diff to find what the tests missed', `${f.gapWhy} The tests pass, because nobody wrote a test for this. Tests prove only what they check. So read the change yourself, and think about the people who will use it.`, {
        think: q(f.failAsk, ['Keep the test, and fix the code so that it passes', 'The test says what you agreed. That is why you wrote it first.'], [
          ['Change what the test expects, so that it passes', f.failWrong],
          ['Skip that test for now and continue', 'You know about the mistake, but you leave it in the code. Later, everybody may forget it.'],
        ]),
        scene: shot(['All tests pass.', 'Read the diff anyway.'], { parts: [...agreed, keep], fresh: 1, status: '⏸ manual mode on · ? for shortcuts', reply: f.green, panes: [pane('diff', '/diff', v.diff)], marks: [['✓', 'Only the planned files changed'], ['✗', f.gap]] }),
        say: "All the tests pass, and many people stop here. You read the changes anyway, and you think about the people who'll use the result. Then you see a problem that nobody wrote a test for. When the tests pass, you only know about the things they check. They can't tell you about the things that nobody tested.",
      }),
      wstep('Ask for proof, then open the pull request', 'You ask Claude to fix the problem, add a test for it, and show the output. Then Claude creates a branch, a separate copy of the work, and commits. It asks before it pushes, which means sending the work to GitHub, because your settings say so. The pull request says what changed and how it was tested. A colleague approves it before it goes into the main copy.', {
        think: q(f.gapAsk, ['Fix the problem, add a test, show the output', 'The problem is fixed, and the test makes sure that it stays fixed.'], [
          ['Nothing, because it was not in the plan', 'You agreed the plan, so the missing part is yours to fix. Real people will have this problem.'],
          ['Start again from the beginning with a new plan', 'The work is nearly right. One clear problem is quick to fix where it is.'],
        ]),
        scene: shot(['Same tool.', 'You did your part.'], { parts: all, reply: f.after, panes: [pane('ask', 'Bash command', `${v.push}\nPush the branch to GitHub\nDo you want to proceed?`, { buttons: ['*Yes', 'Yes, and don’t ask again for: git push *', 'No'] }), pane('doc', ...v.pr)], marks: [['✓', f.afterMark], ['✓', 'It asks before anything leaves your computer'], ['✓', 'A person approves the pull request']], before: { prompt: f.wish, reply: f.wrong } }),
        say: "Move the slider to compare them. It's the same tool, and it works on the same code. The difference is the parts that only you could do. You gave it the memory file, the plan and the test, and you read the changes carefully. Claude asks before anything leaves your computer, and a colleague makes the last decision.",
      }),
    ],
  }
}

export const workedFor = (field) => workedOf(FIELDS[field])
export const taskFor = (field) => taskOf(FIELDS[field])
