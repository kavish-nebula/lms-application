// The words of the slides come from the module itself, so a slide always says exactly what was recorded.
//
// A slide's scene gets the slide's `data`: the words on the pictures. A field's deck (lesson-1-health.mjs) is the
// general one with that field's narration and questions, and it lists only what its pictures say or do differently.
import '../../ts.mjs'
import { resolve } from 'node:path'
import { bindEdition } from '../../content/helpers.mjs'
import { editionsFor } from '../../content/check.mjs'
const { mergeEdition } = await import('../../../apps/web/lib/library/editions.ts')
const { SECTOR_LABEL } = await import('../../../apps/web/lib/library/sectors.ts')

/** The tools for one module's decks, such as wordsFor('prompt-engineering'). */
export async function wordsFor(name) {
  const general = (await import(`../../content/ai/${name}.mjs`)).default
  const plan = (await import(`./${name}.mjs`)).default
  const editions = Object.fromEntries(await editionsFor(resolve(import.meta.dirname, `../../content/ai/${name}.mjs`)))
  const modules = { general }
  const moduleFor = (field) => (modules[field] ??= mergeEdition(structuredClone(general), bindEdition(structuredClone(editions[field]), general)))
  const planFor = async (field) => (field === 'general' ? plan : (await import(`./${name}.${field}.mjs`)).default)

  /** Give a lesson's slides their words: `slides` holds the pictures, one for each narrated step, in order. */
  function speak(n, slides, field) {
    const { steps } = moduleFor(field).concept.videos[n - 1]
    if (steps.length !== slides.length) throw new Error(`Lesson ${n} has ${steps.length} steps and ${slides.length} slides`)
    return slides.map(({ ask, ...s }, i) => {
      const q = steps[i].predict
      if (!!q !== !!ask) throw new Error(`Lesson ${n}, slide ${i + 1}: ${q ? 'the step asks a question; give the slide an ask' : 'the step has no question'}`)
      return { ...s, say: steps[i].say, ...(q ? { ask: { ...ask, prompt: q.prompt, options: q.options.map((o) => ({ text: o.text, correct: o.correct, why: o.rationale })) } } : {}) }
    })
  }
  const kicker = (page, field) => [plan.title, ...(field === 'general' ? [] : [SECTOR_LABEL[field]]), page].join(' · ')

  /** A lesson's deck. */
  function lesson(n, { slides, ...deck }) {
    return { n, kicker: kicker(`Lesson ${n}`, 'general'), recap: general.concept.videos[n - 1].recap, ...deck, slides: speak(n, slides, 'general') }
  }

  /** Give the hook's slides their words. */
  function tell(slides, { hook: { parts } }) {
    if (parts.length !== slides.length) throw new Error(`The hook has ${parts.length} parts and ${slides.length} slides`)
    return slides.map((s, i) => ({ ...s, say: parts[i].say }))
  }
  /** The problem hook. It ends on the learner's decision, not on a list of answers. */
  function hook({ slides, ...deck }) {
    return { n: 0, kicker: kicker('Problem hook', 'general'), end: ['Your', 'decision'], close: general.hook.guess.prompt, ...deck, slides: tell(slides, plan) }
  }

  /** A deck set in one field. `changes`: what differs, by slide number: `data` (word by word), or a `head`, `ask` place or whole `scene`. A field whose story is longer adds whole slides after the last number. */
  async function inField(field, deck, changes, more = {}) {
    const extra = Object.keys(changes).filter((k) => !deck.slides[k - 1])
    for (const k of extra) if (!changes[k].scene) throw new Error(`There is no slide ${k}`)
    const slides = [...deck.slides, ...extra.map(() => ({}))].map((s, i) => {
      const { data, ...own } = changes[i + 1] ?? {}
      // a misspelt name would quietly leave the general words on the slide
      if (!own.scene) for (const k of Object.keys(data ?? {})) if (!(k in (s.data ?? {}))) throw new Error(`Slide ${i + 1} for ${field}: the general slide has no "${k}"`)
      return { ...s, ...own, data: own.scene ? data : { ...s.data, ...data } }
    })
    const mod = moduleFor(field)
    const words = deck.n
      ? { kicker: kicker(`Lesson ${deck.n}`, field), recap: mod.concept.videos[deck.n - 1].recap, slides: speak(deck.n, slides, field) }
      : { kicker: kicker('Problem hook', field), close: mod.hook.guess.prompt, slides: tell(slides, await planFor(field)) }
    return { ...deck, ...words, ...more }
  }

  return { lesson, hook, inField }
}
