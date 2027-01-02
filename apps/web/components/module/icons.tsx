import type { IconName } from '@knowlab/shared/figure'

/* ───────── Figure icons ─────────
   One line icon for every name a figure box or block can carry (ICONS in
   lib/library/figure.ts). Drawn on a 24px grid as stroke paths with round caps
   and joins, so they share the look of the app's other icons. The paths carry
   no stroke settings of their own: the <svg> or <g> around them sets them, which
   lets a figure draw the same icon flat in a box or projected onto the top
   face of an isometric block. */

/** A gear outline with eight teeth, built once from its geometry. */
function gearPath(): string {
  const teeth = 8
  const rOut = 9.25
  const rIn = 7
  const pts: string[] = []
  for (let i = 0; i < teeth; i++) {
    const a = (i / teeth) * Math.PI * 2
    const w = (Math.PI * 2) / teeth
    // each tooth: inner, outer, outer, inner
    const angles: [number, number][] = [
      [a - w * 0.5, rIn],
      [a - w * 0.2, rOut],
      [a + w * 0.2, rOut],
      [a + w * 0.5, rIn],
    ]
    for (const [t, r] of angles) pts.push(`${(12 + Math.cos(t) * r).toFixed(2)} ${(12 + Math.sin(t) * r).toFixed(2)}`)
  }
  return `M${pts.join('L')}z`
}

const GEAR = gearPath()

export const ICON_PATHS: Record<IconName, React.ReactNode> = {
  terminal: (
    <>
      <rect x="3" y="4.5" width="18" height="15" rx="2.75" />
      <path d="M7 9.5l3 2.5-3 2.5M12.5 15h4.5" />
    </>
  ),
  code: <path d="M8.5 7.5L4 12l4.5 4.5M15.5 7.5L20 12l-4.5 4.5M13.5 5l-3 14" />,
  file: (
    <>
      <path d="M14 3.5H7.5a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2h9a2 2 0 0 0 2-2V8z" />
      <path d="M14 3.5V8h4.5" />
    </>
  ),
  folder: <path d="M3.5 7.5a2 2 0 0 1 2-2h3.8l2.2 2.5h7a2 2 0 0 1 2 2v7.5a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2z" />,
  globe: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M3.5 12h17M12 3.5c2.4 2.5 3.5 5.3 3.5 8.5s-1.1 6-3.5 8.5M12 3.5C9.6 6 8.5 8.8 8.5 12s1.1 6 3.5 8.5" />
    </>
  ),
  gear: (
    <>
      <path d={GEAR} />
      <circle cx="12" cy="12" r="3" />
    </>
  ),
  person: (
    <>
      <circle cx="12" cy="8" r="3.75" />
      <path d="M4.75 20.5c.8-3.9 3.6-6.25 7.25-6.25s6.45 2.35 7.25 6.25" />
    </>
  ),
  team: (
    <>
      <circle cx="9" cy="8.5" r="3.25" />
      <path d="M2.75 19.5c.5-3.3 2.9-5.4 6.25-5.4s5.75 2.1 6.25 5.4M15.5 5.4a3.25 3.25 0 0 1 0 6.2M17.6 14.4c2 .7 3.3 2.5 3.65 5.1" />
    </>
  ),
  agent: (
    <>
      <rect x="4.5" y="8" width="15" height="11.5" rx="3.75" />
      <path d="M12 8V5M9.5 13v1.5M14.5 13v1.5M2.5 12.5v3M21.5 12.5v3" />
      <circle cx="12" cy="4" r="1" />
    </>
  ),
  chat: <path d="M20 11.5a7.5 7.5 0 0 1-10.9 6.7L4 19.5l1.3-4.4A7.5 7.5 0 1 1 20 11.5zM8.5 10h7M8.5 13.25h4.5" />,
  check: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M8.25 12.25l2.6 2.6 4.9-5.1" />
    </>
  ),
  lock: (
    <>
      <rect x="5" y="10.5" width="14" height="10" rx="2.5" />
      <path d="M8 10.5V7.75a4 4 0 0 1 8 0v2.75M12 14.5v2" />
    </>
  ),
  key: (
    <>
      <circle cx="8" cy="15.5" r="4" />
      <path d="M10.9 12.6L19.5 4M16.5 7l2.5 2.5M14 9.5l2 2" />
    </>
  ),
  database: (
    <>
      <ellipse cx="12" cy="6" rx="7" ry="2.75" />
      <path d="M5 6v12c0 1.5 3.1 2.75 7 2.75s7-1.25 7-2.75V6M5 12c0 1.5 3.1 2.75 7 2.75s7-1.25 7-2.75" />
    </>
  ),
  cloud: <path d="M7.25 18.5a4.25 4.25 0 0 1-.55-8.47 5.75 5.75 0 0 1 11.05-.83A4.25 4.25 0 0 1 17.5 18.5z" />,
  plug: <path d="M9 3.5V8M15 3.5V8M6.5 8h11v3a5.5 5.5 0 0 1-11 0zM12 16.5v4" />,
  book: <path d="M5 19.25V5.5a2 2 0 0 1 2-2h12v13.75H7a2 2 0 0 0-2 2zm0 0a2 2 0 0 0 2 2h12M9 7.5h6" />,
  bolt: <path d="M13.25 3L5.5 13.5h6.25l-1 7.5 7.75-10.5h-6.25z" />,
  eye: (
    <>
      <path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z" />
      <circle cx="12" cy="12" r="3" />
    </>
  ),
  search: (
    <>
      <circle cx="10.75" cy="10.75" r="6.25" />
      <path d="M15.4 15.4L20 20" />
    </>
  ),
  branch: (
    <>
      <circle cx="6.5" cy="5.5" r="2" />
      <circle cx="6.5" cy="18.5" r="2" />
      <circle cx="17.5" cy="7" r="2" />
      <path d="M6.5 7.5v9M17.5 9c0 3.6-2.4 4.5-5.5 4.5-2.6 0-4.6.8-5.5 3" />
    </>
  ),
  warning: <path d="M10.3 4.9a2 2 0 0 1 3.4 0l7.3 12.6a2 2 0 0 1-1.7 3H4.7a2 2 0 0 1-1.7-3zM12 9.5V14M12 17.25v.1" />,
  list: <path d="M9.5 6.5H20M9.5 12H20M9.5 17.5H20M4.5 6.5h.75M4.5 12h.75M4.5 17.5h.75" />,
  brain: (
    <>
      <path d="M12 5.5a3 3 0 0 0-5.5-1.6A3 3 0 0 0 4 8.75a3.5 3.5 0 0 0 .6 5.9A3.5 3.5 0 0 0 8.5 19.4 3 3 0 0 0 12 20.5z" />
      <path d="M12 5.5a3 3 0 0 1 5.5-1.6A3 3 0 0 1 20 8.75a3.5 3.5 0 0 1-.6 5.9 3.5 3.5 0 0 1-3.9 4.75A3 3 0 0 1 12 20.5z" />
      <path d="M12 5.5v15M8 10.5c1.3 0 2.4.7 3 1.8M16 10.5c-1.3 0-2.4.7-3 1.8M7.5 15.25c.8-.2 1.7 0 2.5.5M16.5 15.25c-.8-.2-1.7 0-2.5.5" />
    </>
  ),
  tool: <path d="M14.75 4.25a5 5 0 0 0-5.9 6.55L3.9 15.75a2.1 2.1 0 0 0 3 3l4.95-4.95a5 5 0 0 0 6.55-5.9l-2.9 2.9-2.75-.6-.6-2.75z" />,
  test: <path d="M9.5 3.5h5M10.5 3.5v6L5 18.5a1.5 1.5 0 0 0 1.3 2.25h11.4A1.5 1.5 0 0 0 19 18.5L13.5 9.5v-6M7.75 15h8.5" />,
  doc: (
    <>
      <rect x="5" y="3.5" width="14" height="17" rx="2.5" />
      <path d="M8.75 8h6.5M8.75 12h6.5M8.75 16h4" />
    </>
  ),
  mail: (
    <>
      <rect x="3.5" y="5.5" width="17" height="13" rx="2.5" />
      <path d="M4.25 7.25L12 13l7.75-5.75" />
    </>
  ),
  calendar: (
    <>
      <rect x="4" y="5" width="16" height="15" rx="2.5" />
      <path d="M4 10h16M8 3v4M16 3v4M8 14h2M14 14h2M8 17h2" />
    </>
  ),
  chart: <path d="M4 4v16h16M8 16v-4.5M12 16V8M16 16v-6.5" />,
  server: (
    <>
      <rect x="4" y="4" width="16" height="7" rx="2" />
      <rect x="4" y="13" width="16" height="7" rx="2" />
      <path d="M7.5 7.5h.1M7.5 16.5h.1M11 7.5h5.5M11 16.5h5.5" />
    </>
  ),
  shield: (
    <>
      <path d="M12 3.25l7 2.8v5.2c0 4.4-2.9 7.7-7 9.25-4.1-1.55-7-4.85-7-9.25v-5.2z" />
      <path d="M9 12l2.2 2.2 3.8-4" />
    </>
  ),
}

/** One figure icon at 24px: a stroke line icon in the current text colour. */
export function FigIcon({ name, className, size = 24 }: { name: IconName; className?: string; size?: number }) {
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {ICON_PATHS[name]}
    </svg>
  )
}
