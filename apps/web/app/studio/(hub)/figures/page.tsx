'use client'

import { useState } from 'react'
import { PageHead, toast } from '@/components/shell/ui'
import { I, P, Svg } from '@/components/module/kit'
import { Figure } from '@/components/module/figure'
import { FigIcon } from '@/components/module/icons'
import { ICONS, TONES, emptyFigure, type FigureDoc, type FigureKind } from '@knowlab/shared/figure'

/* ───────── Studio · Figure guide ─────────
   Every kind of figure and every variant, drawn from real sample text about AI
   tools, with that text under each one so an author can copy the grammar and
   change the words. */

const fig = (kind: FigureKind, variant: string, title: string, body: string, notes: string[] = [], extra: Partial<FigureDoc> = {}): FigureDoc => ({
  ...emptyFigure(kind),
  variant,
  title,
  body: body.replace(/^\n/, ''),
  notes,
  ...extra,
})

interface Sample {
  name: string
  about: string
  f: FigureDoc
}

const SAMPLES: Sample[] = [
  {
    name: 'Terminal',
    about: 'An agent session: what you typed, what the agent did, the diff it proposes, the permission it asks for and the result.',
    f: fig(
      'window',
      'terminal',
      '~/shop-app — claude',
      `
> Fix the signup form: it accepts "ada@example" as an email {1}
~ Read src/lib/validate.ts
~ Search "isEmail" in src (3 results)
~ Edit src/lib/validate.ts {2}
- export const isEmail = (s: string) => s.includes('@')
+ export const isEmail = (s: string) =>
+   /^[^@\\s]+@[^@\\s]+\\.[^@\\s]+$/.test(s)

? Allow the agent to run npm test? {3}
1. Yes
2. Yes, and don't ask again for npm test
3. No, and tell it what to do instead
$ npm test -- validate
= 14 passed, 0 failed in 2.1s {4}
! SignupForm.tsx: the email field has no label
# shift+tab switches permission modes`,
      [
        'You describe the outcome you want, not the steps. The agent decides which files to read.',
        'Every change arrives as a diff you can read line by line before it lands.',
        'Anything that runs on your machine waits for a yes. "Don\'t ask again" saves a rule in your settings.',
        'The agent checks its own work by running the tests, then reports what it saw, including a problem you did not ask about.',
      ],
    ),
  },
  {
    name: 'Editor',
    about: 'A file in a code editor, with line numbers and light colouring. Diff lines work here too.',
    f: fig(
      'window',
      'editor',
      '.claude/settings.json',
      `
{
  "permissions": {
    "allow": [
      "Bash(npm test:*)", {1}
      "Read(src/**)"
    ],
    "deny": [
      "Read(.env)", {2}
      "Bash(git push:*)"
    ]
  },
  "model": "claude-sonnet-5-5"
}`,
      ['Allow rules let the agent run these without asking: here, the test command and reading source files.', 'Deny rules win over everything else. Secrets and pushing to the shared repository stay off limits.'],
    ),
  },
  {
    name: 'Chat',
    about: 'A conversation: your messages on the right, the assistant on the left, tool use as small chips between them.',
    f: fig(
      'window',
      'chat',
      'Support triage',
      `
> Summarise this week's support tickets in three points
~ Searched 214 tickets from 15 to 21 December {1}
Here is the short version:
• Login emails reach Outlook users late (38 tickets) {2}
• The export button times out on files over 50 MB (21)
• People ask how to undo a bulk delete (17)

> Draft a reply for the Outlook one
= Draft saved to Replies › Outlook delays {3}`,
      ['The chip shows what the assistant looked at, so you can judge the answer against its sources.', 'Asking for "three points" shapes the answer: short, ranked, with the numbers that matter.', 'Status lines confirm an action finished, separate from the conversation itself.'],
    ),
  },
  {
    name: 'Browser',
    about: 'A web page: the title is the address. The first plain line is the page heading; > is a field, $ a button, ~ a link.',
    f: fig(
      'window',
      'browser',
      'localhost:3000/signup',
      `
Create your account
Use the email address you check most often.
> ada@example {1}
! Enter an email with a dot in the domain, like ada@example.com {2}
$ Create account
~ I already have an account
# By continuing you agree to the terms of use.`,
      ['The same input the agent was asked to reject in the terminal above.', 'After the fix, the form explains the problem in words, not only with a red border.'],
    ),
  },
  {
    name: 'Flow · line',
    about: 'Boxes joined by arrows, left to right. On a narrow screen they stack into a column.',
    f: fig(
      'flow',
      'line',
      'From a request to a merged change',
      `
Ask | describe the outcome | chat | teal
Plan | the agent proposes steps | list | plum {1}
Change | edits arrive as diffs | code | rust
Check | tests run on their own | test | green {2}
Review | you approve the pull request | person | slate {3}`,
      ['For a larger task, ask for the plan first and correct it before any file changes.', 'A change without a check is a guess. Tell the agent which command proves it works.', 'You stay the reviewer: the agent opens the pull request, a person merges it.'],
    ),
  },
  {
    name: 'Flow · loop',
    about: 'Steps on a ring that repeats, with a dot travelling round it.',
    f: fig(
      'flow',
      'loop',
      'The agent loop',
      `
Gather context | read files, search, ask | search | teal {1}
Decide | pick the next step | brain | plum
Act | edit a file, run a tool | tool | rust {2}
Check | read the result | eye | green {3}`,
      [
        'Every turn starts by looking: the agent reads before it writes.',
        'One action per turn, small enough to check.',
        'The result of each action is fed back in, so the next decision is based on what really happened.',
      ],
    ),
  },
  {
    name: 'Isometric · stack',
    about: 'Layers stacked from the top down, each with a label beside it. Good for anything built in layers.',
    f: fig(
      'iso',
      'stack',
      'What fills the context window',
      `
System prompt | role and rules, always first | shield | plum {1}
Project memory | CLAUDE.md, read at the start of each session | book | teal {2}
Tool results | file contents and command output | tool | sand
Conversation | your messages and the replies so far | chat | slate {3}`,
      [
        'The model reads every layer on every turn: the window is its whole working memory.',
        'Project memory is where lasting instructions belong, so you do not repeat them in each prompt.',
        'The conversation grows with each turn. When the window fills, older turns are summarised or dropped.',
      ],
    ),
  },
  {
    name: 'Isometric · blocks',
    about: 'Blocks on an isometric grid joined by links. Place them with @column,row, or leave the places out for an automatic layout.',
    f: fig(
      'iso',
      'blocks',
      'How MCP connects an assistant to your tools',
      `
Host | Claude Code or Claude Desktop | agent | teal @0,0 {1}
MCP client | one per server, inside the host | plug | plum @1,0 {2}
GitHub server | issues and pull requests | branch | slate @2,0
Database server | read-only SQL queries | database | sand @1,1 {3}
Host -> MCP client : starts
MCP client <-> GitHub server : JSON-RPC
MCP client <-> Database server : JSON-RPC`,
      [
        'The host is the app you talk to. It decides which servers to start and asks you before a tool runs.',
        'Each client keeps one connection to one server and passes messages both ways.',
        'A server offers tools and data. It never sees the whole conversation, only the requests sent to it.',
      ],
    ),
  },
  {
    name: 'Side by side',
    about: 'Two cards: a weaker version and a stronger one, with what works and what does not.',
    f: fig(
      'compare',
      'cards',
      'Two prompts for the same bug',
      `
bad: A vague prompt {1}
fix the signup bug
! Names no file and no symptom
! Gives no way to check the fix
---
good: A specific prompt {2}
The signup form accepts "ada@example" as an email.
Fix isEmail in src/lib/validate.ts so the domain needs a dot.
Add a test for that case, then run npm test.
= Names the file and the symptom
= Says how to prove it works
= Small enough to review in one sitting`,
      ['The agent has to guess what "the signup bug" is, and may fix the wrong thing well.', 'Context, a precise change and a check: the agent can finish and show you it worked.'],
    ),
  },
  {
    name: 'Picture file',
    about: 'Any image, with a description for people who cannot see it. Notes work here too.',
    f: fig('image', 'plain', 'The KnowLab mark', '', ['Use a picture when it shows something the other kinds cannot, like a real screenshot.'], {
      src: '/logo.png',
      alt: 'The Nebula KnowLab mark: interlaced rings in teal, plum and rust that form a sphere.',
    }),
  },
]

const LINE_ROLES: [string, string][] = [
  ['>', 'something you type: a prompt or a chat message'],
  ['$', 'a shell command'],
  ['~', 'something the agent does: reads a file, runs a tool'],
  ['?', 'a question or permission request; numbered lines under it become its options'],
  ['+', 'a line added (diff)'],
  ['-', 'a line removed (diff)'],
  ['=', 'a success line'],
  ['!', 'a warning or an error'],
  ['#', 'a quiet comment'],
]

function Source({ f }: { f: FigureDoc }) {
  const head = `kind: ${f.kind} · variant: ${f.variant}${f.title ? ` · title: ${f.title}` : ''}`
  const text = f.kind === 'image' ? `src: ${f.src}\nalt: ${f.alt}` : f.body
  const notes = f.notes.map((n, i) => `${i + 1}. ${n}`).join('\n')
  const [copied, setCopied] = useState(false)
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text)
      setCopied(true)
      setTimeout(() => setCopied(false), 1800)
    } catch {
      toast('Copying is blocked in this browser. Select the text instead.', 'error')
    }
  }
  return (
    <div className="fg-src">
      <div>
        <code>{head}</code>
        <button className="cx-link" onClick={() => void copy()}>
          <Svg d={copied ? P.check : I.copy} /> {copied ? 'Copied' : 'Copy the lines'}
        </button>
      </div>
      <pre>{text}</pre>
      {notes ? <pre aria-label="Notes">{notes}</pre> : null}
    </div>
  )
}

export default function FigureGuidePage() {
  return (
    <>
      <PageHead kicker="Content" title="Figure guide">
        A figure is a picture written as a few lines of text. The app draws it in its own style, in light and dark, on any screen. Point at a numbered marker or a note to see them pair up.
      </PageHead>

      <div className="fg-ref">
        <section aria-labelledby="fg-ref-win">
          <h2 id="fg-ref-win">Window lines</h2>
          <p>One line per line of the window. The first character says what the line is; leave a space after it.</p>
          <dl>
            {LINE_ROLES.map(([k, v]) => (
              <div key={k} style={{ display: 'contents' }}>
                <dt>
                  <code>{k}</code>
                </dt>
                <dd>{v}</dd>
              </div>
            ))}
          </dl>
          <p>Any other line is ordinary output; in a chat it is the assistant&rsquo;s reply.</p>
        </section>
        <section aria-labelledby="fg-ref-box">
          <h2 id="fg-ref-box">Boxes, blocks and markers</h2>
          <p>
            One box or block per line: <code>Label | detail | icon | tone</code>. Only the label is needed.
          </p>
          <p>
            Isometric blocks can take a grid place, <code>@column,row</code>, and links on lines of their own: <code>A -&gt; B : what flows</code> or <code>&lt;-&gt;</code> for both ways.
          </p>
          <p>
            Side by side: two halves split by <code>---</code>, each starting <code>bad:</code>, <code>good:</code> or just a heading. <code>= point</code> is a strength, <code>! point</code> a weakness.
          </p>
          <p>
            End any line with <code>{'{1}'}</code> to put marker 1 on it; note 1 explains it.
          </p>
          <ul className="fg-tones" aria-label="Tones">
            {TONES.map((t) => (
              <li key={t} className={`fg-t-${t}`}>
                <i aria-hidden="true" />
                {t}
              </li>
            ))}
          </ul>
        </section>
      </div>

      <section className="ax-section" aria-labelledby="fg-icons-h">
        <h2 id="fg-icons-h">
          Icons <small>write the name in the third field</small>
        </h2>
        <ul className="fg-icons">
          {ICONS.map((n) => (
            <li key={n}>
              <FigIcon name={n} size={22} />
              {n}
            </li>
          ))}
        </ul>
      </section>

      <div className="fg-guide-list">
        {SAMPLES.map((s) => (
          <article key={s.name} className="fg-guide-item" aria-labelledby={`fg-s-${s.name.replace(/\W+/g, '-')}`}>
            <header>
              <h2 id={`fg-s-${s.name.replace(/\W+/g, '-')}`}>{s.name}</h2>
              <p>{s.about}</p>
            </header>
            <Figure f={s.f} />
            <Source f={s.f} />
          </article>
        ))}
      </div>
    </>
  )
}
