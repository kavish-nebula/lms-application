'use client'

import { orbi } from '@/lib/orbi'

/**
 * Orbi's body. Drawn once and used in two places: docked in the corner and
 * large on the "Meet Orbi" step. The original cloned the SVG and suffixed
 * its gradient/filter IDs with "Big"; here the same trick is done with a prop.
 */
export function NovaBot({ uid = '' }: { uid?: string }) {
  const shell = `url(#nbShell${uid})`
  const visor = `url(#nbVisor${uid})`
  const jet = `url(#nbJet${uid})`
  const glow = `url(#nbGlow${uid})`
  return (
    <svg className="bot" viewBox="0 0 120 130" aria-hidden="true">
      <defs>
        <linearGradient id={`nbShell${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset=".65" stopColor="#efeae7" />
          <stop offset="1" stopColor="#cfc7c4" />
        </linearGradient>
        <linearGradient id={`nbVisor${uid}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#4a1f3c" />
          <stop offset="1" stopColor="#1c1320" />
        </linearGradient>
        <radialGradient id={`nbJet${uid}`} cx=".5" cy="0" r="1">
          <stop offset="0" stopColor="#bdd1cf" />
          <stop offset=".45" stopColor="#bdd1cf" stopOpacity=".35" />
          <stop offset="1" stopColor="#bdd1cf" stopOpacity="0" />
        </radialGradient>
        <filter id={`nbGlow${uid}`} x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="1.4" result="b" />
          <feMerge>
            <feMergeNode in="b" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>
      <ellipse className="nb-shadow" cx="60" cy="124" rx="22" ry="4" />
      <g className="nb-float">
        <ellipse className="nb-jet" cx="60" cy="112" rx="10" ry="11" fill={jet} />
        <g className="nb-arm-l">
          <rect x="16" y="78" width="12" height="22" rx="6" fill={shell} stroke="#bfb6b3" strokeWidth="1.2" />
        </g>
        <g className="nb-arm-r">
          <rect x="92" y="78" width="12" height="22" rx="6" fill={shell} stroke="#bfb6b3" strokeWidth="1.2" />
        </g>
        <rect x="32" y="72" width="56" height="36" rx="18" fill={shell} stroke="#bfb6b3" strokeWidth="1.2" />
        {/* chest badge: the real Nebula KnowLab mark */}
        <foreignObject x="48" y="78" width="24" height="25">
          <span className="logo bot-logo" />
        </foreignObject>
        <g className="nb-head">
          <path d="M60 22V11" stroke="#686779" strokeWidth="3" strokeLinecap="round" />
          <circle className="nb-tip" cx="60" cy="8" r="5" fill="#a63826" />
          <rect x="11" y="38" width="10" height="22" rx="5" fill="#335a64" />
          <rect x="99" y="38" width="10" height="22" rx="5" fill="#335a64" />
          <rect x="17" y="20" width="86" height="58" rx="28" fill={shell} stroke="#bfb6b3" strokeWidth="1.2" />
          <rect x="26" y="29" width="68" height="40" rx="20" fill={visor} />
          <path d="M37 35q10-4 22-3" stroke="#fff" strokeOpacity=".22" strokeWidth="3" strokeLinecap="round" fill="none" />
          <ellipse className="nb-blush" cx="35" cy="59" rx="4.5" ry="2.6" fill="#c7a699" />
          <ellipse className="nb-blush" cx="85" cy="59" rx="4.5" ry="2.6" fill="#c7a699" />
          <g className="nb-face" filter={glow}>
            <g className="nb-eyes-open">
              <rect className="nb-eye" x="42" y="41" width="9" height="14" rx="4.5" />
              <rect className="nb-eye" x="69" y="41" width="9" height="14" rx="4.5" />
            </g>
            <g className="nb-eyes-happy">
              <path d="M41 51q5.5-8 11 0M68 51q5.5-8 11 0" stroke="#bdd1cf" strokeWidth="3.2" fill="none" strokeLinecap="round" />
            </g>
            <g className="nb-eyes-think">
              <rect x="45" y="38" width="8" height="11" rx="4" />
              <rect x="72" y="38" width="8" height="11" rx="4" />
            </g>
            <path className="nb-smile" d="M55 60q5 4 10 0" stroke="#bdd1cf" strokeWidth="2.4" fill="none" strokeLinecap="round" />
            <g className="nb-mouth">
              <rect x="53.5" y="57.5" width="3" height="5" rx="1.5" />
              <rect x="58.5" y="57.5" width="3" height="5" rx="1.5" />
              <rect x="63.5" y="57.5" width="3" height="5" rx="1.5" />
            </g>
          </g>
          {/* hands that cover the visor; hidden unless a page asks for them (the login page does, for the password) */}
          <g className="nb-hands">
            <rect className="nb-hand-l" x="36" y="38" width="20" height="21" rx="9" fill={shell} stroke="#bfb6b3" strokeWidth="1.2" />
            <rect className="nb-hand-r" x="64" y="38" width="20" height="21" rx="9" fill={shell} stroke="#bfb6b3" strokeWidth="1.2" />
          </g>
          <g className="nb-dots">
            <circle cx="104" cy="16" r="2.4" />
            <circle cx="111" cy="10" r="3" />
            <circle cx="118" cy="3" r="3.6" />
          </g>
        </g>
      </g>
    </svg>
  )
}

/** The docked mascot: button + speech bubble. */
export default function Orbi() {
  return (
    <div className="nova" id="nova" ref={(el) => orbi.setNova(el)}>
      <button
        className="bot-btn"
        id="novaOrb"
        ref={(el) => orbi.setNovaOrb(el)}
        onClick={() => orbi.onNovaClick()}
        aria-label="Orbi, your guide. Tap to read the latest tip."
        title="Tap Orbi to read the latest tip"
      >
        <NovaBot />
      </button>
      <div className="bubble" id="bubble" ref={(el) => orbi.setBubble(el)} role="status" aria-live="polite">
        <span className="who">Orbi</span>
        <span id="bubbleText" ref={(el) => orbi.setBText(el)} />
      </div>
    </div>
  )
}
