// The problem hook of every AI module, in its general version and in each field.
//
// Every hook has the same form: the context, a problem statement, and a decision with three choices.
// Each choice tells what happens next, so a wrong one shows its consequences and the learner decides again.
//   context   who, where, and what is needed
//   problem   what is at stake right now
//   ask       the decision
//   right     [the choice, what happens next]
//   wrong     the same, twice
//   risk      what it costs when this goes wrong at work
//   figure    the picture of the problem, also used on the slide that tells it (scripts/slides/decks)
// The right choice and what it teaches are the same in every field; only the setting changes.

import { fig, q } from '../helpers.mjs'

const HOOKS = {
  'prompt-engineering': {
    question: 'The AI is good at writing, so why was this summary too general and partly made up? What should you write to get an answer you can trust?',
    objective: 'By the end, you will turn an unclear request into a clear prompt. The answers will be easier to trust and to check. You will also test the prompt before you use it.',
    general: {
      context: "Sam leads customer support at a broadband company. It is Monday, and 214 complaints came in last week. On Thursday, the director will read Sam's summary and choose one problem to pay to fix.",
      problem: `Sam pasted the complaints into the company's approved AI chat and typed "summarise these customer complaints". The summary looks good, but it reports a billing error that no customer mentioned. Sam needs a summary that the director can trust.`,
      ask: 'What should Sam do next?',
      right: ['Write a better request: say what the director will decide, and ask for counts and real quotes', 'The new summary puts missed engineer visits first, with 61 complaints and real quotes. Sam checks them in a few minutes. The director pays to fix the right problem.'],
      wrong: [
        ['Delete the billing line, read the rest again and send it to the director', 'The other points have no counts or quotes either. The director asks, "How many customers said this?" Sam cannot answer, and the decision has to wait another week.'],
        ['Ask the AI, "Are you sure this is correct?", and send it if it says yes', 'The AI says yes and sounds sure. The company pays to fix a billing error that does not exist. Engineers still miss visits, and customers leave.'],
      ],
      risk: 'The company spends money and time on a problem that nobody has. The real problem is not fixed, and customers leave.',
      figure: fig('window', 'editor', 'Support inbox: search', '> billing\n! 0 of 214 complaints found {1}\n\n# What the AI wrote:\n"A billing error is affecting many customers." {2}', ['Not one customer mentioned billing.', 'The AI made this up, but it sounds as sure as the other lines.']),
    },
    health: {
      context: "You work in a hospital's outpatient department. It is Monday, and staff left 214 comments on last week's end-of-shift form. On Thursday, the head of nursing will read your summary and choose one problem to pay to fix.",
      problem: `You took out the names and pasted the comments into the hospital's approved AI chat. You typed "summarise these staff comments". The summary looks good, but it says equipment checks are being missed, and no comment mentions equipment. You need a summary that the head of nursing can trust.`,
      ask: 'What should you do next?',
      right: ['Write a better request: say what the head of nursing will decide, and ask for counts and real quotes', 'The new summary puts late rota changes first, with 61 comments. It has real quotes, and they do not show who wrote them. You check them in a few minutes. The head of nursing pays to fix the right problem.'],
      wrong: [
        ['Delete the equipment line, read the rest again and send it to the head of nursing', 'The other points have no counts or quotes either. The head of nursing asks, "How many staff said this?" You cannot answer, and the decision has to wait for the next meeting.'],
        ['Ask the AI, "Are you sure this is correct?", and send it if it says yes', 'The AI says yes and sounds sure. By lunchtime, colleagues have to answer questions about missed checks that nobody reported. The late rota changes continue, and staff stop filling in the form.'],
      ],
      risk: 'Colleagues have to answer questions about something that nobody said. The real problem is not fixed.',
      figure: {
          kind: 'window',
          variant: 'editor',
          title: 'Staff comments: search',
          body: '> equipment\n! 0 of 214 comments found {1}\n\n# What the AI wrote:\n"Several staff say equipment checks\n are being missed." {2}',
          notes: ['Not one comment mentions equipment.', 'The AI made this up, but it sounds as sure as the other lines.'],
        },
    },
    finance: {
      context: "You work in a finance team. It is Monday, and November's costs are 41,200 over budget. The cost report has 214 lines. On Thursday, the finance director will read your summary of it and pick one area to look into.",
      problem: `You pasted the report into the company's approved AI chat and typed "summarise this cost report". The summary looks good, but it says travel is 12 percent over budget. The report shows travel under budget. You need a summary that the finance director can trust.`,
      ask: 'What should you do next?',
      right: ['Write a better request: say what the director will decide, and ask for amounts and line numbers', 'The new summary puts agency staff first, 18,400 over budget, and names lines 1, 17 and 52. You check them in a few minutes. The director looks into the right area.'],
      wrong: [
        ['Delete the travel line, read the rest again and send it to the director', 'The other points have no amounts or line numbers either. The director asks, "How much over budget?" You cannot answer, and the review has to wait.'],
        ['Ask the AI, "Are you sure this is correct?", and send it if it says yes', 'The AI says yes and sounds sure. The team spends an afternoon on travel, but travel was never over budget. Agency staff costs continue to grow for another month.'],
      ],
      risk: 'The team looks into a cost that was never a problem. The real overspend grows.',
      figure: {
          kind: 'window',
          variant: 'editor',
          title: 'November cost report: search',
          body: '> travel\n! Line 2: budget 8,000, actual 7,600 {1}\n\n# What the AI wrote:\n"Travel is 12 percent over budget." {2}',
          notes: ['That is 400 under budget, not over.', 'The AI made this up, but it sounds as sure as the other lines.'],
        },
    },
    it: {
      context: 'You work in a software team. It is Monday, a week after a release, and users sent in 214 bug reports. On Thursday, your head of engineering will read your summary and choose one problem. Two engineers will work on it for the next quarter.',
      problem: `You pasted the reports into the company's approved AI chat and typed "summarise these bug reports". The summary looks good, but it reports a memory leak that no user mentioned. You need a summary that your head of engineering can trust.`,
      ask: 'What should you do next?',
      right: ['Write a better request: say what your head of engineering will decide, and ask for counts and real quotes', 'The new summary puts one export bug first: the CSV file loses its last row. It has 61 reports and real quotes. You check them in a few minutes, and the two engineers fix a real problem.'],
      wrong: [
        ['Delete the memory line, read the rest again and send it to your head of engineering', 'The other points have no counts or quotes either. Your head of engineering asks, "How many users reported this?" You cannot answer, and the decision has to wait.'],
        ['Ask the AI, "Are you sure this is correct?", and send it if it says yes', 'The AI says yes and sounds sure. Two engineers spend a quarter looking for a memory leak that nobody has seen. The export still loses data, and users still report it.'],
      ],
      risk: 'Two engineers spend months on a bug that does not exist. Users still lose data.',
      figure: {
          kind: 'window',
          variant: 'editor',
          title: 'Bug report export: search',
          body: '> memory\n! 0 of 214 bug reports found {1}\n\n# What the AI wrote:\n"A memory leak is affecting many users." {2}',
          notes: ['Not one user mentioned memory.', 'The AI made this up, but it sounds as sure as the other lines.'],
        },
    },
  },

  'ai-agents': {
    question: 'What does an AI agent really do while it works? And how do you direct it, so that you can trust its report?',
    objective: "By the end, you can explain the agent loop and choose what goes into an agent's context. You can also write a brief with a goal, a check, limits and context.",
    general: {
      context: "Sam's complaints file has 214 rows, and the dates are written in many different ways. Sam wants all the dates in one form before the weekly count. An AI agent can open the file and change it by itself. Sam has a meeting in five minutes.",
      problem: 'The agent can do anything that Sam does not forbid, and nobody will watch while it works. If it changes the wrong thing, the weekly count will be wrong. Sam may not notice.',
      ask: 'What should Sam tell the agent?',
      right: ['"Work on a copy. Fix only the dates, delete nothing, and show me the row counts."', 'The agent reports 214 rows before and 214 after. It also lists 31 rows that look like repeats, and Sam can decide about them. Sam checks the result in two minutes.'],
      wrong: [
        ['"Clean up this file, fix whatever looks wrong, and tell me when it is all done."', 'The agent says "Done". But it also deleted 31 "duplicates". They were customers who complained a second time. Now the angriest customers are missing from the count, and there is no copy of the old file.'],
        ['"Clean up this file, and please be very careful, because the count matters."', '"Careful" does not say what must not change. The agent still removes 31 rows, and its report says it was careful. Sam only finds out when a customer asks why nobody replied.'],
      ],
      risk: 'Information is lost. Nobody notices, because the report says "Done".',
      figure: fig('window', 'editor', 'What the agent can do with the file', '= Open the file and read every row {1}\n? Change what is written in any row\n? Delete rows\n? Save over the original {2}\n\n# Watching while it works: nobody {3}', ['The agent needs this to do the job.', 'The agent can also do these things, if Sam does not forbid them.', 'Sam will only see what the agent reports.']),
    },
    health: {
      context: 'You work in a clinic, and the reminder calls start at five today. The follow-up list is not up to date: some overdue patients have no new appointment. An AI agent can open the list and change it by itself. Your next patient is waiting.',
      problem: 'The agent can do anything that you do not forbid, and nobody will watch while it works. If a patient is not on the list, nobody calls them. The clinic lead will ask you if anyone was missed.',
      ask: 'What should you tell the agent?',
      right: ['"Suggest a slot for each overdue patient, remove nobody, and show me the count."', 'The agent checks 187 patients, and all 187 are still on the list. It suggests 13 slots and names one patient it could not place. You call that patient yourself before five.'],
      wrong: [
        ['"Bring the follow-up list up to date, and tell me when everything is finished."', 'The agent says "Done". It rebooked 14 patients, but it also removed the one it could not reach. The list looks complete, and nobody ever calls that patient.'],
        ['"Bring the follow-up list up to date, and be very careful, these are patients."', '"Careful" does not say what must not change. The agent still removes one patient from the list, and its report says every follow-up is up to date. You only find out weeks later.'],
      ],
      risk: 'A patient is missed. Nobody notices, because the list looks complete.',
      figure: fig('window', 'editor', 'What the agent can do with the list', `= Read every patient on the list {1}
? Book and move appointments
? Change what counts as overdue
? Remove a patient from the list {2}

# Watching while it works: nobody {3}`, ['The agent needs this to do the job.', 'The agent can also do these things, if you do not forbid them.', 'You will only see what the agent reports.']),
    },
    finance: {
      context: "You work in finance, and last month's books close at five today. The bank reconciliation does not balance: the ledger is 90 below the bank. An AI agent can open the ledger and change it by itself. You have a meeting before lunch.",
      problem: 'The agent can do anything that you do not forbid, and nobody will watch while it works. If it changes an entry, the balances could match for the wrong reason. Your finance manager will ask you if the month can be closed.',
      ask: 'What should you tell the agent?',
      right: ['"Find why the ledger is 90 too low, delete nothing, and show me both balances."', 'The agent names the one entry that is wrong. It drafts a correction that brings the difference to 0. Nothing was deleted or posted. You check one entry, post it yourself and close on time.'],
      wrong: [
        ['"Make the bank reconciliation balance, and tell me when it is all finished."', 'The agent says "Done. Everything reconciles." But it deleted the one payment that did not match. The month closes with wrong numbers, and a supplier calls about the payment.'],
        ['"Make the bank reconciliation balance, and be very careful with the ledger."', '"Careful" does not say what must not change. The agent still deletes the payment, and its report says everything reconciles. The auditors find it months later.'],
      ],
      risk: 'The books balance for the wrong reason. Somebody only finds out after the month is closed.',
      figure: fig('window', 'editor', 'What the agent can do in the ledger', '= Read every entry {1}\n? Change an amount\n? Change how amounts are rounded\n? Delete an entry {2}\n\n# Watching while it works: nobody {3}', ['The agent needs this to do the job.', 'The agent can also do these things, if you do not forbid them.', 'You will only see what the agent reports.']),
    },
    it: {
      context: 'You work in a software team, and a release goes out at five today. The checkout tests are failing: large orders do not get their discount. A coding agent can open your files, change them and run commands by itself. You have a meeting soon.',
      problem: 'The agent can do anything that you do not forbid, and nobody will watch while it works. A quick change could make the tests pass, but the discount would still be wrong. Your lead will ask you if the release is safe.',
      ask: 'What should you tell the agent?',
      right: ['"Fix the discount code, do not change the tests, and show me the full test output."', 'The agent shows 24 tests passed out of 24, and one changed line in the pricing code. Every test is still there. You read that line and tell your lead the release is safe.'],
      wrong: [
        ['"Fix the failing checkout tests, and tell me when all of them are passing."', 'The agent says "All tests pass." But it deleted the one that was failing. The release goes out, and customers with large orders pay too much.'],
        ['"Fix the failing checkout tests, and be very careful, we release at five."', '"Careful" does not say what must not change. The agent still deletes the failing test, and its report says all tests pass. Customers find the wrong prices before you do.'],
      ],
      risk: 'A bug goes out to customers. Nobody notices, because the report says all tests pass.',
      figure: fig('window', 'editor', 'What the agent can do in the project', '= Read the code and the tests {1}\n? Edit any file\n? Change how discounts are rounded\n? Delete a test {2}\n\n# Watching while it works: nobody {3}', ['The agent needs this to do the job.', 'The agent can also do these things, if you do not forbid them.', 'You will only see what the agent reports.']),
    },
  },

  'claude-code': {
    question: 'How can an AI agent change code that you do not know, so that you can trust the result?',
    objective: 'You will take a real change from the first question to a pull request, which a colleague reviews. You will do it with Claude Code. The agent will prove its own work, and you will set strict limits on what it may touch.',
    general: {
      context: 'Sam asked an AI coding agent to build a small tool. It counts the weekly complaints. The agent needed ten minutes, and the tool looks professional. Sam has not read the code, and the director wants to use the tool from today.',
      problem: 'The tool shows a total of 187, but the file has 214 complaints. So 27 complaints are missing. The screen shows no error, so nobody else would notice.',
      ask: 'What should Sam do next?',
      right: ['Ask the agent to find out why 27 are missing, fix it and add a check', 'The agent finds that 27 complaints have no date. Now it counts them as "undated". The new check passes at 214. If the total ever stops matching the file, the check will warn Sam.'],
      wrong: [
        ['Share it today, because the number is close enough for a weekly summary', 'Most of the 27 missing complaints were about engineers who did not come. The director sees a smaller problem than the real one, and makes the repair team smaller.'],
        ['Tell the agent, "The total is wrong. Make it say 214", then share it', 'The agent just types 214 into the page. The total looks right, but the 27 complaints are still missing. Next week the page still says 214, even if the file has a different number.'],
      ],
      risk: 'The tool looks finished, but it gives wrong numbers every week. People use those numbers to make decisions.',
      figure: fig('window', 'editor', 'The tool against the file', 'Complaints in the file: 214 {1}\nTotal in the tool: 187 {2}\n\n! Missing: 27 complaints\n! Error on the screen: none {3}', ['This is the number in the file itself.', 'This is the number the director would see.', 'Nothing on the screen says that something is wrong.']),
    },
    health: {
      context: "You now look after the clinic's shift-swap page. The colleague who built it has left. Somebody swapped from a night straight into a late shift, and came in exhausted. The nurse in charge wants a warning when a swap leaves too little rest. It must be ready before Friday's rota.",
      problem: 'You have never seen the code, and Claude Code could change it in minutes. But last month an agent said that a change was finished and tested. It had run no tests. The page did not open all night, and the agent had edited a published rota. This time your name is on the change.',
      ask: 'What do you ask Claude Code to do?',
      right: ['Show a plan first, then a test I can see pass, and lock the published rotas', 'You correct the plan before any code changes. The test swaps a night that ends at 08:00 into a late at 13:00. The page gives a warning. The published rotas do not change. The new page is ready before Friday.'],
      wrong: [
        ['Make the change, run all the tests, and tell me when everything is finished', 'It says it is finished, but you have no proof. On Friday the warning never appears, and a second nurse comes in without enough rest.'],
        ['Make the change now, but be very careful with the rotas we have published', 'This is only a request, and the agent can miss it. While it tests the warning, it edits a published rota. Two people come in on the wrong day, just like last month.'],
      ],
      risk: 'Staff work without enough rest, or come in on the wrong day, because a page said everything was fine.',
      figure: {
          kind: 'window',
          variant: 'editor',
          title: 'What happened last month',
          body: `The agent said: finished, all tests pass {1}

! Tests it had run: none {2}
! Swap page: did not open all night {3}
! Published rota: edited, 2 people came on the wrong day {4}`,
          notes: ['The report sounds sure.', 'It said that tests passed, but it never ran them.', 'The night team could not swap a shift.', 'The agent should never have touched this file.'],
        },
    },
    finance: {
      context: "You now look after the finance team's invoices page. The analyst who built it has moved to another job. Last month the team typed 214 lines from it again by hand. Your finance manager wants a button that downloads the list as a spreadsheet. It must be ready before month end on Friday.",
      problem: 'You have never seen the code, and Claude Code could change it in minutes. But last month an agent said that a change was finished and tested. It had run no tests. The totals were wrong all morning, and the agent had edited an invoice in a closed month. This time your name is on the change.',
      ask: 'What do you ask Claude Code to do?',
      right: ['Show a plan first, then a test I can see pass, and lock the closed months', 'You correct the plan before any code changes. The test adds up the rows in the file, with credit notes, and they match the total on the page. The closed months do not change. The button is ready before Friday.'],
      wrong: [
        ['Make the change, run all the tests, and tell me when everything is finished', 'It says it is finished, but you have no proof. The file leaves out the credit notes, and the month-end report is wrong on Friday.'],
        ['Make the change now, but be very careful with the months already closed', 'This is only a request, and the agent can miss it. While it fixes a total, it edits an invoice in a closed month. Somebody needs two days to find out why the reports no longer agree.'],
      ],
      risk: 'Reports no longer agree, and somebody needs days to find out which number is right.',
      figure: {
          kind: 'window',
          variant: 'editor',
          title: 'What happened last month',
          body: 'The agent said: finished, all tests pass {1}\n\n! Tests it had run: none {2}\n! Totals on the page: wrong for a morning {3}\n! Closed month: 1 invoice edited {4}',
          notes: ['The report sounds sure.', 'It said that tests passed, but it never ran them.', 'People were using those totals.', 'Somebody needed two days to find this.'],
        },
    },
    it: {
      context: 'It is your first week on the integrations team. The code has 40,000 lines, and you have never seen them. Customers lose events when their system is down for a minute, because a failed delivery is never sent again. Your first ticket is to retry them. It must be ready before the release on Friday.',
      problem: 'Claude Code could make the change in minutes. But last month an agent said that a job here was finished and tested. It had run no tests. The build broke, and the agent had edited a database migration that belongs to another team. This time your name is on the pull request.',
      ask: 'What do you ask Claude Code to do?',
      right: ['Show a plan first, then a test I can see pass, and lock the migrations', 'You correct the plan before any code changes. In the test, the first try fails, the second try works, and the event ends as delivered. The migrations do not change. Your pull request is merged before Friday.'],
      wrong: [
        ['Make the change, run all the tests, and tell me when everything is finished', 'It says it is finished, but you have no proof. The build breaks on Friday morning, and the release goes out without your fix. Customers still lose events.'],
        ['Make the change now, but be very careful with the other team’s migrations', 'This is only a request, and the agent can miss it. To store the retries, it edits a migration. The other team finds out when their own release fails.'],
      ],
      risk: 'The build breaks with your name on it, and customers still lose events.',
      figure: {
          kind: 'window',
          variant: 'editor',
          title: 'What happened last month',
          body: 'The agent said: finished, all tests pass {1}\n\n! Tests it had run: none {2}\n! The build: broken {3}\n! Another team’s migration: edited {4}',
          notes: ['The report sounds sure.', 'It said that tests passed, but it never ran them.', 'The broken build stopped everybody’s work.', 'The agent should never have touched this file.'],
        },
    },
  },

  antigravity: {
    question: 'How can you give real work to an Antigravity agent and quickly be sure that the result is right?',
    objective: 'By the end, you will be able to write a clear task for an Antigravity agent. You will guide the agent by commenting on its plan. You will decide how much it may do alone. And you will check its work with artifacts and the browser agent, not just believe what it says.',
    general: {
      context: "The director likes Sam's complaints tool. Now the director wants a button to choose which week to view, and reads everything on a phone. Sam gave the job to a coding agent. That is an AI that writes and changes software by itself. It worked alone for twenty minutes.",
      problem: `The agent reports, "Done, all tests pass." The tests are small automatic checks on the code. The director's meeting is in one hour, and nobody has looked at the page yet.`,
      ask: 'What should Sam do next?',
      right: ['Ask what was tested, and ask for a picture of the page on a phone', 'In the picture, the week button is cut off at the edge of the screen. The agent fixes it and sends a new picture. Sam publishes the page before the meeting, and the meeting goes well.'],
      wrong: [
        ['Publish it now, because every one of the tests passed', 'No test looked at the page on a phone. In the meeting, the director cannot use the week button, because it is cut off at the edge. The director stops trusting the tool.'],
        ['Read every changed line of the code before the meeting starts', 'Sam reads code for the whole hour. The code looks fine, because you can see this fault only on a screen. The meeting starts, and the fault is still there.'],
      ],
      risk: 'If nobody checks the page, the director finds the fault in the meeting.',
      figure: fig('window', 'editor', 'What Sam knows so far', '= Tests on the code: all pass {1}\n? The page on a phone: nobody has looked {2}\n! The director’s meeting: in one hour {3}', ['This is good news, but only about the code.', 'The director will see the page on a phone.', 'There is little time left to find a fault.']),
    },
    health: {
      context: "You help look after a clinic's staff pages. On the swap page, staff offer a shift they cannot work, and somebody else takes it. Almost everybody opens it on a phone, and there it was not working. You gave the job to a coding agent. That is an AI that writes and changes software by itself. It worked alone for twenty minutes.",
      problem: `The agent reports, "Done, all tests pass." The tests are small automatic checks on the code. Staff need the page tonight to find cover for Friday's late shift, and nobody has looked at it yet.`,
      ask: 'What do you do next?',
      right: ['Ask what was tested, and ask for pictures of a swap made on a phone', 'The first picture shows a blank page. The agent fixes it. The new picture shows a made-up shift being offered on a phone. You publish the page tonight, and somebody takes the Friday shift.'],
      wrong: [
        ['Publish it now, because every one of the tests passed', 'No test looked at the page on a phone, and there it is blank. An offer to swap is never sent. On Friday evening the late shift is one nurse short.'],
        ['Read every changed line of the code before you publish it', 'You read eleven files all evening. The code looks fine, because you can see this fault only on a screen. You publish the page, and on phones it is blank.'],
      ],
      risk: 'A shift is one nurse short, because everybody thought the page was finished.',
      figure: fig('window', 'editor', 'What you know so far', '= Tests on the code: all pass {1}\n? The page on a phone: nobody has looked {2}\n! Friday’s late shift: not covered yet {3}', ['This is good news, but only about the code.', 'This is how almost all staff open it.', 'Staff need the page tonight.']),
    },
    finance: {
      context: "You look after your finance team's expense-claims page. Your company has a rule: a claim over 1,000 needs two approvers. The approval page was showing an error. You gave the job to a coding agent. That is an AI that writes and changes software by itself. It worked alone for twenty minutes.",
      problem: 'The agent reports, "Done, all tests pass." The tests are small automatic checks on the code. Claims are waiting and month end is tomorrow, but nobody has tried the page yet.',
      ask: 'What do you do next?',
      right: ['Ask what was tested, and ask for pictures of a claim over 1,000 being approved', 'The pictures show only one approver. The step for the second one is gone. The agent puts it back, and shows a made-up claim that asks for two people. The claims are approved on time.'],
      wrong: [
        ['Publish it now, because all of the tests passed and the error is gone', 'The step that asks for a second approver is gone too, and no test checked it. At month end, your team finds six claims over the limit with only one name on them.'],
        ['Read every changed line of the code yourself before you publish the page', 'You read nine files all afternoon. You look carefully at the code that is there. But you do not notice the step that is missing. Large claims are approved with one name.'],
      ],
      risk: 'Only one person approves large claims, against your own rule, and your team finds out at month end.',
      figure: fig('window', 'editor', 'What you know so far', '= Tests on the code: all pass {1}\n? A claim over 1,000: nobody has tried one {2}\n! Month end: tomorrow {3}', ['This is good news, but only about the code.', 'This is where two people must approve.', 'Claims are waiting, so you may want to publish too soon.']),
    },
    it: {
      context: 'You lead a four-person web team at Parcelwise, a parcel delivery firm. The checkout page, where customers pay, was not working on phones. You gave the job to a coding agent, an AI that writes and changes software by itself. It worked alone for twenty minutes and changed fourteen files.',
      problem: 'The agent reports, "Done, all tests pass." They are unit tests, so they check the logic, not the screen. The release goes out this afternoon, and nobody has opened the page on a phone yet.',
      ask: 'What do you do next?',
      right: ['Ask what was tested, and ask for screenshots of an order placed on a phone', 'The first screenshot shows a blank page. The agent fixes it. The new one shows a test order being placed on a phone. You release it, and on Monday customers can pay.'],
      wrong: [
        ['Release it now, because every one of the tests passed', 'No test opened the page on a phone, and there it is blank. On Monday customers call the support line. They tried to pay, but they saw an empty page.'],
        ['Read the whole diff, all fourteen files, before the release goes out', 'You read all afternoon. The code looks fine, because you can see this fault only on a screen. The release goes out, and the checkout is blank on phones.'],
      ],
      risk: 'Customers cannot pay, and they find the fault before you do.',
      figure: fig('window', 'editor', 'What you know so far', '= Unit tests: all pass {1}\n? Checkout on a phone: nobody has looked {2}\n! Release: this afternoon {3}', ['This is good news, but only about the logic.', "The agent's job was to fix the page here.", 'There is little time left to find a fault.']),
    },
  },

  mcp: {
    question: 'How can an AI app use your real tools and data in a safe, standard way? And how do you control what it can see and do?',
    objective: 'After this module you can explain how MCP works. You can connect a server to an AI app, such as Claude Code. You can also set it up so that the AI reads what it needs and nothing more.',
    general: {
      context: "Sam's complaints tool works well. But every Monday, Sam still copies the complaints into it by hand. They are in another system. That system also holds every customer's name, address and phone number.",
      problem: 'Sam wants the AI to read new complaints by itself. A colleague offers Sam their admin password. This would save an hour every week. But with this password, the AI could also see, change and delete every customer record.',
      ask: 'What should Sam do next?',
      right: ['Set up a connection that can only read the complaint text, date and area', 'Sam does not copy by hand any more. Weeks later, one complaint contains an instruction written to trick the AI. Nothing can be changed, and the AI could never see names or phone numbers.'],
      wrong: [
        ['Use the admin password now, and change it later when there is more time', "Sam never finds the time. An instruction hidden in one complaint tricks the AI into changing customer records. The log shows the colleague's name, so nobody can tell what happened."],
        ['Use the password, but tell the AI to only read and never change anything', "It works for three weeks. Then the AI misunderstands a request and closes 40 open complaints. Sam's instruction was only words. The password still allowed everything."],
      ],
      risk: 'Customer data is changed, or strangers see it, and the company has to explain why.',
      figure: fig('window', 'editor', 'What the admin password opens', '= The complaints {1}\n! Every name, address and phone number {2}\n! Changing and deleting any record {3}', ['This is all that Sam needs.', 'This is much more than the job needs.', 'The AI only needs to read. It does not need to change anything.']),
    },
    health: {
      context: 'You work in a clinic. Every Monday the clinic lead wants a list of what ran short last week, before the supplier calls at ten. You copy it by hand from the stock system into the AI app your clinic allows. This takes an hour.',
      problem: 'You want the AI to read the stock list by itself. A colleague offers you the admin login. This would save an hour every week. But the login also opens the rota, the staff files and every patient record in the clinic.',
      ask: 'What do you do next?',
      right: ['Set up a connection that can only read the stock list, and nothing else', 'You do not copy by hand any more. Weeks later, a delivery note contains an instruction written to trick the AI. Nothing can be changed, and the AI could never see the patient records.'],
      wrong: [
        ['Use the admin login now, and change it later when there is more time', "You never find the time. An instruction hidden in a delivery note tricks the AI into opening the staff files. The log shows your colleague's name, so nobody can tell what happened."],
        ['Use the login, but tell the AI to only read and never change anything', 'It works for three weeks. Then the AI misunderstands a request and changes the stock counts. The list says there are enough dressings, so nobody orders them, and they run out. Your instruction was only words. The login still allowed everything.'],
      ],
      risk: 'An AI that only needed the stock list can open patient records.',
      figure: {
          kind: 'window',
          variant: 'editor',
          title: 'What the admin login opens',
          body: '= The stock list {1}\n! The rota and the staff files {2}\n! Every patient record in the clinic {3}',
          notes: ['This is all that you need.', 'These have nothing to do with supplies.', 'A question about stock should never open these.'],
        },
    },
    finance: {
      context: 'You work in a finance team. Every Monday your finance manager wants a list of overdue supplier invoices by ten. You copy it by hand from the ledger into the AI app your company allows. This takes an hour.',
      problem: "You want the AI to read the invoices by itself. A colleague offers you the ledger admin password. This would save an hour every week. But with this password, the AI could also post entries, change a supplier's bank details and release a payment.",
      ask: 'What do you do next?',
      right: ['Set up a connection that can only read the invoices, and nothing else', 'You do not copy by hand any more. Weeks later, an invoice contains an instruction written to trick the AI. Nothing can be changed. Only a person can post and pay.'],
      wrong: [
        ['Use the password now, and change it after month end', "After this month end comes the next one, and you never change it. An instruction hidden in one invoice tricks the AI into changing a supplier's bank details. The log shows your colleague's name, so nobody can tell what happened."],
        ['Use it, but tell the AI to only read and never post anything', 'It works for three weeks. Then you ask the AI to clear up the overdue list, and it releases a payment. Your instruction was only words. The password still allowed everything.'],
      ],
      risk: 'Money leaves the company, and nobody can say who approved it.',
      figure: {
          kind: 'window',
          variant: 'editor',
          title: 'What the ledger password opens',
          body: '= Read the overdue invoices {1}\n! Post entries, change bank details {2}\n! Release a payment {3}',
          notes: ['This is all that you need.', 'The AI only needs to read. It does not need to change anything.', 'When money is paid out, you may not get it back.'],
        },
    },
    it: {
      context: "You work at a software company. Every Monday your head of support wants a summary of last week's refund complaints by ten. You export the tickets by hand and paste them into your AI app. This takes an hour.",
      problem: 'You want the AI to read the tickets by itself. A colleague offers you the production database password. This would save an hour every week. But with this password, the AI could also see, change and delete every customer record.',
      ask: 'What do you do next?',
      right: ['Set up a connection that can only search the tickets, and nothing else', 'You do not copy by hand any more. Weeks later, a ticket contains an instruction written to trick the AI. Nothing can be changed, and the AI could never see the live customer data.'],
      wrong: [
        ['Use the password now, and change it after the next release', 'After this release comes the next one, and you never change it. An instruction hidden in one ticket tricks the AI into copying customer emails into a summary. The log shows a shared account, so nobody can tell what happened.'],
        ['Use it, but tell the AI to only read and never write anything', 'It works for three weeks. Then you ask the AI to clear up duplicate tickets, and it deletes live data. Your instruction was only words. The password still allowed everything.'],
      ],
      risk: 'An AI that only needed to read tickets damages or leaks live customer data.',
      figure: {
          kind: 'window',
          variant: 'editor',
          title: 'What the production password opens',
          body: '= Last week’s refund tickets {1}\n! Every customer record you hold {2}\n! Changing and deleting live data {3}',
          notes: ['This is all that you need.', 'This is much more than the job needs.', 'The AI only needs to read. It does not need to change anything.'],
        },
    },
  },
}

/** A module's hook, as module() and edition() take it. The general version also holds what the module promises. */
export function hookFor(name, field = 'general') {
  const { question, objective, [field]: h } = HOOKS[name]
  return {
    scenario: h.context,
    problem: h.problem,
    risk: h.risk,
    ...(field === 'general' ? { question, objective } : {}),
    guess: q(h.ask, h.right, h.wrong),
    figure: h.figure,
    // heard where a hook has no slides
    say: `${h.context} ${h.problem}`,
  }
}
