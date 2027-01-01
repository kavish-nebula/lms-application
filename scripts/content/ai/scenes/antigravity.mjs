import { doIt, pane, q, scene, tally, wstep } from '../../helpers.mjs'

/* ───────── Antigravity: the worked example acted out in the app, and a task done in the real one ─────────
   One story per field, in the same six scenes: a wish, a brief with a plan, one comment, evidence
   that does not add up, a fix with proof, and a rule. `seen` is what the app shows in them. The
   counts and dates match the lessons, the slides and the audio overview: change them together.
   `task` is the practice in the real app. Its numbers are counted from its own file, so they
   cannot drift apart. */

const FIELDS = {
  general: {
    problem: 'The equipment desk wants to filter its Loans page by date, to answer “what did we lend last week?” You will build this with an Antigravity agent. Look at the proof the agent gives you, and decide what to accept.',
    file: 'Equipment loans',
    wish: 'Add a date filter to loans.',
    wrong: '~ Edited 6 files\n! Added a new date package\n! Filter added. Everything works!',
    goal: 'The desk can filter /loans by the day an item went out.',
    scope: 'Only app/loans and lib/api/loans.ts. Use lib/dates.ts. No new packages.',
    done: 'npm test passes, and 3 to 7 March matches the desk’s sign-out sheet.',
    edge: ['12 tests passed.', '7 March is missing.'],
    evidenceMark: 'The whole last day is missing',
    evidenceWhy: 'The filter stops at midnight, when 7 March begins. So it leaves out every loan from that day.',
    noTest: 'none of the test loans went out on the last day',
    edgeAnswer: ['The last day: are the loans from 7 March there?', 'Date filters most often go wrong on the first or last day. The screenshot already shows the answer.'],
    saw: '3 to 7 March shows nothing from 7 March.',
    right: 'The To date includes the whole of that day.',
    proof: 'Add a test with a loan at 17:30 on the last day. Check the page again and update the walkthrough.',
    fixed: '~ Added the new test first\n! 1 failed: loans late on the last day\n~ Fixed the date check in one file\n= 13 tests passed',
    fixedMark: '24 from before, plus the missing 9',
    rule: '/learn date filters include the whole of the last day',
    ruleWhy: 'the project had no rule about the last day',
    after: '= 2 files changed, as planned\n= 13 tests passed\n= 33 loans, the last day included\n= New rule saved in AGENTS.md',
    yourTurn: 'Choose one small improvement to a page or tool your team owns, or to a practice project. Write a brief with a goal, a scope and at least two checks that show it is done. Ask for a plan and write one comment on it. When the walkthrough comes, compare one thing with a fact you know. Then save one rule in AGENTS.md.',
    seen: {
      files: 'app/loans/page.tsx | +38 -6\napp/loans/filters.tsx | +54 -0\nlib/api/loans.ts | +21 -9\nlib/dates.ts | +12 -3\napp/globals.css | +17 -0\n! package.json | +1 new package',
      plan: ['# A date filter for /loans', '1. From and To boxes above the table', '2. Keep loans between the two dates', '3. Update the saved test answers if tests fail', '# How I will check it', '- npm test', '- 3 to 7 March on the real page'],
      edited: 'page.tsx and loans.ts',
      walkthrough: '# Date filter for /loans\n- From and To boxes above the table\n- 2 files changed, no new packages\n= - 12 tests passed\n= - Checked 3 to 7 March: 24 loans\n- 2 screenshots attached',
      address: 'localhost:3000/loans',
      page: ['# Equipment loans', '[From 3 March] [To 7 March]', 'Item | Went out | Time'],
      before: ['Projector 2 | 6 March | 17:05', 'Camera kit | 6 March | 15:40', 'Tripod | 6 March | 11:20', '! 24 loans, the newest from 6 March'],
      after: ['Projector 1 | 7 March | 17:42', 'Speaker set | 7 March | 16:10', 'Camera kit | 7 March | 14:25', '= 33 loans, the newest from 7 March'],
      fact: ['The desk’s sign-out sheet', 'Day | Loans\n3 March | 6\n4 March | 6\n5 March | 7\n6 March | 5\n= 7 March | 9'],
      rules: '# Rules for this project\n- Use lib/dates.ts for every date\n- No new packages without asking\n= - Date filters include the whole of the last day',
    },
    task: {
      name: 'loans',
      goal: 'for an equipment desk.\nGoal: staff can see which loans went out between two dates.',
      columns: 'loan, item, went out',
      many: 'loans',
      range: ['3 March 2025', '7 March 2025'],
      last: 'a loan that went out at 17:30 on the last day',
      comment: 'Include every loan from the To date, up to midnight.',
      line: 'Keep loans between the From date and the To date',
      rule: 'Date filters include the whole of the last day.',
      shows: 'how many loans are shown',
      ask: 'With From 3 March and To 7 March 2025, how many loans should the page show?',
      file: `loan,item,went_out
L-101,Projector 1,2025-02-28 10:15
L-102,Tripod,2025-02-28 16:40
L-103,Camera kit,2025-03-03 09:05
L-104,Laptop 4,2025-03-03 11:30
L-105,Speaker set,2025-03-03 15:20
L-106,Projector 2,2025-03-04 10:00
L-107,Microphone,2025-03-04 14:45
L-108,Laptop 2,2025-03-05 09:10
L-109,Camera kit,2025-03-05 11:55
L-110,Tripod,2025-03-05 13:30
L-111,Whiteboard,2025-03-05 16:25
L-112,Projector 1,2025-03-06 09:40
L-113,Laptop 4,2025-03-06 11:20
L-114,Microphone,2025-03-06 15:40
L-115,Projector 2,2025-03-06 17:05
L-116,Speaker set,2025-03-07 09:15
L-117,Laptop 2,2025-03-07 11:50
L-118,Camera kit,2025-03-07 14:25
L-119,Tripod,2025-03-07 16:10
L-120,Projector 1,2025-03-07 17:30
L-121,Whiteboard,2025-03-10 09:30
L-122,Laptop 4,2025-03-10 10:45
L-123,Microphone,2025-03-10 13:15
L-124,Projector 2,2025-03-10 16:50`,
      why: 'The page should show 18 loans, and 5 of them went out on 7 March.',
      count: ([, , at], day) => (day(at) >= '2025-03-03' && day(at) <= '2025-03-07' ? 1 : 0),
      missed: [
        [([, , at], day) => (day(at) >= '2025-03-03' && day(at) < '2025-03-07' ? 1 : 0), 'This number leaves out 7 March. The page stops at midnight, when that day begins, so every loan from the last day is missing. Tell the agent what you saw, and ask for proof.'],
        [() => 1, 'This is every loan in the file. The filter is not on. Choose both dates and look again.'],
      ],
      wrongRows: ['Loan | Item | Went out', 'L-115 | Projector 2 | 6 March, 17:05', 'L-114 | Microphone | 6 March, 15:40', 'L-113 | Laptop 4 | 6 March, 11:20'],
      wrongLine: ([short]) => `${short} loans shown`,
    },
  },

  health: {
    problem: 'The clinic’s rota coordinator wants to filter the Shift swaps page by date. The question is: “Which shifts this week still have nobody?” You will build this with an Antigravity agent your organisation allows. Look at the proof the agent gives you, and decide what to accept.',
    file: 'Shift swaps, made-up staff',
    wish: 'Add a date filter to swaps.',
    wrong: '~ Edited 6 files\n! Added a new date package\n! Filter added. Everything works!',
    goal: 'The rota coordinator can see open shifts between two dates.',
    scope: 'Only app/swaps and lib/api/swaps.ts. Do not change who approves a swap. No new packages.',
    done: 'npm test passes, and 3 to 9 March matches the rota on the wall.',
    edge: ['10 tests passed.', 'Sunday night is missing.'],
    evidenceMark: 'The Sunday night shift is missing',
    evidenceWhy: 'That shift starts at 20:00 on 9 March and ends at 08:00 on 10 March. The filter keeps only shifts that also end by 9 March. So it leaves this one out.',
    noTest: 'none of the made-up shifts went past midnight on the last day',
    edgeAnswer: ['The last day: is the Sunday night shift there?', 'Night shifts go past midnight. So a date filter most often goes wrong on the last evening.'],
    saw: '3 to 9 March leaves out Sunday night, which starts at 20:00 on 9 March.',
    right: 'A shift belongs to the day it starts.',
    proof: 'Add a test with a night shift on the last day. Check the page again and update the walkthrough.',
    fixed: '~ Added the new test first\n! 1 failed: a night that starts on the last day\n~ Fixed the date check in one file\n= 11 tests passed',
    fixedMark: '6 from before, plus Sunday night',
    rule: '/learn a shift belongs to the day it starts, night shifts included',
    ruleWhy: 'nobody had written down which day a night shift belongs to. Everyone at the clinic already knew it',
    after: '= 2 files changed, as planned\n= 11 tests passed\n= 7 open shifts, Sunday night included\n= New rule saved in AGENTS.md',
    yourTurn: 'Choose one small improvement to a staff page with nothing about patients in it, or to a practice project. Write a brief with a goal, a scope and at least two checks that show it is done. Ask for a plan and write one comment on it. When the walkthrough comes, compare one thing with a fact you know. Then save one rule in AGENTS.md.',
    seen: {
      files: 'app/swaps/page.tsx | +38 -6\napp/swaps/filters.tsx | +54 -0\nlib/api/swaps.ts | +21 -9\nlib/dates.ts | +12 -3\napp/globals.css | +17 -0\n! package.json | +1 new package',
      plan: ['# A date filter for /swaps', '1. From and To boxes above the list', '2. Keep open shifts between the two dates', '3. Update the saved test answers if tests fail', '# How I will check it', '- npm test', '- 3 to 9 March on the real page'],
      edited: 'page.tsx and swaps.ts',
      walkthrough: '# Date filter for /swaps\n- From and To boxes above the list\n- 2 files changed, no new packages\n= - 10 tests passed\n= - Checked 3 to 9 March: 6 open shifts\n- 2 screenshots attached',
      address: 'localhost:3000/swaps',
      page: ['# Open shifts', '[From 3 March] [To 9 March]', 'Shift | Starts | Needs'],
      before: ['Sunday 9, day | 08:00 | 1 nurse', 'Saturday 8, night | 20:00 | 1 nurse', 'Thursday 6, day | 08:00 | 1 carer', '! 6 open shifts, the last on Sunday, day'],
      after: ['Sunday 9, night | 20:00 | 1 nurse', 'Sunday 9, day | 08:00 | 1 nurse', 'Saturday 8, night | 20:00 | 1 nurse', '= 7 open shifts, the last on Sunday night'],
      fact: ['The rota on the wall', 'Shift | Still needs\nSaturday 8, night | 1 nurse\nSunday 9, day | 1 nurse\n= Sunday 9, night | 1 nurse'],
      rules: '# Rules for this project\n- Made-up staff only in test data\n- No new packages without asking\n= - A shift belongs to the day it starts, night shifts included',
    },
    task: {
      name: 'shifts',
      goal: 'for a clinic’s rota coordinator.\nGoal: they can see which shifts are still open between two dates.',
      columns: 'shift, ward, starts, ends, needs',
      many: 'open shifts',
      range: ['3 March 2025', '9 March 2025'],
      last: 'a night shift that starts at 20:00 on the last day',
      comment: 'A shift belongs to the day it starts. Include every shift that starts on the To date, night shifts too.',
      line: 'Keep shifts between the From date and the To date',
      rule: 'A shift belongs to the day it starts, night shifts included.',
      shows: 'how many open shifts are shown',
      ask: 'With From 3 March and To 9 March 2025, how many open shifts should the page show? A shift belongs to the day it starts.',
      file: `shift,ward,starts,ends,needs
S-201,North,2025-03-01 08:00,2025-03-01 20:00,1 nurse
S-202,South,2025-03-02 20:00,2025-03-03 08:00,1 nurse
S-203,North,2025-03-03 08:00,2025-03-03 20:00,1 carer
S-204,South,2025-03-04 08:00,2025-03-04 20:00,1 nurse
S-205,North,2025-03-04 20:00,2025-03-05 08:00,1 nurse
S-206,Day unit,2025-03-05 08:00,2025-03-05 16:00,1 carer
S-207,South,2025-03-06 08:00,2025-03-06 20:00,1 carer
S-208,North,2025-03-07 20:00,2025-03-08 08:00,1 nurse
S-209,South,2025-03-08 08:00,2025-03-08 20:00,2 nurses
S-210,North,2025-03-08 20:00,2025-03-09 08:00,1 nurse
S-211,North,2025-03-09 08:00,2025-03-09 20:00,1 nurse
S-212,South,2025-03-09 08:00,2025-03-09 20:00,1 carer
S-213,North,2025-03-09 20:00,2025-03-10 08:00,1 nurse
S-214,South,2025-03-09 20:00,2025-03-10 08:00,1 nurse
S-215,Day unit,2025-03-10 08:00,2025-03-10 16:00,1 carer
S-216,North,2025-03-11 20:00,2025-03-12 08:00,1 nurse`,
      why: 'The page should show 12 open shifts, and 2 of them are night shifts that start on Sunday 9 March.',
      count: ([, , a], day) => (day(a) >= '2025-03-03' && day(a) <= '2025-03-09' ? 1 : 0),
      missed: [
        [([, , a, b], day) => (day(a) >= '2025-03-03' && day(b) <= '2025-03-09' ? 1 : 0), 'This number leaves out the two night shifts on Sunday 9 March. The page keeps only shifts that also end by that day. Tell the agent that a shift belongs to the day it starts, and ask for proof.'],
        [([, , a], day) => (day(a) >= '2025-03-03' && day(a) < '2025-03-09' ? 1 : 0), 'This number leaves out every shift on Sunday 9 March. The page stops at midnight, when that day begins. Tell the agent what you saw, and ask for proof.'],
        [([, , , b], day) => (day(b) >= '2025-03-03' && day(b) <= '2025-03-09' ? 1 : 0), 'This number counts shifts by the day they end. So it includes the night shift from Sunday 2 March, and leaves out the night shifts from Sunday 9 March. A shift belongs to the day it starts.'],
        [() => 1, 'This is every shift in the file. The filter is not on. Choose both dates and look again.'],
      ],
      wrongRows: ['Shift | Ward | Starts', 'S-212 | South | 9 March, 08:00', 'S-211 | North | 9 March, 08:00', 'S-210 | North | 8 March, 20:00'],
      wrongLine: ([short]) => `${short} open shifts shown`,
    },
  },

  finance: {
    problem: 'At month end, your team wants to filter the Expense claims page by date. Then you can agree the month to the ledger. You will build this with an Antigravity agent your company allows. Look at the proof the agent gives you, and decide what to accept.',
    file: 'Expense claims, made-up data',
    wish: 'Add a date filter to claims.',
    wrong: '~ Edited 6 files\n! Added a new date package\n! Filter added. Everything works!',
    goal: 'Finance can filter /claims by the day a claim was submitted.',
    scope: 'Only app/claims and lib/api/claims.ts. Do not change any amount or approval. No new packages.',
    done: 'npm test passes, and 1 to 31 March agrees to the expense ledger.',
    edge: ['20 tests passed.', '31 March is missing.'],
    evidenceMark: '17 claims and 6,420 short',
    evidenceWhy: 'The filter stops at midnight, when 31 March begins. So it leaves out all 17 claims from that day, the busiest day of the month. Together they are exactly 6,420.',
    noTest: 'none of the test claims came in on the last day of a month',
    edgeAnswer: ['The last day: are the claims from 31 March there?', 'Date filters most often go wrong on the first or last day. Here the last day is month end, when many claims come in.'],
    saw: 'March is 17 claims and 6,420 short of the ledger. All 17 were submitted on 31 March.',
    right: 'The To date includes the whole of that day. Do not adjust any amount.',
    proof: 'Add a test with a claim at 23:30 on the last day. Check the page again and update the walkthrough.',
    fixed: '~ Added the new test first\n! 1 failed: claims late on the last day\n~ Fixed the date check in one file\n= 21 tests passed',
    fixedMark: 'Agrees to the ledger',
    rule: '/learn date filters include the whole of the last day, month end included',
    ruleWhy: 'the project had no rule about the last day',
    after: '= 2 files changed, no amount touched\n= 21 tests passed\n= 58 claims, 24,310, same as the ledger\n= New rule saved in AGENTS.md',
    yourTurn: 'Choose one small improvement to a finance page. Use a copy with made-up figures and a tool your company allows. Write a brief with a goal, a scope and two checks that show it is done. One check is a total you can compare with a figure the agent did not make. Write one comment on the plan, and check the first or last day yourself. Then save one rule in AGENTS.md.',
    seen: {
      files: 'app/claims/page.tsx | +38 -6\napp/claims/filters.tsx | +54 -0\nlib/api/claims.ts | +21 -9\nlib/dates.ts | +12 -3\napp/globals.css | +17 -0\n! package.json | +1 new package',
      plan: ['# A date filter for /claims', '1. From and To boxes above the table', '2. Keep claims between the two dates', '3. Update the saved test answers if tests fail', '# How I will check it', '- npm test', '- 1 to 31 March on the real page'],
      edited: 'page.tsx and claims.ts',
      walkthrough: '# Date filter for /claims\n- From and To boxes above the table\n- 2 files changed, no amount touched\n= - 20 tests passed\n= - Checked 1 to 31 March: 41 claims\n- 2 screenshots attached',
      address: 'localhost:3000/claims',
      page: ['# Expense claims', '[From 1 March] [To 31 March]', 'Claim | Submitted | Amount'],
      before: ['Travel | 30 March, 16:40 | 212.00', 'Hotel | 30 March, 11:15 | 640.00', 'Software | 28 March, 09:30 | 95.00', '! 41 claims, total 17,890'],
      after: ['Travel | 31 March, 23:10 | 184.00', 'Hotel | 31 March, 18:25 | 720.00', 'Training | 31 March, 17:50 | 450.00', '= 58 claims, total 24,310'],
      fact: ['The expense ledger, March', 'Submitted | Claims | Total\n1 to 30 March | 41 | 17,890\n= 31 March | 17 | 6,420\nWhole month | 58 | 24,310'],
      rules: '# Rules for this project\n- Never change an amount or an approval\n- No new packages without asking\n= - Date filters include the whole of the last day, month end included',
    },
    task: {
      name: 'claims',
      goal: 'for a finance team at month end.\nGoal: they can see the expense claims submitted between two dates, and their total.',
      columns: 'claim, submitted, what for, amount',
      many: 'claims',
      range: ['1 March 2025', '31 March 2025'],
      last: 'a claim submitted at 23:30 on 31 March',
      comment: 'Include every claim submitted on the To date, up to midnight. Do not change any amount.',
      line: 'Keep claims between the From date and the To date',
      rule: 'Date filters include the whole of the last day, month end included.',
      shows: 'how many claims are shown and what they add up to',
      ask: 'With From 1 March and To 31 March 2025, what total should the page show?',
      file: `claim,submitted,what_for,amount
C-301,2025-02-27 14:10,Travel,120
C-302,2025-02-28 17:45,Hotel,380
C-303,2025-03-03 09:20,Travel,85
C-304,2025-03-05 11:05,Meals,42
C-305,2025-03-07 16:30,Software,95
C-306,2025-03-11 10:15,Hotel,410
C-307,2025-03-14 13:40,Travel,138
C-308,2025-03-18 09:50,Training,250
C-309,2025-03-20 15:25,Meals,56
C-310,2025-03-24 12:00,Travel,174
C-311,2025-03-27 17:10,Hotel,390
C-312,2025-03-30 16:40,Travel,212
C-313,2025-03-31 08:55,Meals,64
C-314,2025-03-31 12:30,Hotel,520
C-315,2025-03-31 17:50,Training,300
C-316,2025-03-31 21:15,Travel,96
C-317,2025-03-31 23:30,Software,120
C-318,2025-04-01 09:05,Travel,88
C-319,2025-04-02 10:40,Meals,37`,
      why: 'The total should be 2,952, and 1,100 of it was submitted on 31 March.',
      count: ([, at, , amount], day) => (day(at) >= '2025-03-01' && day(at) <= '2025-03-31' ? Number(amount) : 0),
      missed: [
        [([, at, , amount], day) => (day(at) >= '2025-03-01' && day(at) < '2025-03-31' ? Number(amount) : 0), 'This is March without its last day. The page stops at midnight, when 31 March begins, so the busiest day of the month is missing. Tell the agent the difference, and ask for proof.'],
        [([, , , amount]) => Number(amount), 'This is every claim in the file, with February and April too. The filter is not on. Choose both dates and look again.'],
        [([, at], day) => (day(at) >= '2025-03-01' && day(at) <= '2025-03-31' ? 1 : 0), 'This is the right number of claims. But the question asks for their total amount.'],
      ],
      wrongRows: ['Claim | Submitted | Amount', 'C-312 | 30 March, 16:40 | 212', 'C-311 | 27 March, 17:10 | 390', 'C-310 | 24 March, 12:00 | 174'],
      wrongLine: ([short]) => `10 claims, total ${short}`,
    },
  },

  it: {
    problem: 'Support leads want to filter the Returns dashboard by date, to answer “how many returns came in last week?” You will build this with an Antigravity agent. Look at the proof the agent gives you, and decide what to accept.',
    file: 'Returns dashboard',
    wish: 'Add a date filter to returns.',
    wrong: '~ Edited 6 files\n! Added a new date package\n! Filter added. Everything works!',
    goal: 'Support leads filter /returns by from and to date.',
    scope: 'Only app/returns and lib/api/returns.ts. Keep the API response shape. No new packages.',
    done: 'npm test passes, and 3 to 7 March in the browser matches the ops report.',
    edge: ['14 tests passed.', '7 March is missing.'],
    evidenceMark: 'The whole last day is missing',
    evidenceWhy: 'The filter stops at midnight, when 7 March begins. So it leaves out every return from that day.',
    noTest: 'none of the test returns were created on the end date',
    edgeAnswer: ['The last day: are the returns from 7 March there?', 'Date filters most often go wrong on the first or last day. The screenshot already shows the answer.'],
    saw: '3 to 7 March shows nothing from 7 March.',
    right: 'To includes the whole of that day, in the user’s time zone.',
    proof: 'Add a test with a return at 23:30 on the end date. Rerun the browser check and update the walkthrough.',
    fixed: '~ Added the new test first\n! 1 failed: returns late on the end date\n~ Fixed the comparison in returns.ts\n= 15 tests passed',
    fixedMark: '41 from before, plus the missing 17',
    rule: '/learn date range filters include the whole end date',
    ruleWhy: 'the project had no rule about the end date',
    after: '= 2 files changed, as planned\n= 15 tests passed\n= 58 returns, the end date included\n= New rule saved in AGENTS.md',
    yourTurn: 'Choose one small feature or bug in your own repository. Write a brief with a goal, a scope and two or more checks that show it is done. One of them is in the browser. Ask for a plan and write one comment on it. When the walkthrough comes, check the first or last value yourself. Then save one rule in AGENTS.md.',
    seen: {
      files: 'app/returns/page.tsx | +38 -6\napp/returns/filters.tsx | +54 -0\nlib/api/returns.ts | +21 -9\nlib/dates.ts | +12 -3\napp/globals.css | +17 -0\n! package.json | +1 new package',
      plan: ['# A date filter for /returns', '1. From and To inputs above the table', '2. Filter createdAt between the two dates', '3. Update the snapshots if tests fail', '# How I will check it', '- npm test', '- 3 to 7 March in the browser'],
      edited: 'page.tsx and returns.ts',
      walkthrough: '# Date filter for /returns\n- From and To inputs above the table\n- 2 files changed, no new packages\n= - 14 tests passed\n= - Checked 3 to 7 March: 41 returns\n- 2 screenshots attached',
      address: 'localhost:3000/returns',
      page: ['# Returns', '[From 3 March] [To 7 March]', 'Return | Created | Time'],
      before: ['R-2088 | 6 March | 17:05', 'R-2087 | 6 March | 16:20', 'R-2086 | 6 March | 14:55', '! 41 returns, the newest from 6 March'],
      after: ['R-2105 | 7 March | 23:12', 'R-2104 | 7 March | 21:40', 'R-2103 | 7 March | 18:05', '= 58 returns, the newest from 7 March'],
      fact: ['The operations report', 'Day | Returns\n3 March | 9\n4 March | 11\n5 March | 8\n6 March | 13\n= 7 March | 17'],
      rules: '# Rules for this project\n- Use lib/dates.ts for every date\n- Keep the API response shape\n= - Date range filters include the whole end date',
    },
    task: {
      name: 'returns',
      goal: 'for a support team.\nGoal: leads can see which returns were created between two dates.',
      columns: 'return, created, reason',
      many: 'returns',
      range: ['3 March 2025', '7 March 2025'],
      last: 'a return created at 23:30 on the end date',
      comment: 'Include every return created on the To date, up to midnight, in local time.',
      line: 'Filter created_at between the From date and the To date',
      rule: 'Date range filters include the whole end date.',
      shows: 'how many returns are shown',
      ask: 'With From 3 March and To 7 March 2025, how many returns should the page show?',
      file: `return_id,created_at,reason
R-401,2025-02-28 12:10,Wrong size
R-402,2025-02-28 19:35,Damaged
R-403,2025-03-03 08:50,Late
R-404,2025-03-03 11:15,Wrong size
R-405,2025-03-03 16:05,Changed mind
R-406,2025-03-03 22:40,Damaged
R-407,2025-03-04 09:30,Late
R-408,2025-03-04 13:45,Wrong size
R-409,2025-03-04 20:20,Changed mind
R-410,2025-03-05 07:55,Damaged
R-411,2025-03-05 10:40,Wrong size
R-412,2025-03-05 12:25,Late
R-413,2025-03-05 17:10,Wrong size
R-414,2025-03-05 21:35,Changed mind
R-415,2025-03-06 09:05,Damaged
R-416,2025-03-06 14:55,Late
R-417,2025-03-06 16:20,Wrong size
R-418,2025-03-06 17:05,Changed mind
R-419,2025-03-07 08:15,Wrong size
R-420,2025-03-07 11:30,Damaged
R-421,2025-03-07 15:45,Late
R-422,2025-03-07 18:05,Wrong size
R-423,2025-03-07 21:40,Changed mind
R-424,2025-03-07 23:30,Damaged
R-425,2025-03-10 09:20,Late
R-426,2025-03-10 13:05,Wrong size
R-427,2025-03-10 18:30,Damaged`,
      why: 'The page should show 22 returns, and 6 of them were created on 7 March.',
      count: ([, at], day) => (day(at) >= '2025-03-03' && day(at) <= '2025-03-07' ? 1 : 0),
      missed: [
        [([, at], day) => (day(at) >= '2025-03-03' && day(at) < '2025-03-07' ? 1 : 0), 'This number leaves out 7 March. The page stops at midnight, when that day begins, so every return from the end date is missing. Tell the agent what you saw, and ask for a test that proves the fix.'],
        [() => 1, 'This is every return in the file. The filter is not on. Choose both dates and look again.'],
      ],
      wrongRows: ['Return | Created | Reason', 'R-418 | 6 March, 17:05 | Changed mind', 'R-417 | 6 March, 16:20 | Wrong size', 'R-416 | 6 March, 14:55 | Late'],
      wrongLine: ([short]) => `${short} returns shown`,
    },
  },
}

const TAKEAWAY = 'You can trust an agent’s work when you check it at every step. Write a brief with a scope. Comment on the plan. Compare the proof with a fact you already know. Then save a rule, so that the same mistake does not happen again.'

const LINKS = [['Get Antigravity', 'https://antigravity.google/download'], ['How it works', 'https://antigravity.google/docs']]

function taskOf(f) {
  const t = f.task
  const [from, to] = t.range
  const page = `${t.name}.html`
  const data = `${t.name}.csv`
  const n = (count) => String(tally(t.file, count))
  const plan = `# One page for the ${t.name}\n1. Read ${data} and put the data inside ${page}\n2. A table with a From box, a To box and a total line\n3. ${t.line}\n4. Open the page and check it with ${from} and ${to}`
  return doIt(
    'Go to Antigravity and ask an agent to build one small page. You read its plan, write a comment, and check the result before you accept it.',
    {
      tool: 'Antigravity',
      ui: 'antigravity',
      minutes: 15,
      need: ['The Antigravity App. It is free with a personal Google account, from 18 years old, in the countries Google lists', 'An empty folder, and the small made-up file from step 1. Do not use anything real from work'],
      links: LINKS,
      steps: [
        ['Make a practice folder', `Create an empty folder called ${t.name}-practice. Save this file in it. The file holds made-up ${t.many} from 2025. The agent will see only this file.`, { file: [data, t.file] }],
        ['Open the folder in Antigravity', 'In the sidebar, choose New Project next to Projects, then Add Folder. Pick your practice folder and create the project. Under the message box, leave the permission setting on Request Review. Then the agent asks you before it does something new.', { stuck: 'If it asks how you want to work, choose Software Engineering and Local mode. If you cannot sign in, your account may be a work or school account. Then use the recorded run instead.' }],
        ['Send the brief, and ask for a plan', 'Paste this brief into the message box. A brief is a short message that explains the job. The first word, /plan, makes the agent show its plan before it writes anything.', {
          copy: `/plan Make one page, ${page}, ${t.goal}\nShow ${data} as a table: ${t.columns}. Put the data inside the page, so that it opens with a double-click.\nAdd a From date, a To date and a line that says ${t.shows}.\nDone when: with From ${from} and To ${to}, the page agrees with ${data}.\nScope: create ${page} only. Do not change ${data}. Install nothing.\nFinish with a walkthrough and a screenshot.`,
          pane: pane('doc', 'Implementation Plan', plan, { buttons: ['Proceed'] }),
          stuck: 'If it starts building without a plan, press Stop. Send the message again, with /plan as the first word.',
        }],
        ['Write one comment on the plan', `Read the plan and think about one case: ${t.last}. Will the page show it or not? Most plans do not say. Select the line about the dates, choose Add Comment, and write what should happen. Then choose Proceed.`, {
          copy: t.comment,
          pane: pane('doc', 'Implementation Plan', plan.replace('3. ', '= 3. '), { note: t.comment, buttons: ['*Proceed'] }),
          stuck: 'If you do not know what to write, copy the comment above. If you cannot find Add Comment, send it as a normal message before you choose Proceed.',
        }],
        ['Answer its questions one at a time', `The agent asks before it does something new. Read each question. It may create ${page}, and it may open the page in the browser on your own computer. It may not install anything, because your brief said so.`, {
          pane: pane('ask', 'Allow executing actions on this URL?', page, { buttons: ['Yes, allow this time', 'Yes, always allow', 'No'] }),
          stuck: 'If it asks to install a package, choose No. Tell it that the page needs only the browser.',
        }],
        ['Check the page yourself', `The walkthrough says that the page works. Check this yourself. Open ${page} from your folder with a double-click. Set From to ${from} and To to ${to}. Then compare the page with ${data}.`, {
          pane: pane('page', page, `# ${t.name[0].toUpperCase()}${t.name.slice(1)}\n[From ${from}] [To ${to}]\n${t.wrongRows.join('\n')}\n${t.wrongLine(t.missed.map(([count]) => n(count)))}`),
          recorded: true,
          stuck: `If the page is empty, tell the agent: “The page is empty when I open it with a double-click. Put the data inside ${page}.”`,
        }],
        ['Save the rule', 'Give the project the rule you just checked, so that the next agent follows it too. Antigravity shows you the rule before it saves anything. Say yes. Then look for the line in AGENTS.md in your folder.', {
          copy: `/learn ${t.rule}`,
          pane: pane('file', 'AGENTS.md', `# Rules for this project\n- ${t.rule}`),
          stuck: 'If your version does not have /learn, send this instead: “Add this line to AGENTS.md in this folder”. Then write the rule.',
        }],
      ],
      sample: 'The screens below come from somebody who did not write the comment in step 4 and went straight to Proceed. Save the file from step 1 and follow their run. Then work out what their page should show in step 6.',
      ask: t.ask,
      accept: [n(t.count)],
      near: t.missed.map(([count, say]) => [[n(count)], say]),
    },
    {
      see: [2, 6],
      hints: [`Open ${data} and look at the last day you asked for. Is every line from that day on the page?`, `Read ${data} line by line. Keep a line when its day is ${from}, ${to}, or any day between them.`],
      explain: `${t.why} Four things help you trust an agent’s work. Write a brief with a scope. Comment on the plan. Check the result against something the agent did not write. Save a rule for next time. Date filters most often go wrong on the last day. The walkthrough can look fine and not show this, but ${data} shows it.`,
    },
  )
}

function workedOf(f) {
  const brief = [['Goal', `/plan ${f.goal}`], ['Scope', f.scope], ['Done when', f.done], ['Show me', 'A plan first, then a walkthrough with screenshots.']]
  const comment = ['Comment', 'Do not update saved answers to make tests pass. Explain any failure first.']
  const fix = [['I saw', f.saw], ['Should be', f.right], ['Proof', f.proof]]
  const shot = (head, o) => scene(head, { ui: 'antigravity', app: 'Antigravity', file: f.file, ...o })
  const v = f.seen
  const plan = (sign, o) => pane('doc', 'Implementation Plan', v.plan.map((l) => (l.startsWith('3. ') ? `${sign}${l}` : l)).join('\n'), o)
  const page = (rows) => pane('page', v.address, [...v.page, ...rows].join('\n'))
  return {
    problem: f.problem,
    takeaway: TAKEAWAY,
    yourTurn: f.yourTurn,
    steps: [
      wstep('Send one short line and see what comes back', 'One short line gives the agent no clear goal and no limits. So the agent chose the files. It added a package, which is ready-made code written by somebody else. It also decided by itself that the work was finished. The page may even be right, but you have no way to know.', {
        scene: shot(['One short line.', 'No proof comes back.'], { parts: [['', f.wish]], reply: f.wrong, panes: [pane('files', 'Review', v.files)], marks: [['✗', 'Six files, and you did not choose them'], ['✗', 'A package you did not ask for'], ['✗', '“Everything works”, with no proof']] }),
        say: "The agent says that everything works. But is that true? You can't tell. There's no plan, no test result and no picture of the page. And the agent changed more files than you expected. When an agent works alone, you need to see proof of its work. It shows you that proof only if you ask for it.",
      }),
      wstep('Write the brief, then read the plan', 'A brief is a short message that explains the job. A good one says the goal and which files may change. It also says how you will check the work and what you want to see. Here you asked for a plan. The plan is an artifact, a document you can comment on before any file changes. Most of this plan is good, but one line is risky. A test compares the page with a saved right answer. If the agent changes that answer to match the page, a real mistake looks like a pass.', {
        scene: shot(['Write the brief.', 'Then read the plan.'], { parts: brief, reply: '~ Read the page, the data file and the dates helper\nHere is my plan. Nothing has changed yet.', panes: [plan('! ', { buttons: ['Proceed'] })], marks: [['✓', 'Nothing has changed yet'], ['✓', 'Only the files you named'], ['✗', 'One line could hide a mistake']] }),
        say: "You wrote four short lines, and now you get a plan before anything changes. Most of the plan is good. But read it slowly, because one line is risky. It says that if a test fails, the agent will change the saved right answer. That doesn't correct the mistake. It only hides it.",
      }),
      wstep('Write one comment, then let it build', 'You comment on the risky line and click Proceed. The agent edits the files. It runs the tests in the sandbox, a closed area with only your project. So it does not need to ask you about them. It asks only one question, before its browser opens the page on your own computer. With only one question, you have time to read it.', {
        think: q('One line says: change the saved test answers if a test fails. What do you do?', ['Comment on that line, then click Proceed', 'You keep a good plan and remove the one risky step before any file changes.'], [
          ['Click Proceed, because agents often do this', 'This is dangerous. A wrong result can become the new “right” answer, and nobody notices.'],
          ['Reject the plan and do all the work yourself', 'That goes too far. The plan has only one problem, and one comment solves it.'],
        ]),
        scene: shot(['One comment.', 'Then let it build.'], { parts: [...brief, comment], fresh: 1, reply: `~ Edited ${v.edited}\n~ Ran npm test in the sandbox\n= All tests passed`, panes: [plan('! ', { note: 'Do not update saved answers. Explain any failure first.', buttons: ['*Proceed'], early: true }), pane('ask', 'Allow executing actions on this URL?', v.address, { buttons: ['*Yes, allow this time', 'Yes, always allow localhost', 'No'] }), pane('doc', 'Walkthrough', v.walkthrough)], marks: [['✓', 'One comment, and the plan is safe'], ['✓', 'It asks only one question']] }),
        say: "You don't need to write a new plan. You write one comment on one line, and click Proceed. The agent builds the filter, runs the tests and asks you one question. Then it gives you a walkthrough, its final report. The report says what it did and what it checked, with pictures of the page. Everything looks good. But you haven't checked it yourself yet.",
      }),
      wstep('Compare the proof with a fact you know', `${f.evidenceWhy} The tests passed because ${f.noTest}. The screenshot showed you the mistake, but only because you compared it with a fact you already knew.`, {
        think: q('The tests passed and the screenshots look good. What do you check first?', f.edgeAnswer, [
          ['The look: do the new boxes fit the page?', 'You can check this later. But it is not where a date filter usually goes wrong.'],
          ['The clock: how long did the tests take?', 'The time does not tell you if the right rows are on the page.'],
        ]),
        scene: shot(f.edge, { parts: [...brief, comment], fresh: 0, reply: '= All tests passed\n~ Opened the page in the browser', panes: [page(v.before), pane('table', ...v.fact)], marks: [['✓', 'Compared with a fact you know'], ['✗', f.evidenceMark], ['✗', 'No test looked at the last day']] }),
        say: "The tests passed, but the page is still wrong. You didn't find the mistake by reading code. You put the screenshot next to something you already knew, and compared them. That's your part of the job. The agent gives you proof to look at. You know the facts that the agent doesn't have.",
      }),
      wstep('Ask for a fix with proof', 'You reply in the same conversation. You say what you saw, what it should be, and what proof you want. The agent writes the new test first, and the test fails. This shows that the test really finds the mistake. Then the agent corrects the date check. Now the tests pass and the page is right.', {
        scene: shot(['Say what you saw.', 'Ask for proof.'], { parts: [...brief, comment, ...fix], fresh: 3, reply: f.fixed, panes: [page(v.after)], marks: [['✓', 'The new test failed first'], ['✓', f.fixedMark]] }),
        say: "Say what you saw, say what it should be, and ask for proof. Now look at the order. The agent writes the new test first, and the test fails. That's good, because now you know that it really finds this mistake. Then the agent corrects the page. Now the page shows the same numbers as the fact you knew.",
      }),
      wstep('Save the rule, and compare', `The mistake was not only the agent’s fault, because ${f.ruleWhy}. So you use the learn command. The agent suggests a rule for AGENTS.md, the project’s rules file, and you approve it. From now on, the agent reads that rule in every conversation in this project.`, {
        scene: shot(['Same agent.', 'A check at each step.'], { parts: [...brief, comment, ...fix, ['Rule', f.rule]], reply: f.after, panes: [pane('file', 'AGENTS.md', v.rules)], marks: [['✓', 'A plan before the work'], ['✓', 'Proof that you checked yourself'], ['✓', 'A rule for next time']], before: { prompt: f.wish, reply: f.wrong } }),
        say: "Move the slider to compare the two answers. With the first one, you could only believe the agent. With the second one, you saw a plan, a test, and a page you checked yourself. The last line is the most important. You saved a rule, so the next agent reads it, and the same mistake doesn't happen again.",
      }),
    ],
  }
}

export const workedFor = (field) => workedOf(FIELDS[field])
export const taskFor = (field) => taskOf(FIELDS[field])
