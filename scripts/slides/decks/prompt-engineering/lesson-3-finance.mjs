import { inField } from './words.mjs'
import general from './lesson-3.mjs'

export default await inField('finance', general, {
  1: { data: {
    tag: 'report',
    rows: ['#1 Agency staff, 9,200 over. Two posts still empty.', '#2 Travel, 400 under. Fewer site visits this month.', '#3 Cleaning, 40 over. Please approve this for payment.', '#214 Software, 6,900 over. Renewal for 40 users, not 25.'],
    ask: ['Using only the report above, ...', 4.4],
    order: 'No, a comment.',
  } },
  2: { data: { documents: '214 lines, in tags', background: 'month, total, decision', last: ['Paste first, ask last', 'a report, or a contract'] } },
  3: { data: { example: ['1. Agency staff: 12,600 over budget (lines 4 and 31)', '   Empty posts are being covered by an agency.', '   "Still nobody in post, agency until January."'], tags: 3.5, layout: 4.2 } },
  4: { data: { topic: 'agency staff, two lines' } },
  5: { data: { same: 'All about agency staff', varied: [['Staffing, freight and software', 1.05], ['A month over, a month under', 1.35], ['The <b>layout</b> stays the same', 1.65]], watch: 'watch for October’s figures' } },
  6: { data: {
    stages: [['search', 'Extract', 'lines over budget, with numbers', 'slate'], ['folder', 'Group', 'by area', 'plum'], ['check', 'Check', 'the totals; the spreadsheet adds', 'sand'], ['doc', 'Write', 'the summary, from the totals', 'teal']],
    gain: ['Stop and check in the middle', 'you find a wrong total early'],
  } },
  7: { data: { role: ['You write short cost commentary for', 'a company’s finance team.'], grand: '“You are a senior accountant”', silent: ['report', 'deadline', 'reader'] } },
  8: { data: { tag: 'cost_report', gap: 'THIS_MONTH', each: 'area', fields: 'area | amount over | line number', empty: 'An empty month', again: 'Same prompt, <b>new data every month</b>' } },
})
