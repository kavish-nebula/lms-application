import { hook } from './words.mjs'

export default hook({
  title: ['Five minutes left.', 'One messy file.'],
  icon: 'clock',
  slides: [
    {
      chapter: 'The situation', hue: 'teal', head: ['One messy file,', 'and five minutes'],
      data: {
        file: ['doc', 'Complaints file, 214 rows'],
        rows: [['12/3/26'], ['March 12th'], ['12-03-2026'], ['3.12.26']],
        need: ['calendar', 'The weekly count', 'needs every date tidied first', 1],
        agent: ['An AI agent', 'gets the job', 2],
        does: [['Answers questions', 3], ['Opens the file', 4.2], ['Changes it, by itself', 4.55]],
        away: ['clock', 'Sam’s meeting', 'starts in five minutes', 5],
      },
      scene(A, d) {
        A.doc({ x: 140, y: 330, w: 800, h: 342, title: d.file[1], icon: d.file[0], at: d.file[2] ?? 0, lines: d.rows.map(([text, at, lit]) => ({ text, ...(at === undefined ? {} : { at }), ...(lit === undefined ? {} : { lit, litTone: 'rust' }) })) })
        A.card({ x: 140, y: 715, w: 800, h: 165, icon: d.need[0], title: d.need[1], text: d.need[2], tone: 'rust', at: d.need[3] })
        A.card({ x: 1010, y: 330, w: 770, h: 160, icon: 'robot', title: d.agent[0], text: d.agent[1], tone: 'plum', fill: true, at: d.agent[2] })
        d.does.forEach(([text, at], i) => A.pill(text, { x: 1010, y: [515, 595, 675][i] - 5, icon: ['chat', 'folder', 'gear'][i], tone: ['slate', 'plum', 'plum'][i], at }))
        A.card({ x: 1010, y: 750, w: 770, h: 130, icon: d.away[0], title: d.away[1], text: d.away[2], tone: 'slate', at: d.away[3] })
      },
    },
    {
      chapter: 'The problem', hue: 'rust', head: ['It does whatever', 'Sam’s words allow'],
      data: {
        needs: ['Read the file', 'the job needs this'],
        could: [['gear', 'Change any row', 'nothing says no'], ['cross', 'Delete rows', 'nothing says no'], ['repost', 'Save over it', 'no original left']],
        alone: 'Sam is in a meeting. <b>Nobody is watching</b>',
        then: 'The count goes wrong, and <b>Sam may not notice</b>',
      },
      scene(A, d) {
        A.hub({ y: 550, rx: 610, ry: 150, w: 440, h: 145, centre: { icon: 'robot', label: 'The agent', at: 0 }, nodes: [
          { icon: 'eye', title: d.needs[0], text: d.needs[1], tone: 'teal', at: 1 },
          ...d.could.map(([icon, title, text], i) => ({ icon, title, text, tone: 'rust', at: [2.15, 2.5, 2.75][i] })),
        ] })
        A.badge(d.alone, { y: 835, at: 3, out: 4 })
        A.badge(d.then, { y: 835, at: 4.15 })
      },
    },
  ],
})
