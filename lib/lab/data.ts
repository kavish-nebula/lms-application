import { NEBULA_COURSES, type NebulaCourse, type Topic } from '@/lib/data'

/* ───────── Discovery Lab content ─────────
   Six zones ring a central hub, one per area of the catalog. Each zone holds
   three discovery objects; inspecting one reveals a clue. With all three clues
   found, the zone's puzzle opens, and solving it unlocks the matching courses. */

/** Which reusable 3D asset an object is drawn with (see components/lab/three/assets.tsx). */
export type AssetKind =
  | 'rack'
  | 'globe'
  | 'gauge'
  | 'blocks'
  | 'prism'
  | 'lever'
  | 'scope'
  | 'bars'
  | 'funnel'
  | 'lattice'
  | 'scale'
  | 'mirror'
  | 'chairs'
  | 'easel'
  | 'compass'
  | 'crate'

export interface LabObject {
  id: string
  name: string
  kind: AssetKind
  /** what inspecting the object teaches; the puzzle is answered from these */
  clue: string
}

export interface LabPuzzle {
  question: string
  options: [string, string, string]
  answer: 0 | 1 | 2
  /** the object whose clue gives the answer away, named in the hint after a wrong try */
  hintFrom: string
  /** shown once it is solved */
  why: string
}

export interface LabZone {
  id: string
  name: string
  short: string
  blurb: string
  topics: Topic[]
  /** zone accent, used for the platform rim, beacon and HUD dot */
  color: string
  objects: [LabObject, LabObject, LabObject]
  puzzle: LabPuzzle
}

export const ZONES: LabZone[] = [
  {
    id: 'cloud',
    name: 'Cloud Deck',
    short: 'Cloud',
    blurb: 'Where apps live when they are not on your laptop.',
    topics: ['Cloud'],
    color: '#5fa7b4',
    objects: [
      { id: 'cloud-rack', name: 'Server rack', kind: 'rack', clue: 'You rent compute by the second. When traffic drops, machines can be released instead of sitting idle.' },
      { id: 'cloud-globe', name: 'Region globe', kind: 'globe', clue: 'Providers run regions around the world. Running your app close to your users cuts the wait for every request.' },
      { id: 'cloud-meter', name: 'Billing meter', kind: 'gauge', clue: 'The meter runs while resources run. Anything left switched on keeps costing money, used or not.' },
    ],
    puzzle: {
      question: 'Traffic to your app triples every Friday night, then falls back. What does the cloud let you do?',
      options: [
        'Buy three times the servers so Friday is covered',
        'Scale out for the peak, then scale back in afterwards',
        'Move the app into a region closer to your office',
      ],
      answer: 1,
      hintFrom: 'cloud-rack',
      why: 'Renting by the second means you pay for Friday’s extra machines only on Friday.',
    },
  },
  {
    id: 'web',
    name: 'Code Forge',
    short: 'Web',
    blurb: 'Three layers make every page you have ever used.',
    topics: ['Web Dev'],
    color: '#a77bc0',
    objects: [
      { id: 'web-blocks', name: 'HTML blocks', kind: 'blocks', clue: 'HTML is the structure: headings, lists, forms and buttons, stacked like blocks.' },
      { id: 'web-prism', name: 'CSS prism', kind: 'prism', clue: 'CSS decides how that structure looks, and how it reflows on a small screen.' },
      { id: 'web-lever', name: 'JavaScript lever', kind: 'lever', clue: 'JavaScript reacts to what people do: clicks, typing and data arriving.' },
    ],
    puzzle: {
      question: 'A button looks exactly right, but nothing happens when you click it. Which layer do you check first?',
      options: ['HTML, the structure', 'CSS, the styling', 'JavaScript, the behaviour'],
      answer: 2,
      hintFrom: 'web-lever',
      why: 'It looks right, so structure and style are fine. Reacting to a click is JavaScript’s job.',
    },
  },
  {
    id: 'data',
    name: 'Data Observatory',
    short: 'Data',
    blurb: 'Questions in, honest answers out.',
    topics: ['Data Analytics', 'Data Viz'],
    color: '#d0795a',
    objects: [
      { id: 'data-scope', name: 'Query telescope', kind: 'scope', clue: 'A query asks a precise question: which rows, which columns, grouped how.' },
      { id: 'data-bars', name: 'Bar monolith', kind: 'bars', clue: 'A bar chart compares amounts. A line chart shows change over time.' },
      { id: 'data-funnel', name: 'Cleaning funnel', kind: 'funnel', clue: 'Clean the data first. Duplicates and blanks quietly skew every total built on top of them.' },
    ],
    puzzle: {
      question: 'Monthly sales jumped 40%, but half of the new rows turn out to be duplicates. What comes first?',
      options: [
        'Remove the duplicates, then re-run the totals',
        'Pick a chart that makes the jump stand out',
        'Report the 40% and fix the data next month',
      ],
      answer: 0,
      hintFrom: 'data-funnel',
      why: 'Every number built on dirty rows is wrong, so cleaning comes before any chart.',
    },
  },
  {
    id: 'ai',
    name: 'AI Core',
    short: 'AI',
    blurb: 'Models that learn from examples, and their limits.',
    topics: ['AI & ML'],
    color: '#c95f8f',
    objects: [
      { id: 'ai-lattice', name: 'Neural lattice', kind: 'lattice', clue: 'A model learns patterns from examples instead of following rules someone wrote by hand.' },
      { id: 'ai-scale', name: 'Train/test scale', kind: 'scale', clue: 'Hold back data the model never sees in training. Scoring on it is how you know the model works on new cases.' },
      { id: 'ai-mirror', name: 'Bias mirror', kind: 'mirror', clue: 'A model mirrors its data. Gaps and bias in the examples show up in its answers.' },
    ],
    puzzle: {
      question: 'Your model scores 99% on its training data but only 60% on data it has never seen. What happened?',
      options: [
        'It needs a faster computer',
        'It memorised the examples instead of learning the pattern',
        'The new data must be wrong',
      ],
      answer: 1,
      hintFrom: 'ai-scale',
      why: 'That gap is overfitting. Held-back test data is exactly what exposes it.',
    },
  },
  {
    id: 'design',
    name: 'Design Studio',
    short: 'Design',
    blurb: 'Making things people can actually use.',
    topics: ['UX Design', 'Visual Design'],
    color: '#6f9f8a',
    objects: [
      { id: 'design-chairs', name: 'Interview corner', kind: 'chairs', clue: 'Watch people use the thing. What they do beats what they say they would do.' },
      { id: 'design-easel', name: 'Wireframe easel', kind: 'easel', clue: 'Sketch flows on paper first. Moving a box is cheaper than rewriting code.' },
      { id: 'design-blocks', name: 'Hierarchy stack', kind: 'blocks', clue: 'Size, weight and space tell the eye what to read first.' },
    ],
    puzzle: {
      question: 'People keep missing the Save button. What is your first move?',
      options: [
        'Make every button on the screen bigger',
        'Write a help page that explains where Save is',
        'Watch a few people try to save, then fix the hierarchy',
      ],
      answer: 2,
      hintFrom: 'design-chairs',
      why: 'Watching shows why they miss it. Hierarchy then makes Save the thing the eye finds.',
    },
  },
  {
    id: 'product',
    name: 'Strategy Room',
    short: 'Product',
    blurb: 'Deciding what is worth building, and what is not.',
    topics: ['Product'],
    color: '#c9a45c',
    objects: [
      { id: 'product-compass', name: 'Problem compass', kind: 'compass', clue: 'Start from the problem, not from the feature someone asked for.' },
      { id: 'product-scale', name: 'Trade-off scale', kind: 'scale', clue: 'Every yes spends time you cannot spend elsewhere. Saying no is a decision too.' },
      { id: 'product-crate', name: 'Scope crate', kind: 'crate', clue: 'Ship the smallest version that tests whether the idea is useful.' },
    ],
    puzzle: {
      question: 'Three teams each want their feature in the next release, and there is room for one. How do you choose?',
      options: [
        'Build all three at half quality',
        'Pick the one that best solves the most important problem, and explain the trade-off',
        'Pick the team that asked first',
      ],
      answer: 1,
      hintFrom: 'product-compass',
      why: 'The problem decides, and naming the trade-off makes the no easier to hear.',
    },
  },
]

export const OBJECTS: Array<LabObject & { zone: string }> = ZONES.flatMap((z) => z.objects.map((o) => ({ ...o, zone: z.id })))
export const TOTAL_CLUES = OBJECTS.length

export const zoneById = (id: string | null | undefined): LabZone | undefined => ZONES.find((z) => z.id === id)
export const objectById = (id: string | null | undefined) => OBJECTS.find((o) => o.id === id)

/** The catalog courses a solved zone unlocks. */
export const zoneCourses = (z: LabZone): NebulaCourse[] => NEBULA_COURSES.filter((c) => z.topics.includes(c.topic))

/* ───────── Layout: zones sit on a ring around the hub ───────── */

export const RING_RADIUS = 10

export const PLATFORM_R = 3.2
const OBJ_R = 1.9
/** objects fan out across the side of the platform that faces the arriving camera */
const SPREAD = [-0.95, 0, 0.95]
/** the beacon stands between the objects and the hub */
const BEACON_BACK = 1.1

type V3 = [number, number, number]

export const zoneAngle = (i: number) => (i / ZONES.length) * Math.PI * 2

/** World position of a zone's centre on the floor. Zone 0 faces the starting camera. */
export function zonePosition(i: number): V3 {
  const a = zoneAngle(i)
  return [Math.sin(a) * RING_RADIUS, 0, Math.cos(a) * RING_RADIUS]
}

/** Object position relative to its zone centre, and the way it faces. */
export function objectLocal(zoneIndex: number, objIndex: number): { pos: V3; facing: number } {
  const a = zoneAngle(zoneIndex)
  const oa = a + SPREAD[objIndex]
  return {
    pos: [Math.sin(oa) * OBJ_R - Math.sin(a) * 0.4, 0.3, Math.cos(oa) * OBJ_R - Math.cos(a) * 0.4],
    facing: oa,
  }
}

export function beaconLocal(zoneIndex: number): V3 {
  const a = zoneAngle(zoneIndex)
  return [-Math.sin(a) * BEACON_BACK, 0, -Math.cos(a) * BEACON_BACK]
}

/** Where a screen label is pinned in the world: `zone:<id>` above a beacon, or an object id. */
export function labelAnchor(id: string): V3 | null {
  if (id.startsWith('zone:')) {
    const i = ZONES.findIndex((z) => z.id === id.slice(5))
    if (i < 0) return null
    const [x, , z] = zonePosition(i)
    const [bx, , bz] = beaconLocal(i)
    return [x + bx, 4.3, z + bz]
  }
  for (let i = 0; i < ZONES.length; i++) {
    const k = ZONES[i].objects.findIndex((o) => o.id === id)
    if (k < 0) continue
    const [x, , z] = zonePosition(i)
    const { pos } = objectLocal(i, k)
    return [x + pos[0], 2.75, z + pos[2]]
  }
  return null
}
