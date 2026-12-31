'use client'

import { REDUCE, $, $$ } from './env'

export type Mood = 'idle' | 'happy' | 'think'

// Orbi never talks over the page. Before speaking it measures where its speech
// card would land; if that would cover anything on screen, it keeps the line
// and shows a small dot instead. Tapping Orbi always reads the latest line.
const BLOCKERS =
  '.ocard, .tchip, .btn, .need-row, .reco a, input, .fld, .panel, .count, .ctx, .qfoot, .needs-done, h2, .sub, .week, .eyebrow, .ccard, .ptile, .csearch'

// In a lesson the page is mostly text, so there only the things to press or fill in count, and the reply to an answer.
const LESSON = '.mx .cx-content'
const LESSON_BLOCKERS = '.cx-fb, .cx-btn, .cx-link, .cx-opt, input, textarea, select'

/**
 * Orbi, the hover-bot guide. The DOM nodes are rendered by React components
 * that register themselves through the setters below; the behaviour (moods,
 * speech bubble with typing effect, overlap avoidance) is ported as-is from
 * the original script and talks to those nodes directly.
 */
class OrbiController {
  private nova: HTMLElement | null = null
  private novaOrb: HTMLElement | null = null
  private bubble: HTMLElement | null = null
  private btext: HTMLElement | null = null
  private bigNova: HTMLElement | null = null

  private typeTimer: ReturnType<typeof setInterval> | undefined
  private hideTimer: ReturnType<typeof setTimeout> | undefined
  private moodTimer: ReturnType<typeof setTimeout> | undefined
  private waveTimer: ReturnType<typeof setTimeout> | undefined
  private bigTimer: ReturnType<typeof setTimeout> | undefined
  private watchTimer: ReturnType<typeof setInterval> | undefined
  private lastLine = ''
  private lastMood: Mood = 'idle'
  private opened = false

  setNova = (el: HTMLElement | null) => {
    this.nova = el
    if (el) el.classList.add('in') // CSS keeps it hidden until step 1
  }
  setNovaOrb = (el: HTMLElement | null) => {
    this.novaOrb = el
  }
  setBubble = (el: HTMLElement | null) => {
    this.bubble = el
  }
  setBText = (el: HTMLElement | null) => {
    this.btext = el
  }
  setBigNova = (el: HTMLElement | null) => {
    this.bigNova = el
  }

  /* moods: 'idle' | 'happy' | 'think' */
  setMood(m: Mood) {
    clearTimeout(this.moodTimer)
    this.nova?.classList.remove('happy', 'think')
    if (m === 'happy' || m === 'think') {
      this.nova?.classList.add(m)
      this.moodTimer = setTimeout(() => this.nova?.classList.remove(m), m === 'think' ? 4000 : 2600)
    }
  }

  wave() {
    clearTimeout(this.waveTimer)
    const n = this.nova
    if (!n) return
    n.classList.remove('waving')
    void n.offsetWidth // restart the wave animation
    n.classList.add('waving')
    this.waveTimer = setTimeout(() => n.classList.remove('waving'), 1600)
  }

  bigWave(then: Mood | null = 'happy') {
    clearTimeout(this.bigTimer)
    const b = this.bigNova
    if (!b) return
    b.classList.remove('waving', 'happy', 'think')
    void b.offsetWidth
    b.classList.add('waving')
    this.bigTimer = setTimeout(() => {
      b.classList.remove('waving')
      if (then) {
        b.classList.add(then)
        this.bigTimer = setTimeout(() => b.classList.remove(then), 2400)
      }
    }, 1600)
  }

  // Orbi perks up while the name is typed
  bigPerk() {
    const b = this.bigNova
    if (!b) return
    if (!b.classList.contains('waving')) {
      b.classList.add('happy')
      clearTimeout(this.bigTimer)
      this.bigTimer = setTimeout(() => b.classList.remove('happy'), 1200)
    }
  }

  private covers(): boolean {
    const n = this.nova
    const bubble = this.bubble
    if (!n || !bubble) return false
    const nl = n.getBoundingClientRect()
    const a = { l: nl.left + bubble.offsetLeft, t: nl.top + bubble.offsetTop, r: 0, b: 0 }
    a.r = a.l + bubble.offsetWidth
    a.b = a.t + bubble.offsetHeight
    const lesson = $(LESSON)
    const scr = lesson ?? $('.screen.active')
    if (!scr) return false
    return $$(lesson ? LESSON_BLOCKERS : BLOCKERS, scr).some((el) => {
      const r = el.getBoundingClientRect()
      return r.width > 0 && r.right > a.l + 2 && r.left < a.r - 2 && r.bottom > a.t + 2 && r.top < a.b - 2
    })
  }

  private hideBubble(unread: boolean) {
    clearInterval(this.typeTimer)
    clearTimeout(this.hideTimer)
    clearInterval(this.watchTimer)
    this.bubble?.classList.remove('show')
    this.nova?.classList.remove('talking')
    this.opened = false
    this.nova?.classList.toggle('unread', !!unread)
  }

  /**
   * Speak a line. `html` may contain simple markup (rendered into the bubble).
   * `byUser`: the learner tapped Orbi, so the card may overlap until they tap elsewhere.
   */
  say(html: string, mood: Mood = 'idle', byUser = false) {
    this.lastLine = html
    this.lastMood = mood
    clearInterval(this.typeTimer)
    clearTimeout(this.hideTimer)
    clearInterval(this.watchTimer)
    if (mood === 'think') this.setMood('think')
    const { btext, bubble, nova } = this
    if (!btext || !bubble || !nova) return
    btext.innerHTML = html // full text first, so the card is measured at its final size
    if (!byUser && this.covers()) {
      this.hideBubble(true)
      nova.classList.add('talking')
      setTimeout(() => {
        this.nova?.classList.remove('talking')
        if (mood === 'happy') this.setMood('happy')
      }, 900)
      return
    }
    // in a lesson a tap anywhere else closes any line
    this.opened = byUser || !!$(LESSON)
    nova.classList.remove('unread')
    bubble.classList.add('show')
    this.hideTimer = setTimeout(() => this.hideBubble(false), Math.max(5000, html.length * 55))
    // if the page changes under the card (a field opens, the page scrolls), step aside
    if (!byUser) {
      this.watchTimer = setInterval(() => {
        if (this.covers()) this.hideBubble(true)
      }, 300)
    }
    nova.classList.add('talking')
    const done = () => {
      this.nova?.classList.remove('talking')
      if (mood === 'happy') this.setMood('happy')
    }
    if (REDUCE()) {
      done()
      return
    }
    const plain = html.replace(/<[^>]+>/g, '')
    let k = 0
    btext.textContent = ''
    this.typeTimer = setInterval(() => {
      k += 2
      if (k >= plain.length) {
        clearInterval(this.typeTimer)
        if (this.btext) this.btext.innerHTML = html
        done()
      } else if (this.btext) {
        this.btext.textContent = plain.slice(0, k)
      }
    }, 22)
  }

  onNovaClick() {
    if (this.bubble?.classList.contains('show')) {
      this.hideBubble(false)
      this.setMood('happy')
    } else if (this.lastLine) {
      this.wave()
      this.say(this.lastLine, this.lastMood, true)
    }
  }

  // a card opened by tapping Orbi closes on the next tap anywhere else
  onGlobalPointerDown(e: PointerEvent) {
    if (this.opened && !(e.target as Element | null)?.closest?.('#nova')) this.hideBubble(false)
  }

  // both Novas' eyes follow the pointer
  updateEyes(x: number, y: number) {
    const pairs: Array<[HTMLElement | null, HTMLElement | null]> = [
      [this.nova, this.novaOrb],
      [this.bigNova, this.bigNova],
    ]
    for (const [host, box] of pairs) {
      if (!host || !box) continue
      const r = box.getBoundingClientRect()
      if (!r.width) continue
      const dx = x - (r.left + r.width / 2)
      const dy = y - (r.top + r.height * 0.4)
      const d = Math.hypot(dx, dy) || 1
      const m = Math.min(4, d / 50)
      host.style.setProperty('--ex', ((dx / d) * m).toFixed(1) + 'px')
      host.style.setProperty('--ey', ((dy / d) * m * 0.7).toFixed(1) + 'px')
    }
  }
}

export const orbi = new OrbiController()
