import { inField } from './words.mjs'
import general from './lesson-1.mjs'

export default await inField('health', general, {
  1: { data: { from: ['doc', 'A week of staff comments'], reader: 'for the head of nursing' } },
  2: { data: { start: '“The late shift was …”', next: ['busy', 'moved', 'purple'] } },
  4: { data: { ideas: ['List the week’s top staff problems', 'Answer medical questions with no check', 'Predict which staff will leave'] } },
  6: { data: { staysOut: [['pulse', 'Patient details', 4.15], ['badge', 'Job titles', 4.5], ['users', 'Staff names', 4.7]] } },
  7: { data: { page: [
    'Weekly staff comments summary',
    'the outpatient office, every Monday',
    'reading 214 comments takes all morning',
    'one week of comments, names removed',
    'the top three problems, with counts and quotes',
    'the head of nursing picks one problem to fix',
    'every count matches the comments',
    'give clinical advice, or name a colleague',
  ] } },
})
