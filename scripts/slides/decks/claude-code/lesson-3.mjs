import { lesson } from './words.mjs'

export default lesson(3, {
  title: ['Strict rules,', 'helpers and jobs'],
  icon: 'shield',
  slides: [
    {
      chapter: 'Your turn', hue: 'rust', head: ['It read the rule', 'and broke it'],
      ask: { at: 4.5, x: 880, y: 315, w: 900 },
      data: {
        job: '> a cancelled meeting still shows',
        did: '~ Edit data/live/bookings.json',
        rule: '# never edit data/live/',
        none: 'real bookings stay as they are',
      },
      scene(A, d) {
        A.card({ x: 140, y: 325, w: 680, h: 145, icon: 'eye', title: 'Claude reads it', text: 'the prompt, CLAUDE.md, a skill', tone: 'teal', at: 0 })
        A.card({ x: 140, y: 488, w: 680, h: 145, icon: 'thumb', title: 'Usually followed', text: 'that is fine for most preferences', tone: 'sand', at: 1 })
        A.card({ x: 880, y: 325, w: 900, h: 165, icon: 'lock', title: 'Some rules have no exceptions', text: d.none, tone: 'plum', fill: true, at: 3, out: 4.4 })
        A.doc({ x: 140, y: 651, w: 680, h: 250, title: 'What happened', icon: 'robot', mono: true, dense: true, at: 3, lines: [{ text: d.job, tone: 'plum' }, { text: d.did, at: 3.4, lit: 3.4, litTone: 'rust' }, { text: d.rule, at: 3.6, tone: 'slate' }] })
      },
    },
    {
      chapter: 'Two kinds of rule', hue: 'teal', head: ['A guideline', 'or a guarantee'],
      data: {
        soft: ['Guideline: Claude decides', 'Your prompt, CLAUDE.md, skills', 'Style and preferences', 'chat'],
        hard: ['Guarantee: works every time', 'Deny rules, ask rules, hooks', 'Passwords, real data', 'lock'],
        show: [0, 1],
        when: [0, 1],
        hook: 2,
        small: 3,
        upkeep: 'somebody must keep each one up to date',
      },
      scene(A, d) {
        const [a, b] = d.when
        A.versus({ y: 325, h: 340,
          left: { title: d.soft[0], icon: d.soft[3], tone: 'teal', at: d.show[0], points: [{ text: d.soft[1], icon: 'doc', at: a + 0.25 }, { text: d.soft[2], icon: 'check', at: a + 0.5 }, { text: 'Can be missed, or lost', icon: 'bell', at: a + 0.75 }] },
          right: { title: d.hard[0], icon: d.hard[3], tone: 'plum', at: d.show[1], points: [{ text: d.hard[1], icon: 'gear', at: b + 0.25 }, { text: d.hard[2], icon: 'shield', at: b + 0.5 }, { text: 'Only where one exception does real harm', icon: 'star', at: b + 0.75 }] } })
        if (d.hook !== null) A.card({ x: 140, y: 705, w: 800, h: 165, icon: 'link', title: 'A hook', text: 'your command, runs at a fixed moment', tone: 'sand', at: d.hook })
        A.card({ x: d.hook === null ? 140 : 980, y: 705, w: d.hook === null ? 1640 : 800, h: 165, icon: 'folder', title: 'Use only a few', text: d.upkeep, tone: 'rust', at: d.small })
      },
    },
    {
      chapter: 'The settings', hue: 'slate', head: ['Deny, then ask,', 'then allow'],
      data: {
        deny: ['"Read(./.env)",', '"Edit(./data/live/**)"'],
        when: { allow: 1, ask: 1.45, deny: 2, hook: 3, back: 4 },
        off: 'passwords, live bookings',
      },
      scene(A, d) {
        const w = d.when, line = (text, at, tone) => ({ text, ...(at === undefined ? {} : { lit: at, litTone: tone }) })
        A.doc({ x: 140, y: 325, w: 1040, h: 105 + 45 * (7 + d.deny.length), title: '.claude/settings.json', icon: 'gear', mono: true, dense: true, at: 0, lines: [
          line('"permissions": {'), line('  "allow": ["Bash(npm test)", …],', w.allow, 'green'), line('  "ask":   ["Bash(git push *)"],', w.ask, 'sand'), line('  "deny":  [', w.deny, 'rust'),
          ...d.deny.map((text) => line(`    ${text}`, w.deny, 'rust')), line('  ] },'), line('"hooks": { "Stop": [ …', w.hook, 'plum'), line('  "npm run typecheck 1>&2 || exit 2" ] }', w.hook, 'plum'),
        ] })
        ;[['cross', '1. Deny', d.off, 'rust', 0.3], ['bell', '2. Ask', 'before a git push', 'sand', 0.5], ['check', '3. Allow', 'the two checking commands', 'green', 0.65], ['repost', 'The hook', 'errors send Claude back', 'plum', w.back]].forEach(([icon, title, text, tone, at], i) => A.card({ x: 1240, y: 325 + i * 141, w: 540, h: 128, icon, title, text, tone, fill: i === 3, at }))
      },
    },
    {
      chapter: 'Subagents', hue: 'plum', head: ['Helpers with', 'short reports'],
      data: { noise: 'search results, test output' },
      scene(A, d) {
        const svg = A.svgLayer(A.stage)
        A.card({ x: 140, y: 400, w: 520, h: 300, center: true, icon: 'chat', title: 'Your main session', text: 'stays clear', tone: 'plum', fill: true, at: 0 })
        ;[['search', 'Explore', 'large searches', 'teal', 1], ['eye', 'A reviewer', 'can read, cannot change files', 'sand', 2], ['check', 'A test runner', 'runs all the tests', 'green', 2.5]].forEach(([icon, title, text, tone, at], i) => {
          const y = 325 + i * 157, mid = y + 72, from = A.t(at), line = A.link(svg, 660, 550, 1000, mid), dot = A.el(A.stage, 'abs packet')
          A.card({ x: 1000, y, w: 780, h: 144, icon, title, text, tone, at })
          A.on((T, now) => {
            line.draw(A.prog(T, from - 0.2, 0.6))
            const q = (now / 2 + i / 3) % 1, p = line.at(1 - q)
            A.put(dot, { x: p.x, y: p.y, o: A.prog(T, from + 0.5, 0.4) * A.bell(q) })
          })
        })
        A.pill(`Stays with the helper: ${d.noise}`, { x: 140, y: 725, icon: 'folder', tone: 'slate', at: 0.6 })
        A.badge('More work at once, and an independent view. <b>Each one costs tokens</b>', { y: 858, at: 3 })
      },
    },
    {
      chapter: 'Skills', hue: 'sand', head: ['Saved steps,', 'read when needed'],
      data: {
        steps: ['1. Check nothing is unsaved. If not, stop.', '2. Run npm version minor, and commit.', '3. List each change in CHANGELOG.md.', '4. Push the tag. Never publish from here.'],
        when: { know: 0, steps: 1, name: 2, off: 3 },
        know: 'the AI cannot know it',
      },
      scene(A, d) {
        const w = d.when
        A.doc({ x: 140, y: 325, w: 1040, h: 530, title: '.claude/skills/release/SKILL.md', icon: 'star', mono: true, dense: true, at: 0, lines: [
          { text: 'name: release', lit: w.name, litTone: 'teal' }, { text: 'description: Publish a new version.', lit: w.name, litTone: 'teal' }, { text: 'disable-model-invocation: true', lit: w.off, litTone: 'rust' }, { text: ' ' },
          ...d.steps.map((text, i) => ({ text, at: { sec: A.t(w.steps) + (w.steps ? 0 : 0.5) + i * 0.25 } })),
        ] })
        A.card({ x: 1240, y: 325, w: 540, h: 165, icon: 'users', title: 'What your team knows', text: d.know, tone: 'plum', at: w.know })
        A.card({ x: 1240, y: 508, w: 540, h: 165, icon: 'eye', title: 'What Claude sees first', text: 'only the name and description', tone: 'teal', at: w.name })
        A.card({ x: 1240, y: 691, w: 540, h: 165, icon: 'lock', title: 'Changes things outside?', text: 'only you start it: /release', tone: 'rust', at: w.off })
      },
    },
    {
      chapter: 'MCP', hue: 'teal', head: ['Connect', 'other systems'],
      data: {
        system: ['Your systems', 'docs, tickets, a wiki'],
        when: [0.35, 1, 1.4],
        notes: [['code', 'It has its own command?', 'Claude can often use that', 'sand', 2], ['link', 'If not', 'add a server, share it with your team', 'teal', 3], ['shield', 'Only servers you trust', 'text can hide instructions', 'rust', 4]],
      },
      scene(A, d) {
        A.flow({ y: 330, h: 290, nodes: [
          { icon: 'robot', title: 'Claude Code', text: 'your AI app', tone: 'plum', at: d.when[0] }, { icon: 'link', title: 'An MCP server', text: 'gives access to one system', tone: 'teal', fill: true, at: d.when[1] },
          { icon: 'folder', title: d.system[0], text: d.system[1], tone: 'slate', at: d.when[2] },
        ] })
        d.notes.forEach(([icon, title, text, tone, at], i) => A.card({ x: 140 + i * 571, y: 675, w: 498, h: 190, icon, title, text, tone, at }))
      },
    },
    {
      chapter: 'Print mode', hue: 'slate', head: ['A job with', 'nobody there'],
      data: { more: ['Your editor', 'same memory and settings'], bare: 'no unchecked hooks or servers' },
      scene(A, d) {
        A.doc({ x: 140, y: 325, w: 1040, h: 345, title: 'A job on its own', icon: 'code', mono: true, at: 0, lines: [
          { text: '$ claude -p --bare "fix the lint errors" \\', lit: 1, litTone: 'plum' }, { text: '  --allowedTools "Read,Edit,Bash(npm run lint)" \\', at: 0.45, lit: 0.45, litTone: 'teal' },
          { text: '  --permission-mode dontAsk --max-turns 20 \\', at: 0.65, lit: 0.65, litTone: 'rust' }, { text: '  --output-format json', at: 2, lit: 2, litTone: 'sand' },
        ] })
        A.card({ x: 1240, y: 325, w: 540, h: 165, icon: 'check', title: 'List the allowed tools', text: 'only the tools the job needs', tone: 'teal', at: 0.45 })
        A.card({ x: 1240, y: 505, w: 540, h: 165, icon: 'lock', title: 'Refuse the rest', text: 'and limit the turns', tone: 'rust', at: 0.75 })
        ;[['shield', 'Bare mode', d.bare, 'plum', 1], ['code', 'Ask for JSON', 'when a program reads it', 'sand', 2], ['doc', ...d.more, 'slate', 3]].forEach(([icon, title, text, tone, at], i) => A.card({ x: 140 + i * 571, y: 705, w: 498, h: 170, icon, title, text, tone, at }))
      },
    },
  ],
})
