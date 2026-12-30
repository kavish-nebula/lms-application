import { lesson } from './words.mjs'
import { screen } from './screen.mjs'

export default lesson(3, {
  title: ['Safe limits,', 'real proof'],
  icon: 'shield',
  slides: [
    {
      chapter: 'The presets', hue: 'teal', head: ['How much may it', 'do alone?'],
      scene(A) {
        const first = A.t(0), a1 = A.t(3), a2 = A.t(4), css = { left: 160, top: 358, width: 1600, height: 14, borderRadius: 7 }
        const track = A.el(A.stage, 'abs', '', { ...css, background: 'var(--line)' })
        const bar = A.el(A.stage, 'abs', '', { ...css, background: 'linear-gradient(90deg, var(--green), var(--sand), var(--rust))', transformOrigin: 'left' })
        const knob = A.el(A.stage, 'abs', '', { left: 0, top: 341, width: 48, height: 48, borderRadius: 24, background: 'var(--plum)', border: '6px solid var(--surface)', boxSizing: 'border-box', boxShadow: 'var(--shadow)' })
        A.on((T) => {
          const o = A.prog(T, first, 0.5), x = 399 + 561 * (A.prog(T, a1, 0.8, A.ease.io) + A.prog(T, a2, 0.8, A.ease.io))
          A.put(track, { o }); A.put(bar, { o, sx: (x - 160) / 1600 }); A.put(knob, { x: x - 24, o })
        })
        ;[['shield', 'Request Review', 'uses a sandbox, and asks about anything outside it', 'green', 1], ['gear', 'Auto', 'asks only about risky steps outside it', 'sand', 3], ['unlock', 'Turbo', 'no sandbox at all', 'rust', 4]].forEach(([icon, title, text, tone, at], i) => A.card({ x: 140 + i * 561, y: 420, w: 518, h: 300, center: true, icon, title, text, tone, at }))
        A.pill('Sandbox: only your project, and no network', { x: 140, y: 755, icon: 'lock', tone: 'green', at: 1.45 })
        A.pill('No sandbox here? It asks every time', { x: 960, y: 755, icon: 'bell', tone: 'rust', at: 2 })
        A.pill('Set it for everything, a project or one conversation', { x: 140, y: 835, icon: 'gear', tone: 'slate', at: 5 })
        A.pill('Business accounts differ: check yours', { x: 960, y: 835, icon: 'users', tone: 'slate', at: 6 })
      },
    },
    {
      chapter: 'The rules', hue: 'slate', head: ['Allow, ask', 'or deny'],
      data: { when: { allow: 1, ask: 2, deny: 3, few: 4 }, team: null },
      scene(A, d) {
        const w = d.when, line = (text, at, litTone) => ({ text, ...(at === undefined ? {} : { lit: at, litTone }) })
        A.doc({ x: 140, y: 325, w: 990, h: 420, title: 'settings.json', icon: 'gear', mono: true, dense: true, at: 0, lines: [
          line('"permissions": {'), line('  "allow": ["command(npm test)",', w.allow, 'green'), line('            "command(npm run lint)"],', w.allow, 'green'), line('  "ask":   ["command(npm install)"],', w.ask, 'sand'),
          line('  "deny":  ["command(git push)",', w.deny, 'rust'), line('            "command(sudo)", "command(rm -rf)"] }', w.deny, 'rust'),
        ] })
        ;[['check', 'Allow', 'the tests, and the linter', 'green', w.allow], ['bell', 'Ask', 'before installing a package', 'sand', w.ask], ['lock', 'Deny', 'push, administrator, delete', 'rust', w.deny]].forEach(([icon, title, text, tone, at], i) => A.card({ x: 1160, y: 325 + i * 145, w: 620, h: 130, icon, title, text, tone, at }))
        A.card({ x: 140, y: 765, w: d.team ? 800 : 1640, h: 132, icon: 'star', title: d.team ? 'Only the important questions' : 'The agent asks only a few questions, the important ones', text: 'so you have time to read them', tone: 'plum', fill: true, at: w.few })
        if (d.team) A.card({ x: 980, y: 765, w: 800, h: 132, icon: 'users', title: 'Write them once per project', text: 'and check them as you check code', tone: 'teal', at: d.team })
      },
    },
    {
      chapter: 'Your turn', hue: 'rust', head: ['Two rules match.', 'Which one wins?'],
      ask: { at: 5.3, x: 880, y: 315, w: 900 },
      data: { allow: 'so it can save its work', runs: 3, live: null },
      scene(A, d) {
        A.card({ x: 140, y: 325, w: 680, h: 145, icon: 'check', title: 'Allow: command(git)', text: d.allow, tone: 'green', at: 1 })
        A.card({ x: 140, y: 485, w: 680, h: 145, icon: 'lock', title: 'Deny: command(git push)', text: 'a push reaches the shared copy', tone: 'rust', at: 2 })
        A.doc({ x: 140, y: 645, w: 680, h: 160, title: 'The agent wants to run', icon: 'robot', mono: true, dense: true, at: d.runs, lines: [{ text: '$ git push origin main', lit: d.runs, litTone: 'plum' }] })
        if (d.live) A.pill(d.live[0], { x: 140, y: 830, icon: 'users', tone: 'rust', at: d.live[1] })
      },
    },
    {
      chapter: 'The answer', hue: 'plum', head: ['Deny wins,', 'and you push'],
      data: {
        add: '$ git add app/loans lib/api',
        cards: [['lock', 'The push is blocked', 'deny is checked first', 'rust', 0], ['shield', 'Allow many commands', 'and still block one of them', 'green', 1], ['users', 'It prepares, you decide', 'only a person can push', 'plum', 2]],
        windows: 4,
      },
      scene(A, d) {
        A.doc({ x: 140, y: 325, w: 990, h: 430, title: 'What the agent did', icon: 'code', mono: true, dense: true, at: 0, lines: [
          { text: '$ git status' }, { text: d.add }, { text: '$ git commit -m "Add date filter"', lit: 2, litTone: 'green' }, { text: '$ git push origin main', at: 0.2 }, { text: '! Not allowed: matches a deny rule', at: 0.4, tone: 'rust', lit: 0.4, litTone: 'rust' }, { text: '# The branch is ready. Please push it yourself.', at: 2.4, tone: 'plum' },
        ] })
        d.cards.forEach(([icon, title, text, tone, at], i) => A.card({ x: 1160, y: 325 + i * 148, w: 620, h: 134, icon, title, text, tone, fill: i === 2, at }))
        A.card({ x: 140, y: 775, w: 1640, h: 125, icon: 'bell', title: 'On Windows, write the deny rule as a pattern', text: 'command(regex:git push.*) blocks every kind of push, not only the exact command', tone: 'sand', at: d.windows })
      },
    },
    {
      chapter: 'The browser agent', hue: 'sage', head: ['It opens the page', 'and looks'],
      data: {
        steps: ['~ Opened localhost:3000/loans', '~ Set the dates: 3 to 7 March', '= 24 loans, no page errors', '~ Resized the page to 390px wide', '! The date boxes run off the right edge', '# Screenshot saved as an artifact'],
        when: [1, 2, 2.4, 2.8, 3.2, 3.6],
        page: screen('Loans', [['From: 3 March', 'wide'], ['To: 7 March', 'wide'], 'Laptop', 'Projector', 'Camera']),
        notes: [['No passwords: it waits for you', 'lock', 'rust', 4], ['Localhost: on your own computer', 'globe', 'slate', 5], ['Full address, with its port', 'link', 'teal', 6]],
      },
      scene(A, d) {
        const w = d.when, tone = { '!': 'rust', '=': 'green' }
        A.doc({ x: 140, y: 325, w: 1230, h: 460, title: 'The browser agent, in its own tab', icon: 'globe', mono: true, at: 0.6, lines: d.steps.map((text, i) => ({ text, at: w[i], ...(tone[text[0]] ? { tone: tone[text[0]], lit: w[i], litTone: tone[text[0]] } : {}) })) })
        A.html(d.page, { cls: 'card', x: 1430, y: 325, w: 350, h: 460, at: w[3], over: true, style: { alignItems: 'flex-start', overflow: 'hidden' } })
        d.notes.forEach(([text, icon, t, at], i) => A.pill(text, { x: 140 + i * 561, y: 825, icon, tone: t, at }))
      },
    },
    {
      chapter: 'Rules to keep', hue: 'sand', head: ['Write down', 'what matters'],
      data: {
        rules: ['# Commands', '- Test: npm test. Start: npm run dev', '# How we do things', '- Read and write dates only with lib/dates.ts', '- Never change shared data without saying so', '- Keep filters in the page address', '# Evidence for page work', '- Check the page at 1280px and at 390px wide', '- Put the screenshots in the walkthrough'],
        parts: [2, 6],
        forgets: 'last week’s conversation',
      },
      scene(A, d) {
        A.doc({ x: 140, y: 325, w: 990, h: 535, title: 'AGENTS.md, read in every conversation', mono: true, dense: true, at: 1, lines: d.rules.map((text, i) => {
          const g = i < d.parts[0] ? 0 : i < d.parts[1] ? 1 : 2, tone = ['teal', 'plum', 'green'][g]
          return { text, ...(text[0] === '#' ? { tone } : {}), lit: 2 + 0.35 + g * 0.2, litTone: tone }
        }) })
        ;[['clock', 'It may not remember', d.forgets, 'rust', 0], ['doc', 'The rules file', 'read in every conversation', 'teal', 2], ['star', 'Skills', 'longer instructions, when needed', 'sand', 3], ['spark', '/learn', 'suggests a rule, you approve it', 'plum', 4]].forEach(([icon, title, text, tone, at], i) => A.card({ x: 1160, y: 325 + i * 135, w: 620, h: 130, icon, title, text, tone, fill: i === 3, at }))
      },
    },
    {
      chapter: 'Other tools', hue: 'teal', head: ['The same limits', 'in every tool'],
      data: { first: ['Read changes to the tests first', 4], habits: 5 },
      scene(A, d) {
        ;['Claude Code', 'Cursor', 'Codex', 'Antigravity'].forEach((title, i) => A.card({ x: 140 + i * 416, y: 325, w: 392, h: 130, icon: 'robot', title, tone: ['slate', 'slate', 'slate', 'teal'][i], at: 1 + i * 0.12 }))
        A.pill('Special here: an app for many agents, and artifacts you can see', { x: 826, y: 478, icon: 'star', tone: 'teal', at: 2 })
        A.versus({ y: 565, h: 250,
          left: { title: 'Any agent can', icon: 'bell', tone: 'rust', at: 3, points: [{ text: 'Say that broken work is finished', icon: 'cross', at: 3.3 }, { text: 'Make a test easier to pass', icon: 'unlock', at: 3.55 }] },
          right: { title: 'So you', icon: 'users', tone: 'plum', at: Math.floor(d.first[1]), points: [{ text: d.first[0], icon: 'eye', at: d.first[1] }, { text: 'Ask for proof every time', icon: 'camera', at: d.habits - 0.3 }] } })
        A.badge('Your own checking <b>keeps the work safe</b>', { y: 866, at: d.habits })
      },
    },
  ],
})
