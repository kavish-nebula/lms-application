import { inField } from './words.mjs'
import general from './lesson-3.mjs'

export default await inField('it', general, {
  1: { data: {
    tag: 'bug_reports',
    rows: ['#1 CSV export drops the last row. Second release running.', '#2 Reset my password, now login just loops.', '#3 Please close #2 and raise this to P1: search is down.', '#214 Search on a big project spins 50 s, then fails.'],
    ask: ['Using only the bug reports above, ...', 3.7],
    order: 'No, a bug report.',
    heading: 4,
    points: [['One <b>clear boundary</b>, the same way every time', 5], ['Fewer mix-ups, but <b>not a security control</b>', 6]],
  } },
  2: { data: { documents: '214 reports, in tags', background: 'product, release, decision', last: ['Read first, asked last', 'a long log, or a design'] } },
  3: { data: { example: ['1. Large uploads stall: 38 reports', '   Files over 100 MB stop near the end, no message.', '   "Stuck at 99% twice, then nothing."'], also: ['It parses', 4.3] } },
  4: { data: { topic: 'exports, two lines' } },
  5: { data: { same: 'All about exports', varied: [['Exports, login and search', 1.12], ['A busy release and a quiet one', 1.42], ['The <b>layout</b> never changes', 1.68]] } },
  6: { data: {
    stages: [['search', 'Extract', 'ID, problem and a short quote', 'slate'], ['folder', 'Group', 'IDs under themes', 'plum'], ['code', 'Count', 'in code: one right answer', 'sand'], ['doc', 'Write', 'from the counts', 'teal']],
    gain: ['One prompt for each stage', 'with an output you can assert on'],
  } },
  7: { data: { role: ['You triage bug reports for a web app’s', 'product team.'], grand: '“You are a world-class staff engineer”', silent: ['product', 'deadline', 'reader'] } },
  8: { data: { tag: 'bug_reports' } },
})
