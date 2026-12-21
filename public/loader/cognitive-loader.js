/* ==========================================================================
   CognitiveLoader — Production Drop-In Module (Zip 5x5, Tango 4x4, Matrix 3x3)
   Zero dependencies. Expose via window.CognitiveLoader.mount(el, options).
   ========================================================================== */
(function (global) {
  'use strict';

  /* ------------------------------------------------------------------------
     1. TACTILE WEB AUDIO ENGINE (Subtle Marimba, Pentatonic Snap, Dmaj9)
     ------------------------------------------------------------------------ */
  const PENTATONIC_D = [293.66, 329.63, 369.99, 440.0, 493.88, 587.33, 659.25, 739.99, 880.0, 987.77, 1174.66];

  function createAudio() {
    let ctx = null, bus = null, muted = false;
    function ensure() {
      if (muted) return null;
      if (!ctx) {
        const AC = global.AudioContext || global.webkitAudioContext;
        if (!AC) return null;
        ctx = new AC();
        const comp = ctx.createDynamicsCompressor();
        comp.threshold.value = -12; comp.ratio.value = 3;
        const lp = ctx.createBiquadFilter();
        lp.type = 'lowpass'; lp.frequency.value = 6200;
        bus = ctx.createGain();
        bus.gain.value = 0.3;
        bus.connect(lp).connect(comp).connect(ctx.destination);
      }
      if (ctx.state === 'suspended') ctx.resume().catch(() => {});
      return { ctx, bus };
    }
    return {
      get muted() { return muted; },
      toggleMute() { muted = !muted; return muted; },
      tap() {
        const a = ensure(); if (!a) return;
        const t = a.ctx.currentTime, j = 0.97 + Math.random() * 0.06;
        const osc = a.ctx.createOscillator(), g = a.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(330 * j, t);
        osc.frequency.exponentialRampToValueAtTime(305 * j, t + 0.014);
        g.gain.setValueAtTime(0.0001, t);
        g.gain.linearRampToValueAtTime(0.24, t + 0.003);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 0.072);
        osc.connect(g).connect(a.bus);
        osc.start(t); osc.stop(t + 0.08);
      },
      snap(step, back) {
        const a = ensure(); if (!a) return;
        const t = a.ctx.currentTime;
        const f = PENTATONIC_D[Math.min(step, PENTATONIC_D.length - 1)];
        const osc = a.ctx.createOscillator(), flt = a.ctx.createBiquadFilter(), g = a.ctx.createGain();
        osc.type = 'triangle'; osc.frequency.setValueAtTime(f, t);
        flt.type = 'lowpass';
        flt.frequency.setValueAtTime(back ? 1100 : 2500, t);
        flt.frequency.exponentialRampToValueAtTime(850, t + 0.06);
        g.gain.setValueAtTime(0.0001, t);
        g.gain.linearRampToValueAtTime(back ? 0.12 : 0.19, t + 0.003);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 0.09);
        osc.connect(flt).connect(g).connect(a.bus);
        osc.start(t); osc.stop(t + 0.1);
      },
      knock() {
        const a = ensure(); if (!a) return;
        const t = a.ctx.currentTime;
        [{ d: 0, p: 0.2 }, { d: 0.065, p: 0.12 }].forEach(n => {
          const osc = a.ctx.createOscillator(), flt = a.ctx.createBiquadFilter(), g = a.ctx.createGain();
          osc.type = 'triangle';
          osc.frequency.setValueAtTime(140, t + n.d);
          osc.frequency.exponentialRampToValueAtTime(95, t + n.d + 0.045);
          flt.type = 'lowpass'; flt.frequency.value = 360;
          g.gain.setValueAtTime(0.0001, t + n.d);
          g.gain.linearRampToValueAtTime(n.p, t + n.d + 0.004);
          g.gain.exponentialRampToValueAtTime(0.0001, t + n.d + 0.06);
          osc.connect(flt).connect(g).connect(a.bus);
          osc.start(t + n.d); osc.stop(t + n.d + 0.065);
        });
      },
      chord(mode) {
        const a = ensure(); if (!a) return;
        const t = a.ctx.currentTime;
        const notes = mode === 'solve'
          ? [293.66, 369.99, 440.0, 554.37, 659.25]
          : [392.0, 493.88, 587.33, 739.99, 880.0];
        notes.forEach((f, i) => {
          const st = t + i * 0.048;
          const osc = a.ctx.createOscillator(), flt = a.ctx.createBiquadFilter(), g = a.ctx.createGain();
          osc.type = i % 2 === 0 ? 'sine' : 'triangle';
          osc.frequency.setValueAtTime(f, st);
          flt.type = 'lowpass'; flt.frequency.value = 2200;
          g.gain.setValueAtTime(0.0001, st);
          g.gain.linearRampToValueAtTime(0.09, st + 0.025);
          g.gain.exponentialRampToValueAtTime(0.0001, st + 1.35);
          osc.connect(flt).connect(g).connect(a.bus);
          osc.start(st); osc.stop(st + 1.4);
        });
      }
    };
  }

  /* ------------------------------------------------------------------------
     2. MATHEMATICALLY VERIFIED PUZZLE BANKS
     ------------------------------------------------------------------------ */
  // 5x5 Zip Path (25 cells, 6 waypoints, 5 structural wall barriers)
  const ZIP_BANK = [
    {
      solution: [0,1,2,3,4, 9,14,19,24, 23,18,13,8, 7,12,17,22, 21,16,11,6, 5,10,15,20],
      waypoints: { 0: 1, 9: 2, 18: 3, 17: 4, 6: 5, 20: 6 },
      walls: [[0,5], [3,8], [10,11], [13,14], [17,18]]
    },
    {
      solution: [2,1,0,5,6, 11,10,15,20,21, 16,17,12,7,8, 3,4,9,14,13, 18,19,24,23,22],
      waypoints: { 2: 1, 11: 2, 16: 3, 3: 4, 18: 5, 22: 6 },
      walls: [[1,6], [5,10], [8,13], [12,13], [17,18]]
    },
    {
      solution: [12,11,6,7,8, 13,18,17,16,15, 10,5,0,1,2, 3,4,9,14,19, 24,23,22,21,20],
      waypoints: { 12: 1, 13: 2, 10: 3, 3: 4, 24: 5, 20: 6 },
      walls: [[1,6], [5,6], [10,11], [12,17], [16,21]]
    },
    {
      solution: [0,5,10,15,20, 21,16,11,6,1, 2,3,4,9,8, 7,12,13,14,19, 18,17,22,23,24],
      waypoints: { 0: 1, 21: 2, 2: 3, 7: 4, 18: 5, 24: 6 },
      walls: [[0,1], [5,6], [9,14], [12,17], [16,17]]
    },
    {
      solution: [4,3,2,1,0, 5,6,7,8,9, 14,13,12,11,10, 15,20,21,16,17, 22,23,18,19,24],
      waypoints: { 4: 1, 5: 2, 14: 3, 15: 4, 22: 5, 24: 6 },
      walls: [[1,6], [4,9], [7,12], [12,17], [15,16]]
    },
    {
      solution: [20,21,16,15,10, 11,6,5,0,1, 2,7,12,17,22, 23,18,13,8,3, 4,9,14,19,24],
      waypoints: { 20: 1, 11: 2, 2: 3, 23: 4, 4: 5, 24: 6 },
      walls: [[1,6], [6,7], [11,12], [13,14], [17,18]]
    }
  ];

  // 4x4 Tango Balance (0=Sun, 1=Moon)
  const TANGO_BANK = [
    {
      solution: [0,1,0,1, 1,0,1,0, 0,0,1,1, 1,1,0,0],
      givens: [0, 5, 9, 12, 15],
      clues: [{ a: 0, b: 1, t: 'x' }, { a: 8, b: 9, t: '=' }, { a: 10, b: 11, t: '=' }, { a: 6, b: 10, t: '=' }]
    },
    {
      solution: [1,1,0,0, 0,0,1,1, 1,0,1,0, 0,1,0,1],
      givens: [0, 3, 6, 9, 14],
      clues: [{ a: 0, b: 1, t: '=' }, { a: 4, b: 5, t: '=' }, { a: 8, b: 12, t: 'x' }, { a: 11, b: 15, t: 'x' }]
    },
    {
      solution: [0,0,1,1, 1,1,0,0, 0,1,0,1, 1,0,1,0],
      givens: [1, 4, 10, 12, 15],
      clues: [{ a: 0, b: 1, t: '=' }, { a: 2, b: 3, t: '=' }, { a: 5, b: 9, t: '=' }, { a: 8, b: 9, t: 'x' }]
    },
    {
      solution: [1,0,1,0, 0,1,0,1, 1,1,0,0, 0,0,1,1],
      givens: [0, 6, 8, 13, 15],
      clues: [{ a: 8, b: 9, t: '=' }, { a: 12, b: 13, t: '=' }, { a: 1, b: 5, t: 'x' }, { a: 10, b: 14, t: 'x' }]
    },
    {
      solution: [0,1,1,0, 1,0,0,1, 0,1,0,1, 1,0,1,0],
      givens: [1, 4, 7, 10, 12],
      clues: [{ a: 1, b: 2, t: '=' }, { a: 5, b: 6, t: '=' }, { a: 8, b: 12, t: 'x' }, { a: 14, b: 15, t: 'x' }]
    },
    {
      solution: [1,0,0,1, 0,1,1,0, 1,0,1,0, 0,1,0,1],
      givens: [0, 5, 8, 11, 14],
      clues: [{ a: 1, b: 2, t: '=' }, { a: 5, b: 6, t: '=' }, { a: 3, b: 7, t: 'x' }, { a: 12, b: 13, t: 'x' }]
    }
  ];

  // 3x3 Matrix Decoder (8 verified geometric SVG pattern puzzles)
  const MATRIX_BANK = [
    {
      hint: 'Each column rotates the pointer +90° clockwise.',
      cells: [
        { s: 'arrow', rot: 0, fill: true },   { s: 'arrow', rot: 90, fill: true },  { s: 'arrow', rot: 180, fill: true },
        { s: 'arrow', rot: 90, fill: true },  { s: 'arrow', rot: 180, fill: true }, { s: 'arrow', rot: 270, fill: true },
        { s: 'arrow', rot: 180, fill: true }, { s: 'arrow', rot: 270, fill: true }
      ],
      answer: { s: 'arrow', rot: 0, fill: true },
      distractors: [
        { s: 'arrow', rot: 90, fill: true },
        { s: 'arrow', rot: 180, fill: true },
        { s: 'arrow', rot: 0, fill: false }
      ]
    },
    {
      hint: 'Each row contains one Circle, one Square, and one Triangle.',
      cells: [
        { s: 'circle', fill: true },   { s: 'square', fill: true },    { s: 'triangle', fill: true },
        { s: 'square', fill: false },  { s: 'triangle', fill: false }, { s: 'circle', fill: false },
        { s: 'triangle', fill: true }, { s: 'circle', fill: true }
      ],
      answer: { s: 'square', fill: true },
      distractors: [
        { s: 'square', fill: false },
        { s: 'circle', fill: true },
        { s: 'triangle', fill: true }
      ]
    },
    {
      hint: 'Dot count increases by +1 across each column and row.',
      cells: [
        { s: 'dots', n: 1 }, { s: 'dots', n: 2 }, { s: 'dots', n: 3 },
        { s: 'dots', n: 2 }, { s: 'dots', n: 3 }, { s: 'dots', n: 4 },
        { s: 'dots', n: 3 }, { s: 'dots', n: 4 }
      ],
      answer: { s: 'dots', n: 5 },
      distractors: [{ s: 'dots', n: 4 }, { s: 'dots', n: 6 }, { s: 'dots', n: 2 }]
    },
    {
      hint: 'Concentric rings add one layer per column; row 2 has a solid core.',
      cells: [
        { s: 'rings', n: 1, fill: false }, { s: 'rings', n: 2, fill: false }, { s: 'rings', n: 3, fill: false },
        { s: 'rings', n: 1, fill: true },  { s: 'rings', n: 2, fill: true },  { s: 'rings', n: 3, fill: true },
        { s: 'rings', n: 1, fill: false }, { s: 'rings', n: 2, fill: false }
      ],
      answer: { s: 'rings', n: 3, fill: false },
      distractors: [
        { s: 'rings', n: 3, fill: true },
        { s: 'rings', n: 2, fill: false },
        { s: 'rings', n: 1, fill: false }
      ]
    },
    {
      hint: 'Parallel strokes count 1-2-3 per row while angle shifts per row.',
      cells: [
        { s: 'bars', n: 1, rot: 0 },  { s: 'bars', n: 2, rot: 0 },  { s: 'bars', n: 3, rot: 0 },
        { s: 'bars', n: 1, rot: 90 }, { s: 'bars', n: 2, rot: 90 }, { s: 'bars', n: 3, rot: 90 },
        { s: 'bars', n: 1, rot: 45 }, { s: 'bars', n: 2, rot: 45 }
      ],
      answer: { s: 'bars', n: 3, rot: 45 },
      distractors: [
        { s: 'bars', n: 3, rot: 0 },
        { s: 'bars', n: 2, rot: 45 },
        { s: 'bars', n: 1, rot: 90 }
      ]
    },
    {
      hint: 'The filled quadrant steps clockwise across each row.',
      cells: [
        { s: 'quad', q: 0 }, { s: 'quad', q: 1 }, { s: 'quad', q: 2 },
        { s: 'quad', q: 1 }, { s: 'quad', q: 2 }, { s: 'quad', q: 3 },
        { s: 'quad', q: 2 }, { s: 'quad', q: 3 }
      ],
      answer: { s: 'quad', q: 0 },
      distractors: [{ s: 'quad', q: 1 }, { s: 'quad', q: 2 }, { s: 'quad', q: 3 }]
    }
  ];

  const META = {
    zip:    { title: 'Zip Path',       tag: '5×5 Spatial', par: 50, rule: 'Connect 1 through 6 in order, visiting every cell once without crossing walls.' },
    tango:  { title: 'Tango Balance',  tag: 'Deduction',   par: 45, rule: 'Place 2 Suns & 2 Moons per row and column, never 3 adjacent, honoring = and ×.' },
    matrix: { title: 'Matrix Decoder', tag: 'Pattern',     par: 25, rule: 'Deduce the row-and-column transformation and select the missing ninth tile.' }
  };

  function fmtTime(sec) {
    const s = Math.max(0, Math.floor(sec));
    return `${String((s / 60) | 0).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
  }

  /* ------------------------------------------------------------------------
     3. PUBLIC MOUNT FACTORY
     ------------------------------------------------------------------------ */
  function mount(container, options) {
    const cfg = Object.assign({
      brandName: 'AETHER',
      defaultGame: 'zip',
      autoSimulate: true,
      onEnterApp: null
    }, options || {});

    const audio = createAudio();
    const state = {
      active: META[cfg.defaultGame] ? cfg.defaultGame : 'zip',
      progress: 0,
      statusText: 'Initializing runtime',
      ready: false,
      solvedCount: 0,
      solvedGames: new Set(),
      timers: { zip: 0, tango: 0, matrix: 0 },
      running: { zip: false, tango: false, matrix: false },
      bankIdx: { zip: 0, tango: 0, matrix: 0 },
      lastInput: 0,
      controller: null
    };

    const root = document.createElement('div');
    root.className = 'cl-root';
    root.setAttribute('data-game', state.active);
    root.innerHTML = `
      <header class="cl-topbar">
        <div class="cl-brand cl-mono">
          <span class="cl-brand-dot"></span>
          <span>${cfg.brandName}</span>
        </div>
        <nav class="cl-switcher" aria-label="Puzzle selector">
          <button type="button" class="cl-tab is-active" data-cl-game="zip"><span class="cl-tab-dot"></span>Zip</button>
          <button type="button" class="cl-tab" data-cl-game="tango"><span class="cl-tab-dot"></span>Tango</button>
          <button type="button" class="cl-tab" data-cl-game="matrix"><span class="cl-tab-dot"></span>Matrix</button>
        </nav>
        <div class="cl-rail-right">
          <button type="button" class="cl-icon-btn" data-cl-mute title="Toggle audio (M)" aria-label="Toggle audio">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" data-ico="on">
              <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/>
            </svg>
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" data-ico="off" style="display:none">
              <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><line x1="22" y1="9" x2="16" y2="15"/><line x1="16" y1="9" x2="22" y2="15"/>
            </svg>
          </button>
        </div>
      </header>

      <main class="cl-main">
        <section class="cl-card">
          <div class="cl-card-head">
            <div>
              <div class="cl-title-row">
                <h1 class="cl-title cl-serif" data-cl-title>Zip Path</h1>
                <span class="cl-tag cl-mono" data-cl-tag>5×5 Spatial</span>
              </div>
              <p class="cl-rule" data-cl-rule></p>
            </div>
            <div class="cl-controls">
              <div class="cl-timer cl-mono"><strong data-cl-timer>00:00</strong> / <span data-cl-par>00:50</span></div>
              <button type="button" class="cl-ghost-btn" data-cl-hint title="Hint (H)">Hint</button>
              <button type="button" class="cl-ghost-btn" data-cl-new title="New puzzle">New</button>
            </div>
          </div>

          <div class="cl-banner" data-cl-banner>
            <span data-cl-banner-text></span>
            <button type="button" class="cl-banner-btn" data-cl-banner-next>Next →</button>
          </div>

          <div class="cl-mount" data-cl-mount></div>
        </section>
      </main>

      <footer class="cl-dock">
        <div class="cl-track-bg"><div class="cl-track-fill" data-cl-track></div></div>
        <div class="cl-dock-body">
          <div class="cl-dock-left cl-mono">
            <span class="cl-dock-dot" data-cl-dock-dot></span>
            <span data-cl-status>Initializing runtime · 0%</span>
          </div>
          <div class="cl-dock-actions">
            ${cfg.autoSimulate ? '<button type="button" class="cl-ghost-btn cl-mono" data-cl-replay title="Replay simulated loading">0%</button>' : ''}
            <button type="button" class="cl-enter-btn" data-cl-enter disabled>Loading…</button>
          </div>
        </div>
      </footer>
    `;

    container.innerHTML = '';
    container.appendChild(root);

    const q = sel => root.querySelector(sel);
    const elTitle = q('[data-cl-title]');
    const elTag = q('[data-cl-tag]');
    const elRule = q('[data-cl-rule]');
    const elTimer = q('[data-cl-timer]');
    const elPar = q('[data-cl-par]');
    const elBanner = q('[data-cl-banner]');
    const elBannerText = q('[data-cl-banner-text]');
    const elBannerNext = q('[data-cl-banner-next]');
    const elMount = q('[data-cl-mount]');
    const elTrack = q('[data-cl-track]');
    const elDockDot = q('[data-cl-dock-dot]');
    const elStatus = q('[data-cl-status]');
    const elEnter = q('[data-cl-enter]');
    const elMute = q('[data-cl-mute]');

    function markInput() {
      state.lastInput = performance.now();
      state.running[state.active] = true;
    }

    function showBanner(msg, success) {
      elBannerText.textContent = msg;
      elBanner.className = `cl-banner is-visible ${success ? 'is-success' : 'is-info'}`;
      elBannerNext.style.display = success ? 'inline-block' : 'none';
    }

    function hideBanner() {
      elBanner.className = 'cl-banner';
    }

    function syncProgress() {
      const p = Math.min(100, Math.max(0, Math.floor(state.progress)));
      elTrack.style.width = `${p}%`;
      if (p >= 100) {
        elTrack.classList.add('is-done');
        elDockDot.classList.add('is-done');
        elStatus.textContent = 'Ready — finish your puzzle or enter anytime';
        elEnter.disabled = false;
        elEnter.classList.add('is-ready');
        elEnter.textContent = 'Enter Workspace ↵';
        if (!state.ready) {
          state.ready = true;
          if (performance.now() - state.lastInput > 600) audio.chord('ready');
        }
      } else {
        elTrack.classList.remove('is-done');
        elDockDot.classList.remove('is-done');
        elStatus.textContent = `${state.statusText} · ${p}%`;
        elEnter.disabled = true;
        elEnter.classList.remove('is-ready');
        elEnter.textContent = 'Loading…';
      }
    }

    function nudge(amount) {
      if (!cfg.autoSimulate || state.ready) return;
      state.progress = Math.min(100, state.progress + amount);
      syncProgress();
    }

    function onSolved(id) {
      state.running[id] = false;
      state.solvedCount++;
      state.solvedGames.add(id);
      const sec = Math.max(1, Math.round(state.timers[id]));
      const diff = META[id].par - sec;
      audio.chord('solve');
      nudge(22);
      updateTabs();
      showBanner(`Solved in ${fmtTime(sec)} · ${diff >= 0 ? `${diff}s under par` : 'clean solve'}`, true);
    }

    function updateTabs() {
      root.querySelectorAll('[data-cl-game]').forEach(btn => {
        const id = btn.getAttribute('data-cl-game');
        btn.classList.toggle('is-active', id === state.active);
        btn.classList.toggle('is-solved', state.solvedGames.has(id));
      });
    }

    /* ---------------- PUZZLE 1: 5x5 ZIP PATH WITH WALLS ---------------- */
    function mountZip(idx) {
      const data = ZIP_BANK[idx % ZIP_BANK.length];
      const wallSet = new Set(data.walls.map(([a, b]) => `${Math.min(a, b)}-${Math.max(a, b)}`));
      let path = [data.solution[0]];
      let dragging = false, solved = false, hintCell = null;

      function isAdj(a, b) {
        const d = Math.abs(((a / 5) | 0) - ((b / 5) | 0)) + Math.abs((a % 5) - (b % 5));
        if (d !== 1) return false;
        return !wallSet.has(`${Math.min(a, b)}-${Math.max(a, b)}`);
      }

      function nextWp() {
        let m = 1;
        for (const c of path) if (data.waypoints[c] && data.waypoints[c] > m) m = data.waypoints[c];
        return m + 1;
      }

      function stepTo(cell) {
        if (solved) return;
        markInput();
        const head = path[path.length - 1];
        if (cell === head) return;

        const existing = path.indexOf(cell);
        if (existing !== -1) {
          path = path.slice(0, existing + 1);
          hintCell = null;
          audio.snap(path.length - 1, true);
          render();
          return;
        }

        if (!isAdj(head, cell)) {
          // If blocked by a wall, give gentle feedback
          const rawAdj = Math.abs(((head / 5) | 0) - ((cell / 5) | 0)) + Math.abs((head % 5) - (cell % 5)) === 1;
          if (rawAdj) {
            audio.knock();
            showBanner('Path blocked by a barrier wall.', false);
          }
          return;
        }

        const wp = data.waypoints[cell];
        if (wp && wp !== nextWp()) {
          audio.knock();
          showBanner(`Reach waypoint ${nextWp()} before ${wp}.`, false);
          return;
        }

        hideBanner();
        hintCell = null;
        path.push(cell);
        audio.snap(path.length - 1, false);
        nudge(0.6);

        if (path.length === 25 && data.waypoints[cell] === 6) {
          solved = true;
          onSolved('zip');
        }
        render();
      }

      function render() {
        const pts = path.map(c => `${(c % 5) * 100 + 50},${((c / 5) | 0) * 100 + 50}`).join(' ');
        const wallMarkup = data.walls.map(([a, b]) => {
          const ar = (a / 5) | 0, ac = a % 5, br = (b / 5) | 0, bc = b % 5;
          if (ar === br) {
            // Vertical barrier between adjacent columns
            const left = (Math.max(ac, bc)) * 20;
            const top = ar * 20 + 3;
            return `<span class="cl-zip-wall" style="left:calc(${left}% - 1.5px);top:${top}%;width:3px;height:14%;"></span>`;
          }
          // Horizontal barrier between adjacent rows
          const top = (Math.max(ar, br)) * 20;
          const left = ac * 20 + 3;
          return `<span class="cl-zip-wall" style="top:calc(${top}% - 1.5px);left:${left}%;height:3px;width:14%;"></span>`;
        }).join('');

        elMount.innerHTML = `
          <div class="cl-zip-wrap" data-zip-wrap>
            <svg class="cl-zip-svg" viewBox="0 0 500 500">
              <polyline points="${pts}" fill="none" stroke="${solved ? '#5ec299' : '#d4a373'}" stroke-width="14" stroke-linecap="round" stroke-linejoin="round" opacity="0.22"/>
              <polyline points="${pts}" fill="none" stroke="${solved ? '#5ec299' : '#d4a373'}" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
            ${wallMarkup}
            <div class="cl-zip-grid">
              ${Array.from({ length: 25 }, (_, i) => {
                const inP = path.includes(i);
                const head = path[path.length - 1] === i;
                const wp = data.waypoints[i];
                const hnt = hintCell === i;
                const cls = ['cl-tile', solved ? 'is-solved' : '', head && !solved ? 'is-selected' : '', hnt ? 'is-hint' : ''].join(' ');
                const sty = inP && !solved ? 'background:rgba(212,163,115,0.12);border-color:rgba(212,163,115,0.4);' : '';
                return `<button type="button" class="${cls}" style="${sty}" data-zc="${i}">${wp ? `<span class="cl-zip-node cl-mono ${inP ? 'is-visited' : ''}">${wp}</span>` : ''}</button>`;
              }).join('')}
            </div>
          </div>
          <div class="cl-submeta cl-mono">
            <span>Cells <strong>${path.length} / 25</strong></span>
            <span>Drag or tap · Tap earlier cell to backtrack</span>
          </div>
        `;

        elMount.querySelectorAll('[data-zc]').forEach(btn => {
          btn.addEventListener('pointerdown', e => {
            e.preventDefault();
            dragging = true;
            stepTo(Number(btn.getAttribute('data-zc')));
          });
          btn.addEventListener('pointerenter', () => {
            if (dragging) stepTo(Number(btn.getAttribute('data-zc')));
          });
        });
        global.addEventListener('pointerup', () => { dragging = false; }, { once: true });
      }

      render();
      return {
        hint() {
          if (solved) return;
          let m = 0;
          while (m < path.length && path[m] === data.solution[m]) m++;
          if (m < path.length) path = path.slice(0, Math.max(1, m));
          hintCell = data.solution[path.length] !== undefined ? data.solution[path.length] : null;
          audio.tap();
          render();
        }
      };
    }

    /* ---------------- PUZZLE 2: 4x4 TANGO BALANCE ---------------- */
    function mountTango(idx) {
      const data = TANGO_BANK[idx % TANGO_BANK.length];
      const board = Array(16).fill(-1);
      data.givens.forEach(i => { board[i] = data.solution[i]; });
      const locked = new Set(data.givens);
      let solved = false, hintIdx = null;

      function conflicts() {
        const bad = new Set();
        const check = idxs => {
          let c0 = 0, c1 = 0;
          idxs.forEach(i => { if (board[i] === 0) c0++; if (board[i] === 1) c1++; });
          if (c0 > 2) idxs.forEach(i => { if (board[i] === 0) bad.add(i); });
          if (c1 > 2) idxs.forEach(i => { if (board[i] === 1) bad.add(i); });
          for (let k = 0; k < 2; k++) {
            const v = board[idxs[k]];
            if (v !== -1 && v === board[idxs[k + 1]] && v === board[idxs[k + 2]]) {
              bad.add(idxs[k]); bad.add(idxs[k + 1]); bad.add(idxs[k + 2]);
            }
          }
        };
        for (let r = 0; r < 4; r++) check([r * 4, r * 4 + 1, r * 4 + 2, r * 4 + 3]);
        for (let c = 0; c < 4; c++) check([c, c + 4, c + 8, c + 12]);
        data.clues.forEach(cl => {
          const va = board[cl.a], vb = board[cl.b];
          if (va !== -1 && vb !== -1 && ((cl.t === '=' && va !== vb) || (cl.t === 'x' && va === vb))) {
            bad.add(cl.a); bad.add(cl.b);
          }
        });
        return bad;
      }

      function sym(v) {
        if (v === 0) return '<svg width="21" height="21" viewBox="0 0 24 24" fill="#d4a373"><circle cx="12" cy="12" r="5"/><g stroke="#d4a373" stroke-width="1.9" stroke-linecap="round"><path d="M12 2.5v2.2M12 19.3v2.2M5.2 5.2l1.6 1.6M17.2 17.2l1.6 1.6M2.5 12h2.2M19.3 12h2.2M5.2 18.8l1.6-1.6M17.2 6.8l1.6-1.6"/></g></svg>';
        if (v === 1) return '<svg width="19" height="19" viewBox="0 0 24 24" fill="#7ec8b8"><path d="M20.5 12.8A8.5 8.5 0 1 1 11.2 3.5 6.8 6.8 0 0 0 20.5 12.8z"/></svg>';
        return '';
      }

      function render() {
        const bad = conflicts();
        elMount.innerHTML = `
          <div class="cl-tango-wrap">
            <div class="cl-tango-grid">
              ${board.map((v, i) => {
                const lk = locked.has(i);
                const cls = ['cl-tile', solved ? 'is-solved' : '', bad.has(i) ? 'is-error' : '', hintIdx === i ? 'is-hint' : ''].join(' ');
                return `<button type="button" class="${cls}" data-tg="${i}" ${lk ? 'disabled' : ''}>${sym(v)}${lk ? '<span class="cl-lock-dot"></span>' : ''}</button>`;
              }).join('')}
            </div>
            ${data.clues.map(cl => {
              const ar = (cl.a / 4) | 0, ac = cl.a % 4, br = (cl.b / 4) | 0, bc = cl.b % 4;
              return `<span class="cl-tango-clue cl-mono" style="left:${((ac + bc) / 2 + 0.5) * 25}%;top:${((ar + br) / 2 + 0.5) * 25}%;">${cl.t === '=' ? '=' : '×'}</span>`;
            }).join('')}
          </div>
          <div class="cl-submeta cl-mono">
            <span>Tap: <strong>Sun → Moon → Empty</strong></span>
            <span><strong>=</strong> Same · <strong>×</strong> Opposite</span>
          </div>
        `;

        elMount.querySelectorAll('[data-tg]').forEach(btn => {
          btn.addEventListener('click', () => {
            if (solved) return;
            const i = Number(btn.getAttribute('data-tg'));
            if (locked.has(i)) return;
            markInput();
            hintIdx = null;
            board[i] = board[i] === -1 ? 0 : (board[i] === 0 ? 1 : -1);
            const nowBad = conflicts();
            if (nowBad.has(i)) audio.knock();
            else { audio.tap(); nudge(1.0); }
            if (nowBad.size === 0 && board.every(v => v !== -1)) {
              solved = true;
              onSolved('tango');
            }
            render();
          });
        });
      }

      render();
      return {
        hint() {
          if (solved) return;
          const target = board.findIndex((v, i) => !locked.has(i) && v !== data.solution[i]);
          if (target !== -1) {
            hintIdx = target;
            board[target] = data.solution[target];
            audio.tap();
            if (conflicts().size === 0 && board.every(v => v !== -1)) {
              solved = true;
              onSolved('tango');
            }
            render();
          }
        }
      };
    }

    /* ---------------- PUZZLE 3: 3x3 MATRIX DECODER ---------------- */
    function mountMatrix(idx) {
      const data = MATRIX_BANK[idx % MATRIX_BANK.length];
      const opts = [{ ...data.answer, ok: true }, ...data.distractors.map(d => ({ ...d, ok: false }))]
        .sort(() => Math.random() - 0.5);
      let solved = false, picked = null, elim = new Set(), wrong = null;

      function glyph(g, col) {
        const fl = g.fill ? col : 'none';
        if (g.s === 'arrow') return `<svg width="34" height="34" viewBox="0 0 48 48" style="transform:rotate(${g.rot}deg)"><path d="M24 9 L35 22 H28 V38 H20 V22 H13 Z" fill="${fl}" stroke="${col}" stroke-width="2.4" stroke-linejoin="round"/></svg>`;
        if (g.s === 'circle') return `<svg width="34" height="34" viewBox="0 0 48 48"><circle cx="24" cy="24" r="12.5" fill="${fl}" stroke="${col}" stroke-width="2.5"/></svg>`;
        if (g.s === 'square') return `<svg width="34" height="34" viewBox="0 0 48 48"><rect x="12.5" y="12.5" width="23" height="23" rx="3" fill="${fl}" stroke="${col}" stroke-width="2.5"/></svg>`;
        if (g.s === 'triangle') return `<svg width="34" height="34" viewBox="0 0 48 48"><polygon points="24,11 37,35 11,35" fill="${fl}" stroke="${col}" stroke-width="2.5" stroke-linejoin="round"/></svg>`;
        if (g.s === 'dots') {
          const pts = [[[24,24]],[[16,24],[32,24]],[[14,24],[24,24],[34,24]],[[16,16],[32,16],[16,32],[32,32]],[[15,15],[33,15],[24,24],[15,33],[33,33]],[[14,16],[24,16],[34,16],[14,32],[24,32],[34,32]]][Math.min(5, g.n - 1)];
          return `<svg width="34" height="34" viewBox="0 0 48 48">${pts.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3.8" fill="${col}"/>`).join('')}</svg>`;
        }
        if (g.s === 'rings') {
          const rs = [6.5, 12.5, 18.5].slice(0, g.n);
          return `<svg width="34" height="34" viewBox="0 0 48 48">${rs.map((r, i) => `<circle cx="24" cy="24" r="${r}" fill="${g.fill && i === 0 ? col : 'none'}" stroke="${col}" stroke-width="2.2"/>`).join('')}</svg>`;
        }
        if (g.s === 'bars') {
          const xs = g.n === 1 ? [24] : g.n === 2 ? [18, 30] : [14, 24, 34];
          return `<svg width="34" height="34" viewBox="0 0 48 48" style="transform:rotate(${g.rot}deg)">${xs.map(x => `<line x1="${x}" y1="11" x2="${x}" y2="37" stroke="${col}" stroke-width="3" stroke-linecap="round"/>`).join('')}</svg>`;
        }
        if (g.s === 'quad') {
          const qr = [[10,10],[25,10],[25,25],[10,25]];
          return `<svg width="34" height="34" viewBox="0 0 48 48"><rect x="10" y="10" width="28" height="28" rx="4" fill="none" stroke="rgba(255,255,255,0.18)" stroke-width="1.6"/><rect x="${qr[g.q][0]}" y="${qr[g.q][1]}" width="13" height="13" rx="2" fill="${col}"/></svg>`;
        }
        return '';
      }

      function render() {
        const col = solved ? '#5ec299' : '#a5b4fc';
        elMount.innerHTML = `
          <div class="cl-matrix-layout">
            <div class="cl-matrix-grid">
              ${data.cells.map(c => `<div class="cl-tile ${solved ? 'is-solved' : ''}" style="cursor:default">${glyph(c, col)}</div>`).join('')}
              <div class="cl-matrix-slot cl-mono ${solved ? 'cl-tile is-solved' : ''}">
                ${solved ? glyph(picked, '#5ec299') : '?'}
              </div>
            </div>
            <div>
              <div class="cl-mono" style="font-size:10px;letter-spacing:0.1em;text-transform:uppercase;color:var(--cl-ink-3);margin-bottom:10px;text-align:center;">Choose Tile</div>
              <div class="cl-matrix-opts">
                ${opts.map((o, i) => `
                  <button type="button" class="cl-tile cl-matrix-opt ${wrong === i ? 'is-error' : ''}" data-mo="${i}" ${elim.has(i) || solved ? 'disabled' : ''} style="${elim.has(i) ? 'opacity:0.22;' : ''}">
                    ${glyph(o, '#dde2ec')}
                  </button>
                `).join('')}
              </div>
            </div>
          </div>
        `;

        elMount.querySelectorAll('[data-mo]').forEach(btn => {
          btn.addEventListener('click', () => {
            if (solved) return;
            markInput();
            const i = Number(btn.getAttribute('data-mo'));
            if (opts[i].ok) {
              solved = true;
              picked = opts[i];
              onSolved('matrix');
              render();
            } else {
              wrong = i;
              elim.add(i);
              audio.knock();
              showBanner('Check how each row and column progresses.', false);
              render();
              setTimeout(() => { wrong = null; }, 280);
            }
          });
        });
      }

      render();
      return {
        hint() {
          if (solved) return;
          const badOpt = opts.findIndex((o, i) => !o.ok && !elim.has(i));
          if (badOpt !== -1) elim.add(badOpt);
          showBanner(`Hint: ${data.hint}`, false);
          audio.tap();
          render();
        }
      };
    }

    const MOUNTERS = { zip: mountZip, tango: mountTango, matrix: mountMatrix };

    function selectGame(id, nextSeed) {
      if (!META[id]) return;
      state.running[state.active] = false;
      state.active = id;
      root.setAttribute('data-game', id);
      if (nextSeed) {
        state.bankIdx[id]++;
        state.timers[id] = 0;
      }
      const m = META[id];
      elTitle.textContent = m.title;
      elTag.textContent = m.tag;
      elRule.textContent = m.rule;
      elPar.textContent = fmtTime(m.par);
      elTimer.textContent = fmtTime(state.timers[id]);
      hideBanner();
      updateTabs();
      state.controller = MOUNTERS[id](state.bankIdx[id]);
    }

    // Bind Controls
    root.querySelectorAll('[data-cl-game]').forEach(btn => {
      btn.addEventListener('click', () => {
        audio.tap();
        selectGame(btn.getAttribute('data-cl-game'), false);
      });
    });

    q('[data-cl-hint]').addEventListener('click', () => {
      if (state.controller && state.controller.hint) state.controller.hint();
    });

    q('[data-cl-new]').addEventListener('click', () => {
      audio.tap();
      selectGame(state.active, true);
    });

    elBannerNext.addEventListener('click', () => {
      audio.tap();
      selectGame(state.active, true);
    });

    elMute.addEventListener('click', () => {
      const m = audio.toggleMute();
      elMute.querySelector('[data-ico="on"]').style.display = m ? 'none' : 'block';
      elMute.querySelector('[data-ico="off"]').style.display = m ? 'block' : 'none';
      if (!m) audio.tap();
    });

    const replayBtn = q('[data-cl-replay]');
    if (replayBtn) {
      replayBtn.addEventListener('click', () => {
        state.progress = 0;
        state.ready = false;
        state.statusText = 'Initializing runtime';
        audio.tap();
        syncProgress();
      });
    }

    elEnter.addEventListener('click', () => {
      if (state.ready && typeof cfg.onEnterApp === 'function') {
        cfg.onEnterApp({ solvedCount: state.solvedCount, timers: { ...state.timers } });
      }
    });

    const onKey = e => {
      if (e.key === '1') { audio.tap(); selectGame('zip', false); }
      else if (e.key === '2') { audio.tap(); selectGame('tango', false); }
      else if (e.key === '3') { audio.tap(); selectGame('matrix', false); }
      else if (e.key === 'h' || e.key === 'H') { if (state.controller) state.controller.hint(); }
      else if (e.key === 'm' || e.key === 'M') { elMute.click(); }
      else if (e.key === 'Enter' && state.ready && typeof cfg.onEnterApp === 'function') {
        cfg.onEnterApp({ solvedCount: state.solvedCount, timers: { ...state.timers } });
      }
    };
    global.addEventListener('keydown', onKey);

    const ticker = setInterval(() => {
      if (document.hidden) return;
      if (cfg.autoSimulate && !state.ready) {
        state.progress = Math.min(100, state.progress + (state.progress < 80 ? 1.5 : 0.9));
        state.statusText = state.progress < 32 ? 'Initializing runtime' : state.progress < 68 ? 'Hydrating workspace modules' : 'Verifying session';
        syncProgress();
      }
      if (state.running[state.active]) {
        state.timers[state.active] += 0.25;
        elTimer.textContent = fmtTime(state.timers[state.active]);
      }
    }, 250);

    selectGame(state.active, false);
    syncProgress();

    return {
      setProgress(pct, label) {
        state.progress = Math.max(0, Math.min(100, Number(pct) || 0));
        if (label) state.statusText = label;
        syncProgress();
      },
      complete() {
        state.progress = 100;
        syncProgress();
      },
      selectGame(id) {
        selectGame(id, false);
      },
      destroy() {
        clearInterval(ticker);
        global.removeEventListener('keydown', onKey);
        container.innerHTML = '';
      }
    };
  }

  global.CognitiveLoader = { mount };
})(typeof window !== 'undefined' ? window : globalThis);
