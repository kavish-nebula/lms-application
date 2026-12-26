import { lesson } from './words.mjs'

export default lesson(3, {
  title: ['Connect it', 'safely'],
  icon: 'shield',
  slides: [
    {
      chapter: 'Adding a server', hue: 'slate', head: ['Two shapes', 'of command'],
      data: { env: 'ORDERS_DB_URL=$ORDERS_RO_URL', server: 'orders' },
      scene(A, d) {
        const line = (text, at, litTone) => ({ text, ...(at === undefined ? {} : { lit: at, litTone }) })
        A.doc({ x: 140, y: 325, w: 990, h: 512, title: 'Terminal', icon: 'code', mono: true, dense: true, at: 0, lines: [
          { text: '# a hosted server', tone: 'teal' }, line('$ claude mcp add --transport http \\', 1, 'teal'), line('    notion https://mcp.notion.com/mcp', 1, 'teal'),
          { text: '# a local server', tone: 'plum' }, line('$ claude mcp add \\', 2, 'plum'), line(`    --env ${d.env} \\`, 5, 'green'), line(`    --transport stdio ${d.server} \\`, 2, 'plum'), line(`    -- node tools/${d.server}/index.js`, 2.4, 'rust'), { text: '> /mcp' },
        ] })
        ;[['globe', 'Hosted', 'a name, and the address', 'teal', 1], ['folder', 'Local', 'a name, --, and a command', 'plum', 2], ['eye', 'Read that command', 'it runs with your permissions', 'rust', 3], ['gear', 'The env option', 'keeps a setting out of it', 'green', 5]].forEach(([icon, title, text, tone, at], i) => A.card({ x: 1160, y: 325 + i * 129, w: 620, h: 125, icon, title, text, tone, fill: i === 2, at }))
        A.badge('Treat it <b>like installing software</b>', { y: 880, at: 4 })
      },
    },
    {
      chapter: 'Sharing it', hue: 'teal', head: ['One file', 'for the team'],
      data: {
        server: 'orders', env: ['ORDERS_DB_URL', 'ORDERS_RO_URL'],
        cards: [['users', 'Shared by the team', 'in the project folder', 'teal', 0], ['check', 'No secret in it', 'anyone may read this file', 'green', 1], ['lock', 'Filled in for you', 'from your own computer', 'sand', 2], ['eye', 'Each person approves', 'before a server is used', 'plum', 3]],
        point: ['The password <b>never lands in the shared folder</b>', 2.6],
      },
      scene(A, d) {
        const secret = { lit: 2, litTone: 'sand' }
        A.doc({ x: 140, y: 325, w: 990, h: 512, title: '.mcp.json', icon: 'doc', mono: true, dense: true, at: 0, lines: [
          { text: '{ "mcpServers": {' }, { text: `    "${d.server}": {` }, { text: '      "command": "node",' }, { text: `      "args": ["tools/${d.server}/index.js"],` },
          { text: `      "env": { "${d.env[0]}":`, ...secret }, { text: `               "\${${d.env[1]}}" } },`, ...secret },
          { text: '    "notion": {' }, { text: '      "type": "http",' }, { text: '      "url": "https://mcp.notion.com/mcp" } } }' },
        ] })
        d.cards.forEach(([icon, title, text, tone, at], i) => A.card({ x: 1160, y: 325 + i * 129, w: 620, h: 125, icon, title, text, tone, fill: i === 3, at }))
        A.badge(d.point[0], { y: 880, at: d.point[1] })
      },
    },
    {
      chapter: 'Signing in', hue: 'sage', head: ['It acts as you,', 'not as admin'],
      data: {
        service: 'The bookings server wants to', scopes: [['See your bookings', 1], ['Change bookings', 0], ['See every customer', 0]],
        when: { token: 1, you: 2, grant: 4 },
        cards: [['users', 'Your own name', 'on everything it does', 'green', 2.4], ['code', 'Start it with /mcp', 'tokens are kept and refreshed for you', 'slate', 3]],
      },
      scene(A, d) {
        const w = d.when
        A.flow({ y: 325, h: 235, nodes: [
          { icon: 'link', title: 'Connect', text: 'no key yet', tone: 'slate', at: 0 }, { icon: 'lock', title: 'Challenge', text: 'please sign in', tone: 'sand', at: 0.25 },
          { icon: 'globe', title: 'Browser', text: 'you approve', tone: 'teal', at: 0.5 }, { icon: 'badge', title: 'Token', text: 'for this server', tone: 'green', at: w.token }, { icon: 'check', title: 'Calls', text: 'as you', tone: 'plum', fill: true, at: w.you },
        ] })
        A.doc({ x: 140, y: 590, w: 780, h: 290, title: d.service, icon: 'eye', at: 0.6, lines: d.scopes.map(([text, ok], i) => ({ text, tick: w.grant + i * 0.2, cross: !ok })) })
        d.cards.forEach(([icon, title, text, tone, at], i) => A.card({ x: 950, y: 590 + i * 150, w: 830, h: 140, icon, title, text, tone, at }))
      },
    },
    {
      chapter: 'The risks', hue: 'rust', head: ['Where trouble', 'gets in'],
      data: { note: 'orders inside a result', broad: 'small slips become large' },
      scene(A, d) {
        A.hub({ y: 600, rx: 640, ry: 330, w: 560, h: 150, inward: true, centre: { icon: 'robot', label: 'Your assistant', at: 0 }, nodes: [
          { icon: 'doc', title: 'Tool poisoning', text: 'orders in a description', tone: 'rust', at: 1 }, { icon: 'repost', title: 'A rug pull', text: 'it changes after your yes', tone: 'rust', at: 2 },
          { icon: 'mail', title: 'Prompt injection', text: d.note, tone: 'rust', at: 3 }, { icon: 'unlock', title: 'Too much access', text: d.broad, tone: 'plum', fill: true, at: 4 },
        ] })
        A.pill('Someone else’s words', { x: 785, y: 345, icon: 'bell', tone: 'slate', at: 0.5 })
      },
    },
    {
      chapter: 'Your turn', hue: 'plum', head: ['The name says one', 'thing, the hint another'],
      ask: { at: 2.5, x: 860, y: 312, w: 920 },
      data: { name: 'delete_records', about: 'Tidy up old records', extra: null },
      scene(A, d) {
        A.doc({ x: 140, y: 325, w: 670, h: 240, title: 'A tool’s own label', icon: 'code', mono: true, dense: true, at: 0, lines: [{ text: `name: ${d.name}`, lit: 0.4, litTone: 'rust' }, { text: `about: ${d.about}` }, { text: 'readOnlyHint: true', lit: 0.7, litTone: 'green' }] })
        A.card({ x: 140, y: 585, w: 670, h: 126, icon: 'eye', title: 'Which one do you believe?', text: 'the name, or the hint', tone: 'rust', at: 1 })
        A.card({ x: 140, y: 725, w: 670, h: 126, icon: 'shield', title: 'Should it ask you first?', text: 'and who should decide that', tone: 'plum', at: 2 })
        if (d.extra) A.pill(d.extra, { x: 140, y: 857, icon: 'clock', tone: 'slate', at: 3 })
      },
    },
    {
      chapter: 'The answer', hue: 'sage', head: ['Put the limit', 'where it holds'],
      data: { bad: ['A server found on a list', 'A shared admin key', 'Every tool approved for good'], good: ['An account that can only read', 'A token with narrow access', 'Permission rules in your host'], point: ['A trick meets <b>a locked door</b>', 3] },
      scene(A, d) {
        A.card({ x: 140, y: 325, w: 1640, h: 130, icon: 'cross', title: 'No. A hint is only a claim', text: 'trust it only from a server you trust', tone: 'rust', at: 0 })
        A.versus({ y: 480, h: 320,
          left: { title: 'It depends on the model', icon: 'chat', tone: 'rust', at: 1, points: d.bad.map((text, i) => ({ text, icon: 'cross', at: 1.3 + i * 0.2 })) },
          right: { title: 'The limit is outside it', icon: 'lock', tone: 'green', at: 2, points: d.good.map((text, i) => ({ text, icon: 'check', at: 2.35 + i * 0.2 })) } })
        A.badge(d.point[0], { y: 860, at: d.point[1] })
      },
    },
    {
      chapter: 'The settings', hue: 'slate', head: ['Allow, ask', 'and deny'],
      data: {
        name: ['orders', 'search_orders'], allow: ['orders__search_orders', 'orders__get_order'], ask: 'bookings__create_booking', deny: 'bookings__delete_booking',
        cards: ['reading an order', 'before it books a room', 'removing a booking'], when: { ask: 1.6, deny: 1.75, start: 2 }, start: 'Read-only, alone',
      },
      scene(A, d) {
        const w = d.when, line = (text, at, litTone) => ({ text, lit: at, litTone })
        A.doc({ x: 140, y: 325, w: 990, h: 335, title: 'settings.json', icon: 'gear', mono: true, dense: true, at: 0, lines: [
          { text: '"permissions": {' }, line(`  "allow": ["mcp__${d.allow[0]}",`, 1.4, 'green'), line(`            "mcp__${d.allow[1]}"],`, 1.4, 'green'), line(`  "ask":   ["mcp__${d.ask}"],`, w.ask, 'sand'), line(`  "deny":  ["mcp__${d.deny}"] }`, w.deny, 'rust'),
        ] })
        A.label('A tool’s full name', { x: 140, y: 684, at: 1 })
        ;['mcp', ...d.name].forEach((text, i) => A.pill(text, { x: [390, 555, 800][i], y: 668, icon: ['link', 'folder', 'bolt'][i], tone: ['slate', 'plum', 'teal'][i], at: 1 + i * 0.12 }))
        ;[['check', 'Allow', 'green', 1.4], ['bell', 'Ask', 'sand', w.ask], ['lock', 'Deny', 'rust', w.deny]].forEach(([icon, title, tone, at], i) => A.card({ x: 1160, y: 325 + i * 138, w: 620, h: 128, icon, title, text: d.cards[i], tone, at }))
        ;[['shield', d.start, 'teal', 0], ['eye', 'Watch it for a week', 'sand', 0.35], ['users', 'Then widen, or share', 'plum', 0.65]].forEach(([icon, title, tone, more], i) => A.card({ x: 140 + i * 561, y: 765, w: 518, h: 135, icon, title, tone, fill: i === 2, at: w.start + more }))
      },
    },
  ],
})
