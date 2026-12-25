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
    question: 'Why did a capable model give you a generic, partly invented summary, and what would you have to write to get one you can trust?',
    objective: 'By the end you will turn a vague request into a prompt that gives reliable, checkable results, and test it before you rely on it.',
    general: {
      context: `Sam leads customer support at a broadband company. It is Monday, and 214 complaints came in last week. On Thursday the director will use Sam's summary to choose which one problem gets the money to be fixed.`,
      problem: `Sam pasted the complaints into the company's approved AI chat and typed "summarise these customer complaints". The summary looks neat, but it lists a billing error that no customer reported. Sam needs a summary the director can trust.`,
      ask: 'What should Sam do next?',
      right: ['Rewrite the request: say who decides what, and ask for a count and a real quote', 'The new summary puts missed engineer visits first, with 61 complaints and real quotes. Sam checks them in minutes, and the director funds the right fix.'],
      wrong: [
        ['Delete the billing line, read the rest once more and send it to the director', 'The other points have no counts or proof either. The director asks, "How many customers said this?" Sam cannot answer, and the decision is delayed by a week.'],
        ['Ask the AI, "Are you sure this is correct?", and send it if it says yes', 'The AI says yes, confidently. The money goes to a billing fault that does not exist. Engineers keep missing visits, and customers leave.'],
      ],
      risk: 'Money and time go to a problem nobody has, while the real one keeps costing customers.',
      figure: fig('window', 'editor', 'Support inbox: search', '> billing\n! 0 of 214 complaints found {1}\n\n# What the AI wrote:\n"A billing error is affecting many customers." {2}', ['Not one customer mentioned billing.', 'Made up, and written as confidently as the rest.']),
    },
    health: {
      context: `You work in a hospital's outpatient department. It is Monday, and staff left 214 comments on last week's end-of-shift form. On Thursday the head of nursing will use your summary to choose which one problem gets the money to be fixed.`,
      problem: `You took out the names, pasted the comments into the hospital's approved AI chat and typed "summarise these staff comments". The summary looks neat, but it says equipment checks are being missed, and no comment mentions equipment. You need a summary the head of nursing can trust.`,
      ask: 'What do you do next?',
      right: ['Rewrite the request: say who decides what, and ask for a count and a real quote', 'The new summary puts late rota changes first, with 61 comments and real quotes that identify nobody. You check them in minutes, and the money goes to the right problem.'],
      wrong: [
        ['Delete the equipment line, read the rest once more and send it to the head of nursing', 'The other points have no counts or proof either. The head of nursing asks, "How many staff said this?" You cannot answer, and the decision waits for the next meeting.'],
        ['Ask the AI, "Are you sure this is correct?", and send it if it says yes', 'The AI says yes, confidently. By lunchtime colleagues are being questioned about checks nobody said were missed. The late rota changes carry on, and staff stop filling in the form.'],
      ],
      risk: 'Colleagues are questioned about something nobody said, and the problem they did report is not fixed.',
      figure: {
          kind: 'window',
          variant: 'editor',
          title: 'Staff comments: search',
          body: '> equipment\n! 0 of 214 comments found {1}\n\n# What the AI wrote:\n"Several staff say equipment checks\n are being missed." {2}',
          notes: ['Not one colleague mentioned equipment.', 'Made up, and written as confidently as the rest.'],
        },
    },
    finance: {
      context: `You work in a finance team. It is Monday, and November's costs are 41,200 over budget. On Thursday the finance director will use your summary of the cost report, all 214 lines of it, to pick one area for a closer look.`,
      problem: `You pasted the report into the company's approved AI chat and typed "summarise this cost report". The summary looks neat, but it says travel is 12 percent over budget. The report shows travel under budget. You need a summary the finance director can trust.`,
      ask: 'What do you do next?',
      right: ['Rewrite the request: say who decides what, and ask for amounts and line numbers', 'The new summary puts agency staff first, 18,400 over, and names lines 1, 17 and 52. You look them up in minutes, and the review picks the right area.'],
      wrong: [
        ['Delete the travel line, read the rest once more and send it to the director', 'The other points have no amounts or line numbers either. The director asks, "Over by how much?" You cannot answer, and the review is postponed.'],
        ['Ask the AI, "Are you sure this is correct?", and send it if it says yes', 'The AI says yes, confidently. The review spends an afternoon on travel, which was never over budget. Agency staff costs keep climbing for another month.'],
      ],
      risk: 'The team investigates a cost that was never a problem, and the real overspend grows.',
      figure: {
          kind: 'window',
          variant: 'editor',
          title: 'November cost report: search',
          body: '> travel\n! Line 2: budget 8,000, actual 7,600 {1}\n\n# What the AI wrote:\n"Travel is 12 percent over budget." {2}',
          notes: ['That is 400 under budget, not over.', 'Made up, and written as confidently as the rest.'],
        },
    },
    it: {
      context: `You work in a software team. It is Monday, a week after a release, and users sent in 214 bug reports. On Thursday your head of engineering will use your summary to give one problem two engineers for the next quarter.`,
      problem: `You pasted the reports into the company's approved AI chat and typed "summarise these bug reports". The summary looks neat, but it lists a memory leak that no report mentions. You need a summary your head of engineering can trust.`,
      ask: 'What do you do next?',
      right: ['Rewrite the request: say who decides what, and ask for a count and a real quote', 'The new summary puts a CSV export that drops the last row first, with 61 reports and real quotes. You check them in minutes, and the two engineers fix what users actually hit.'],
      wrong: [
        ['Delete the memory line, read the rest once more and send it to your boss', 'The other points have no counts or proof either. Your head of engineering asks, "How many users reported this?" You cannot answer, and the planning decision slips.'],
        ['Ask the AI, "Are you sure this is correct?", and send it if it says yes', 'The AI says yes, confidently. Two engineers spend a quarter hunting a leak nobody has seen. The export keeps losing data, and users keep reporting it.'],
      ],
      risk: 'Two engineers spend months on a fault that does not exist, while users keep losing data.',
      figure: {
          kind: 'window',
          variant: 'editor',
          title: 'Bug report export: search',
          body: '> memory\n! 0 of 214 bug reports found {1}\n\n# What the AI wrote:\n"A memory leak is affecting many users." {2}',
          notes: ['Not one user reported a memory problem.', 'Made up, and written as confidently as the rest.'],
        },
    },
  },

  'ai-agents': {
    question: 'What is actually happening inside an AI agent while it works, and how do you direct one so you can trust what it reports?',
    objective: "By the end you will be able to explain the agent loop, manage what goes into an agent's context, and write a brief with a goal, a check, limits and context.",
    general: {
      context: `Sam's complaints file has 214 rows, and the dates are written in many different ways. Sam wants them tidied before the weekly count. An AI agent can open the file and change it by itself, and Sam has a meeting in five minutes.`,
      problem: `The agent will do whatever its instructions allow, and nobody will be watching while it works. If it changes the wrong thing, the weekly count will be wrong, and Sam may not notice.`,
      ask: 'What should Sam tell the agent?',
      right: ['"Work on a copy. Fix only the dates, delete nothing, and show me the row counts."', 'The agent reports 214 rows before and 214 after. It lists 31 possible repeats for Sam to decide on. Sam checks the result in two minutes.'],
      wrong: [
        ['"Clean up this file, fix whatever looks wrong, and tell me when it is all done."', 'The agent says "Done". It also deleted 31 "duplicates", which were customers complaining a second time. The angriest customers vanish from the count, and there is no copy to go back to.'],
        ['"Clean up this file, and please be very careful, because the count matters."', '"Careful" does not say what must not change. The agent still removes 31 rows, and its report says it was careful. Sam finds out when a customer asks why nobody replied.'],
      ],
      risk: 'Information is lost, and nobody notices, because the report says "Done".',
      figure: fig('window', 'editor', 'What the agent can do with the file', '= Open the file and read every row {1}\n? Change what is written in any row\n? Delete rows\n? Save over the original {2}\n\n# Watching while it works: nobody {3}', ['It needs this to do the job.', 'It can do these too, unless it is told not to.', 'Sam will only see what it reports.']),
    },
    health: {
      context: `You work in a clinic, and the reminder calls start at five today. The follow-up list is behind: some overdue patients have no new appointment. An AI agent can open the list and change it by itself, and your next patient is waiting.`,
      problem: `The agent will do whatever its instructions allow, and nobody will be watching while it works. A patient who drops off the list gets no call, and the clinic lead will ask you whether anyone has been missed.`,
      ask: 'What do you tell the agent?',
      right: ['"Suggest a slot for each overdue patient, take nobody off, and show me the count."', 'The agent checks 187 patients, and all 187 are still on the list. It suggests 13 slots and names one patient it could not place. You call that patient yourself before five.'],
      wrong: [
        ['"Bring the follow-up list up to date, and tell me when everything is finished."', 'The agent says "Done". It rebooked 14 patients and removed the one it could not reach. The list looks complete, and that patient never gets a call.'],
        ['"Bring the follow-up list up to date, and be very careful, these are patients."', '"Careful" does not say what must not change. The agent still takes one patient off the list, and its report says every follow-up is up to date. You find out weeks later.'],
      ],
      risk: 'A patient is missed, and nobody notices, because the list looks complete.',
      figure: fig('window', 'editor', 'What the agent can do with the list', '= Read every patient on the list {1}\n? Book and move appointments\n? Change what counts as overdue\n? Take a patient off the list {2}\n\n# Watching while it works: nobody {3}', ['It needs this to do the job.', 'It can do these too, unless it is told not to.', 'You will only see what it reports.']),
    },
    finance: {
      context: `You work in finance, and last month's books close at five today. The bank reconciliation is out: the ledger is 90 below the bank. An AI agent can open the ledger and change it by itself, and you have a meeting before lunch.`,
      problem: `The agent will do whatever its instructions allow, and nobody will be watching while it works. A changed entry could make the balances agree for the wrong reason, and your finance manager will ask you whether the month can be closed.`,
      ask: 'What do you tell the agent?',
      right: ['"Find why the ledger is 90 out, delete nothing, and show me both balances."', 'The agent names the one entry that is wrong and drafts a correction that brings the difference to 0. Nothing was deleted or posted. You check one entry, post it yourself and close on time.'],
      wrong: [
        ['"Make the bank reconciliation balance, and tell me when it is all finished."', 'The agent says "Done. Everything reconciles." It deleted the one payment that did not match. The month closes on wrong figures, and a supplier calls about the payment.'],
        ['"Make the bank reconciliation balance, and be very careful with the ledger."', '"Careful" does not say what must not change. The agent still deletes the payment, and its report says everything reconciles. The auditors find it months later.'],
      ],
      risk: 'The books balance for the wrong reason, and somebody finds out after the month is closed.',
      figure: fig('window', 'editor', 'What the agent can do in the ledger', '= Read every entry {1}\n? Change an amount\n? Change how amounts are rounded\n? Delete an entry {2}\n\n# Watching while it works: nobody {3}', ['It needs this to do the job.', 'It can do these too, unless it is told not to.', 'You will only see what it reports.']),
    },
    it: {
      context: `You work in a software team, and a release goes out at five today. The checkout tests are failing: large orders are not getting their discount. A coding agent can open your files, change them and run commands by itself, and you are due in a meeting.`,
      problem: `The agent will do whatever its instructions allow, and nobody will be watching while it works. A quick fix could make the tests pass without fixing the discount, and your lead will ask you whether the release is safe.`,
      ask: 'What do you tell the agent?',
      right: ['"Fix the discount code, leave the tests alone, and show me the full test output."', 'The agent shows 24 tests passed out of 24, and one changed line in the pricing code. Every test is still there. You read that line and tell your lead the release is safe.'],
      wrong: [
        ['"Fix the failing checkout tests, and tell me when all of them are passing."', 'The agent says "All tests pass." It deleted the one that was failing. The release goes out, and customers with large orders are charged too much.'],
        ['"Fix the failing checkout tests, and be very careful, we release at five."', '"Careful" does not say what must not change. The agent still deletes the failing test, and its report says all tests pass. Customers find the wrong prices before you do.'],
      ],
      risk: 'A fault goes out to customers, and nobody notices, because the report says all tests pass.',
      figure: fig('window', 'editor', 'What the agent can do in the project', '= Read the code and the tests {1}\n? Edit any file\n? Change how discounts are rounded\n? Delete a test {2}\n\n# Watching while it works: nobody {3}', ['It needs this to do the job.', 'It can do these too, unless it is told not to.', 'You will only see what it reports.']),
    },
  },

  'claude-code': {
    question: 'How do you get an AI agent in your terminal to make a real change in code you do not know, and end up with work you would happily sign?',
    objective: 'By the end you will have taken a feature from first question to reviewed pull request with Claude Code, with the agent proving its own work and firm limits on what it may touch.',
    general: {
      context: `Sam has used an AI coding agent to build a small tool that counts the weekly complaints. It took ten minutes and looks professional. Sam has not read the code, and the director wants to use the tool from today.`,
      problem: `The tool shows a total of 187, but the file has 214 complaints. There is no error on the screen, so nobody else would notice that 27 complaints are missing.`,
      ask: 'What should Sam do next?',
      right: ['Have the agent find why 27 are missing, fix the cause and add a check', 'The agent finds that 27 complaints have no date, and counts them as "undated". The new check passes at 214, and it will warn Sam if the total ever stops matching the file.'],
      wrong: [
        ['Share it today, because the numbers are close enough for a weekly summary', 'Most of the 27 missing complaints were about missed engineer visits. The director sees a smaller problem than the real one, and cuts the repair team.'],
        ['Tell the agent, "The total is wrong. Make it say 214", then share it', 'The agent types 214 into the page. The total looks right, but the 27 complaints are still missing. Next week it still says 214, whatever the file holds.'],
      ],
      risk: 'A tool that looks finished gives wrong numbers every week, and people decide with them.',
      figure: fig('window', 'editor', 'The tool against the file', 'Complaints in the file: 214 {1}\nTotal in the tool: 187 {2}\n\n! Missing: 27 complaints\n! Error on the screen: none {3}', ['Counted in the file itself.', 'What the director would see.', 'Nothing tells anybody that something is wrong.']),
    },
    health: {
      context: `You now look after the clinic's shift-swap page, and the colleague who built it has left. Somebody swapped from a night straight into a late shift, and turned up exhausted. The nurse in charge wants a warning when a swap leaves too little rest, before Friday's rota.`,
      problem: `You have never seen the code, and Claude Code could change it in minutes. But last month an agent reported that a change was finished and tested. It had run no tests, the page would not open all night, and a published rota had been edited. This time your name is on it.`,
      ask: 'What do you ask Claude Code to do?',
      right: ['Show a plan first, then a test I can see pass, with published rotas locked', 'You correct the plan before any code changes. The test swaps a night that ends at 08:00 into a late at 13:00, and the page warns. The rotas stay untouched, and it is live before Friday.'],
      wrong: [
        ['Make the change, run all the tests, and tell me when everything is finished', 'It says it is finished, and you have only its word. The warning never appears on Friday, and a second nurse comes in without enough rest.'],
        ['Make the change now, but be extra careful with the rotas we have published', 'A request can be missed. While testing the warning, the agent edits a published rota, and two people come in on the wrong day, just like last month.'],
      ],
      risk: 'Staff work without enough rest, or come in on the wrong day, because a page said it was fine.',
      figure: {
          kind: 'window',
          variant: 'editor',
          title: 'What happened last month',
          body: 'The agent said: finished, all tests pass {1}\n\n! Tests it had run: none {2}\n! Swap page: would not open all night {3}\n! Published rota: edited, 2 people misled {4}',
          notes: ['A confident report.', 'It described tests that never happened.', 'The night team could not swap a shift.', 'A file it should never have touched.'],
        },
    },
    finance: {
      context: `You now look after the finance team's invoices page, and the analyst who built it has moved on. Last month the team retyped 214 lines from it by hand. Your finance manager wants a button that downloads the list as a spreadsheet, before month end on Friday.`,
      problem: `You have never seen the code, and Claude Code could change it in minutes. But last month an agent reported that a change was finished and tested. It had run no tests, the totals were wrong all morning, and an invoice in a closed month had been edited. This time your name is on it.`,
      ask: 'What do you ask Claude Code to do?',
      right: ['Show a plan first, then a test I can see pass, with closed months locked', 'You correct the plan before any code changes. The test adds up the rows in the file, credit notes included, and they match the total on the page. Closed months stay untouched, and it is live before Friday.'],
      wrong: [
        ['Make the change, run all the tests, and tell me when everything is finished', 'It says it is finished, and you have only its word. The file leaves out the credit notes, and the month-end report is wrong on Friday.'],
        ['Make the change now, but be extra careful with the months already closed', 'A request can be missed. While fixing a total, the agent edits an invoice in a closed month, and somebody spends two days finding out why the reports no longer agree.'],
      ],
      risk: 'Reports no longer agree, and somebody spends days finding out which number to believe.',
      figure: {
          kind: 'window',
          variant: 'editor',
          title: 'What happened last month',
          body: 'The agent said: finished, all tests pass {1}\n\n! Tests it had run: none {2}\n! Totals on the page: wrong for a morning {3}\n! Closed month: 1 invoice edited {4}',
          notes: ['A confident report.', 'It described tests that never happened.', 'People were reading those figures.', 'It took somebody two days to find.'],
        },
    },
    it: {
      context: `It is your first week on the integrations team, and the code is 40,000 lines you have never seen. Customers lose events whenever their system has a bad minute, because a failed delivery is never sent again. Your first ticket is to retry them, before the release is cut on Friday.`,
      problem: `Claude Code could make the change in minutes. But last month an agent reported that a task here was finished and tested. It had run no tests, the build broke, and it had edited a database migration that belongs to another team. This time your name is on the pull request.`,
      ask: 'What do you ask Claude Code to do?',
      right: ['Show a plan first, then a test I can see pass, with the migrations locked', 'You correct the plan before any code changes. The test fails once, succeeds on the second try and ends as delivered. The migrations stay untouched, and your pull request is merged before Friday.'],
      wrong: [
        ['Make the change, run all the tests, and tell me when everything is finished', 'It says it is finished, and you have only its word. The build breaks on Friday morning, and the release goes out without your fix. Customers keep losing events.'],
        ['Make the change now, but be extra careful with the other team’s migrations', 'A request can be missed. To store the retries, the agent edits a migration, and the other team finds out when their own release fails.'],
      ],
      risk: 'The build breaks with your name on it, and customers go on losing events.',
      figure: {
          kind: 'window',
          variant: 'editor',
          title: 'What happened last month',
          body: 'The agent said: finished, all tests pass {1}\n\n! Tests it had run: none {2}\n! The build: broken {3}\n! Another team’s migration: edited {4}',
          notes: ['A confident report.', 'It described tests that never happened.', 'The pull request stopped everyone.', 'A file it should never have touched.'],
        },
    },
  },

  antigravity: {
    question: 'How do you hand real work to agents in Antigravity and still know, quickly and for sure, that it is right?',
    objective: 'By the end you will be able to brief an Antigravity agent, steer it through its plan, set how much it may do alone, and check its work through artifacts and the browser agent instead of trusting its word.',
    general: {
      context: `The director likes Sam's complaints tool and now wants a button to choose which week to view. The director reads everything on a phone. Sam gave the job to a coding agent, an AI agent that writes and changes software, and it worked alone for twenty minutes.`,
      problem: `The agent reports, "Done, all tests pass." The tests are small automatic checks on the code. The director's meeting is in an hour, and nobody has looked at the page yet.`,
      ask: 'What should Sam do next?',
      right: ['Ask what was tested, and for a picture of the page on a phone', 'The picture shows the week button cut off at the edge. The agent fixes it and sends a new picture. Sam publishes with time to spare, and the meeting goes well.'],
      wrong: [
        ['Publish it now, because every single one of the tests passed', 'No test looked at a phone. In the meeting the director cannot reach the week button, because it is off the edge of the screen. They stop trusting the tool.'],
        ['Read every changed line of the code before the meeting starts', 'Sam spends the whole hour reading. The code looks fine, because this fault only shows on a screen. The meeting goes ahead with the fault still there.'],
      ],
      risk: 'The first person to find the fault is the person who was relying on it.',
      figure: fig('window', 'editor', 'What Sam knows so far', '= Tests on the code: all pass {1}\n? The page on a phone: nobody has looked {2}\n! The director’s meeting: in one hour {3}', ['Good news, but only about the code.', 'This is how the director will see it.', 'Little time left to find a fault.']),
    },
    health: {
      context: `You help look after a clinic's staff pages. On the swap page, staff offer a shift they cannot work and somebody else picks it up. Almost everybody opens it on a phone, where it was not working. A coding agent, an AI agent that writes and changes software, has just worked on it for twenty minutes.`,
      problem: `The agent reports, "Done, all tests pass." The tests are small automatic checks on the code. Staff need the page tonight to cover Friday's late shift, and nobody has looked at it yet.`,
      ask: 'What do you do next?',
      right: ['Ask what was tested, and for pictures of a swap made on a phone', 'The first picture is a blank page. The agent fixes it and shows a made-up shift being offered on a phone. The page goes live tonight, and Friday is covered.'],
      wrong: [
        ['Publish it now, because every single one of the tests passed', 'No test looked at a phone, and there the page is blank. An offer to swap is never sent. On Friday evening the late shift is one nurse short.'],
        ['Read every changed line of the code before you publish it', 'You spend the evening on eleven files. The code looks fine, because this fault only shows on a screen. The page goes live, and on phones it is blank.'],
      ],
      risk: 'A shift is left short, and the page that should have prevented it looked finished.',
      figure: fig('window', 'editor', 'What you know so far', '= Tests on the code: all pass {1}\n? The page on a phone: nobody has looked {2}\n! Friday’s late shift: not covered yet {3}', ['Good news, but only about the code.', 'This is how almost all staff open it.', 'Staff need the page tonight.']),
    },
    finance: {
      context: `You look after your finance team's expense-claims page. The company's own rule is that a claim over 1,000 needs two approvers. The approval page was showing an error. A coding agent, an AI agent that writes and changes software, has just worked on it for twenty minutes.`,
      problem: `The agent reports, "Done, all tests pass." The tests are small automatic checks on the code. Claims are waiting, month end is tomorrow, and nobody has tried the page yet.`,
      ask: 'What do you do next?',
      right: ['Ask what was tested, and for pictures of a claim over 1,000 going through', 'The pictures show only one approver. The step for the second one has gone. The agent puts it back and shows a made-up claim asking for two people. The claims go out on time.'],
      wrong: [
        ['Publish it now, because all of the tests passed and the error has gone', 'The step that asks for a second approver has gone too, and no test covered it. At month end six claims over the limit turn up with only one name on them.'],
        ['Read every changed line of the code yourself before you publish the page', 'You spend the afternoon on nine files. You look hard at what is there, and miss the step that is no longer there. Large claims go through with one name.'],
      ],
      risk: 'Money is approved by one person, against your own rule, and it surfaces at month end.',
      figure: fig('window', 'editor', 'What you know so far', '= Tests on the code: all pass {1}\n? A claim over 1,000: nobody has tried one {2}\n! Month end: tomorrow {3}', ['Good news, but only about the code.', 'This is where two people must approve.', 'Claims are waiting, so it is tempting to publish.']),
    },
    it: {
      context: `You lead a four-person web team at Parcelwise, a parcel delivery firm. The checkout page, where customers pay, was not working on phones. A coding agent has just worked on it for twenty minutes and changed fourteen files.`,
      problem: `The agent reports, "Done, all tests pass." They are unit tests, so they check the logic and not the screen. The release goes out this afternoon, and nobody has opened the page on a phone yet.`,
      ask: 'What do you do next?',
      right: ['Ask what was tested, and for screenshots of an order placed on a phone', 'The first screenshot is a blank page. The agent fixes it and shows a test order going through at phone width. You release it, and Monday is quiet.'],
      wrong: [
        ['Release it now, because every one of the tests passed after the change', 'No test opened the page on a phone, and there it is blank. On Monday customers ring the support line. They tried to pay and saw nothing at all.'],
        ['Read the whole diff, all fourteen files, before the release goes out', 'You spend the afternoon reading. The code looks fine, because this fault only shows on a screen. The release goes out, and the checkout is blank on phones.'],
      ],
      risk: 'Customers cannot pay, and they find out before you do.',
      figure: fig('window', 'editor', 'What you know so far', '= Unit tests: all pass {1}\n? Checkout on a phone: nobody has looked {2}\n! Release: this afternoon {3}', ['Good news, but only about the logic.', 'This is what the change was for.', 'Little time left to find a fault.']),
    },
  },

  mcp: {
    question: 'How do you connect an AI assistant to your real tools and data in a standard way, and stay in control of what it can see and do?',
    objective: 'By the end you will be able to explain how MCP works, connect a server to an assistant such as Claude Code, and set it up so the assistant reads what it needs and nothing more.',
    general: {
      context: `Sam's complaints tool works well, but every Monday Sam still copies the complaints in by hand. The complaints system also holds every customer's name, address and phone number.`,
      problem: `Sam wants the AI to read new complaints directly. A colleague offers their admin password, which would save an hour every week. It can also view, change and delete every customer record.`,
      ask: 'What should Sam do next?',
      right: ['Set up a connection that can only read the complaint text, date and area', 'The Monday copying is gone. Weeks later a complaint contains a trick instruction, and nothing can be changed. No names or phone numbers were ever within reach.'],
      wrong: [
        ['Use the admin password now, and change it once things calm down a little', 'Things never calm down. A hidden instruction inside one complaint tricks the AI into changing customer records. The log shows the colleague\'s name, so nobody can tell what happened.'],
        ['Use the password, but tell the AI to only read and never change anything', 'It works for three weeks. Then the AI misreads a request and closes 40 open complaints. The instruction was only a request, and the password allowed everything.'],
      ],
      risk: 'Customer data is changed or leaked, and the company has to explain why.',
      figure: fig('window', 'editor', 'What the admin password opens', '= The complaints {1}\n! Every name, address and phone number {2}\n! Changing and deleting any record {3}', ['The only part Sam needs.', 'Far more than the job needs.', 'Reading is one thing. Changing is another.']),
    },
    health: {
      context: `You work in a clinic. Every Monday the clinic lead wants a list of what ran short last week, before the supplier calls at ten. You copy it by hand from the stock system into the AI assistant your clinic allows, and it takes an hour.`,
      problem: `You want the assistant to read the stock list directly. A colleague offers the admin login, which would save that hour. But it also opens the rota, the staff files and every patient record in the clinic.`,
      ask: 'What do you do next?',
      right: ['Set up a connection that can only read the stock list, and nothing else', 'The Monday copying is gone. Weeks later a delivery note contains a trick instruction, and nothing can be changed. The patient records were never within reach.'],
      wrong: [
        ['Use the admin login now, and change it once things calm down a little', 'Things never calm down. A hidden instruction in a delivery note leads the assistant into the staff files. The log shows your colleague\'s name, so nobody can tell what happened.'],
        ['Use the login, but tell the assistant to only read and never change it', 'It works for three weeks. Then the assistant misreads a request and corrects the stock counts. Dressings show as in stock, nobody orders them, and they run out. The login allowed everything.'],
      ],
      risk: 'Patient records are within reach of a tool that only needed the supply cupboard.',
      figure: {
          kind: 'window',
          variant: 'editor',
          title: 'What the admin login opens',
          body: '= The stock list {1}\n! The rota and the staff files {2}\n! Every patient record in the clinic {3}',
          notes: ['The only part you need.', 'Nothing to do with supplies.', 'No stock question should ever reach these.'],
        },
    },
    finance: {
      context: `You work in a finance team. Every Monday your finance manager wants a list of overdue supplier invoices by ten. You copy it by hand from the ledger into the AI assistant your company allows, and it takes an hour.`,
      problem: `You want the assistant to read the invoices directly. A colleague offers the ledger admin password, which would save that hour. But it can also post entries, change a supplier's bank details and release a payment.`,
      ask: 'What do you do next?',
      right: ['Set up a connection that can only read the invoices, and nothing else', 'The Monday copying is gone. Weeks later an invoice contains a trick instruction, and nothing can be changed. Posting and paying still need a person.'],
      wrong: [
        ['Use the password now, and change it once month end is out of the way', 'Another month end always comes. A hidden instruction in one invoice changes a supplier\'s bank details. The log shows your colleague\'s name, so nobody can tell what happened.'],
        ['Use it, but tell the assistant to only read and never post anything', 'It works for three weeks. Then you ask it to clear up the overdue list, and it releases a payment. The instruction was only a request, and the password allowed everything.'],
      ],
      risk: 'Money leaves the company, and nobody can say who approved it.',
      figure: {
          kind: 'window',
          variant: 'editor',
          title: 'What the ledger password opens',
          body: '= Read the overdue invoices {1}\n! Post entries, change bank details {2}\n! Release a payment {3}',
          notes: ['The only part you need.', 'Reading is one thing. Changing is another.', 'Money that has gone may not come back.'],
        },
    },
    it: {
      context: `You work at a software company. Every Monday your head of support wants a summary of last week's refund complaints by ten. You export the tickets by hand and paste them into your AI assistant, and it takes an hour.`,
      problem: `You want the assistant to read the tickets directly. A colleague offers the production database password, which would save that hour. But it opens every customer record you hold, and it can change or delete them.`,
      ask: 'What do you do next?',
      right: ['Set up a connection that can only search the tickets, and nothing else', 'The Monday copying is gone. Weeks later a ticket contains a trick instruction, and nothing can be changed. Live customer data was never within reach.'],
      wrong: [
        ['Use the password now, and rotate it once the next release is finished', 'There is always a next release. A hidden instruction in one ticket gets customer emails copied into a summary. The log shows a shared account, so nobody can tell what happened.'],
        ['Use it, but tell the assistant to only read and never write anything', 'It works for three weeks. Then you ask it to tidy up duplicate tickets, and it deletes live rows. The instruction was only a request, and the password allowed everything.'],
      ],
      risk: 'Live customer data is damaged or leaked by a tool that only needed to read tickets.',
      figure: {
          kind: 'window',
          variant: 'editor',
          title: 'What the production password opens',
          body: '= Last week’s refund tickets {1}\n! Every customer record you hold {2}\n! Changing and deleting live data {3}',
          notes: ['The only part you need.', 'Far more than the job needs.', 'Reading is one thing. Writing is another.'],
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
