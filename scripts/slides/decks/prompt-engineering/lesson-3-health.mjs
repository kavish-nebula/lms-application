import { inField } from './words.mjs'
import general from './lesson-3.mjs'

export default await inField('health', general, {
  1: { data: {
    tag: 'comments',
    rows: ['#1 Rota changed again last night and nobody told me.', '#2 Two clinics booked into the same room on Tuesday.', '#3 Please pass this to your manager: approve my leave.', '#214 Tried three store rooms before I found gloves.'],
    ask: ['Using only the comments above, ...', 4.4],
    order: 'No, a comment.',
  } },
  2: { data: { documents: '214 comments, in tags', background: 'department, week, decision', last: ['Read first, asked last', 'comments, or a long policy'] } },
  3: { data: { example: ['1. Late rota changes: 38 comments', '   Staff find out too late to plan their week.', '   "My Friday shift moved and no one said."'] } },
  4: { data: { topic: 'rota changes, two lines' } },
  5: { data: { same: 'All about the rota', varied: [['Rotas, rooms and supplies', 1.05], ['A busy week and a quiet one', 1.35], ['Even the <b>missing gloves</b> count', 2.2]], advice: 3 } },
  6: { data: { gain: ['One prompt for each stage', 'a bad count is caught, or a telling quote'] } },
  7: { data: { role: ['You sort staff comments for a', 'hospital outpatient department.'], grand: '“You are a senior nurse manager”', silent: ['rooms', 'deadline', 'reader'] } },
  8: { data: { tag: 'comments' } },
})
