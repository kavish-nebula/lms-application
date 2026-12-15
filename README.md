# Nebula KnowLab — Onboarding (Next.js + TypeScript)

A Next.js (App Router) + TypeScript port of the original single-file
`nebula_knowlab_onboarding.html` onboarding experience: an interactive,
multi-step flow with a live starfield, a mascot guide (Orbi), light/dark
theming, a swipe deck, and a learner dashboard.

## Run it

```bash
npm install   # already done if you scaffolded from here
npm run dev   # http://localhost:3000
```

Production:

```bash
npm run build
npm start
```

## What the flow does

1. **Welcome** → 2. **Meet Orbi** (your name) → 3. **Field** → 4. **Role** →
5. **A problem to solve** (parsed into topic chips) → 6. **Your week** (hours/week
sliders drive a "future you" projection) → 7. **Learning style** (swipe deck:
right = yes, left = no, up = skip) → 8. **Dashboard**.

Extras: progress segments in the header, a dashboard drawer (`D`), theme toggle
(`T`), keyboard navigation (number keys pick cards, arrows swipe), and Orbi —
a mascot that speaks context-aware lines and avoids covering page content.

## Structure

```
app/
  layout.tsx       root layout: fonts (next/font), pre-paint theme script
  page.tsx         renders the client <Onboarding/> component
  globals.css      the full design system, ported 1:1 from the original
components/
  Onboarding.tsx   app shell: screens, global keyboard + pointer listeners
  Header.tsx       back button, progress, dashboard ring avatar, theme button
  Sky.tsx          animated starfield canvas
  Orbi.tsx         the mascot (SVG) + speech bubble; NovaBot is reused large
  Drawer.tsx       the dashboard drawer
  Dashboard.tsx    dashboard content, shared by the page and the drawer
  screens/         one component per onboarding step
lib/
  store.ts         tiny external store consumed via useSyncExternalStore
  actions.ts       navigation, step-entry effects, swipe deck, tutorial, drawer
  orbi.ts          Orbi controller: moods, typing speech, overlap avoidance
  data.ts          fields, roles, style cards, goal-parsing rules, icons
  theme.ts         light/dark theme with persistence
  types.ts, env.ts, pointer.ts
public/
  logo.png         the Nebula KnowLab mark (extracted from the original file)
```

## Porting notes

- The original mutated one global state object and re-rendered via the DOM;
  here that state lives in a small external store (`lib/store.ts`) that React
  components subscribe to with `useSyncExternalStore`, so the original logic
  ports almost verbatim while rendering is React-driven.
- Class names and ids match the original markup, so `globals.css` is a direct
  port (fonts via `next/font` variables, the logo served from `/logo.png`).
- The theme is set by a `beforeInteractive` inline script in the root layout —
  same pre-paint, no-flash behavior as the original.
- Genuinely imperative pieces (starfield, drag-to-swipe, the animated swipe
  tutorial, Orbi's speech timing) are kept imperative and live behind refs —
  same techniques as the source, just organized into modules.
- `?embed=1` still works: theme changes are not persisted in embed mode.
