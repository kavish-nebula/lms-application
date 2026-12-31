'use client'

import { createContext, useContext, useEffect, useEffectEvent, useLayoutEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { motion, useReducedMotion, type Variants } from 'motion/react'
import { setDir, usePlayer } from '@/lib/library/client'
import { Btn, I, P, Svg } from './kit'

/* ───────── One screen at a time ─────────
   Every part of a module fills the screen between the bar at the top and the
   buttons at the bottom. A screen shows one thing and has one way forward, so
   nobody has to scroll to find out what comes next. A part that is a little too
   tall is made a little smaller; only what still does not fit can be scrolled.
   When a part is finished the next one opens by itself, after time to read,
   and the learner can always hold it, go on at once or switch that off. */

interface Shell {
  /** where the buttons go: Back, the part's own action, and the way forward */
  back: HTMLElement | null
  act: HTMLElement | null
  next: HTMLElement | null
  /** how far this stage has got, for the bar at the top */
  report: (at: number, of: number) => void
}

export const ShellContext = createContext<Shell>({ back: null, act: null, next: null, report: () => {} })

/** A part's own button (Check answer, Next step) goes in the bar at the bottom. */
export function Act({ children }: { children: React.ReactNode }) {
  const { act } = useContext(ShellContext)
  return act ? createPortal(children, act) : null
}

/** Time to read an explanation before the next screen opens. */
export const readMs = (text: string) => Math.min(14000, Math.max(5000, 2500 + text.split(/\s+/).length * 290))

/** Whether something was finished while this part was open, not on an earlier visit. */
export function useJustDone(done: boolean, of = '') {
  const [was, setWas] = useState({ of, done })
  // another question on the same screen: start again
  if (was.of !== of) setWas({ of, done })
  return done && was.of === of && !was.done
}

export interface Next {
  label?: string
  onGo: () => void
  disabled?: boolean
  /** open the next screen by itself after this many milliseconds; 0 waits for the learner */
  auto?: number
  /** a quiet button: moving on without finishing this part */
  quiet?: boolean
}

function Continue({ label = 'Continue', onGo, disabled, auto = 0, quiet }: Next) {
  const { data, askOpen, sheet, busy } = usePlayer()
  const reduced = useReducedMotion()
  const [held, setHeld] = useState(false)
  const [gone, setGone] = useState(0)
  const on = auto > 0 && !!data?.prefs.autoNext && !reduced && !held && !disabled
  const forward = () => {
    onGo()
    setDir(1)
  }
  const go = useEffectEvent(forward)
  const waiting = askOpen || sheet || busy
  useEffect(() => {
    if (!on || waiting) return
    let t = performance.now()
    const id = setInterval(() => {
      const now = performance.now()
      // a tab in the background does not run on without its reader
      const passed = now - t
      t = now
      if (!document.hidden) setGone((g) => g + passed)
    }, 100)
    // touching the page means the learner is still busy here
    const stay = (e: Event) => {
      if (!(e.target as Element | null)?.closest?.('.fx-foot')) setHeld(true)
    }
    addEventListener('pointerdown', stay, true)
    addEventListener('wheel', stay, { passive: true, capture: true })
    addEventListener('keydown', stay, true)
    return () => {
      clearInterval(id)
      removeEventListener('pointerdown', stay, true)
      removeEventListener('wheel', stay, true)
      removeEventListener('keydown', stay, true)
    }
  }, [on, waiting])
  const over = on && gone >= auto
  useEffect(() => {
    if (over) go()
  }, [over])
  return (
    <>
      {on ? (
        <button type="button" className="cx-icon fx-hold" aria-label="Stay on this screen" title="Stay on this screen" onClick={() => setHeld(true)}>
          <Svg d={I.pause} />
        </button>
      ) : null}
      <Btn type="button" className={`cx-btn fx-go ${quiet ? 'ghost' : ''}`} disabled={disabled} onClick={forward}>
        {on ? <i className="fx-fill" aria-hidden="true" style={{ transform: `scaleX(${Math.min(1, gone / auto)})` }} /> : null}
        <span>{label}</span> <Svg d={P.arrowR} />
      </Btn>
    </>
  )
}

/** The smallest a screen is made before it may scroll instead. */
const SMALLEST = 0.8
/** A slide always shows everything at once, so it may get smaller, also on a phone. */
const SMALLEST_SLIDE = 0.6

/** Makes `inner` just small enough to fit inside `outer`. */
function useFit(k: string, least: number, slide: boolean) {
  const card = useRef<HTMLDivElement>(null)
  const outer = useRef<HTMLDivElement>(null)
  const inner = useRef<HTMLDivElement>(null)
  const [more, setMore] = useState(false)
  useLayoutEffect(() => {
    const box = card.current ?? outer.current
    const el = inner.current
    if (!box || !el) return
    let seen = ''
    let frame = 0
    const fit = () => {
      frame = 0
      const sign = () => `${box.clientWidth}x${box.clientHeight}x${el.offsetHeight}`
      if (sign() === seen) return
      const around = getComputedStyle(el.parentElement!)
      const pad = parseFloat(around.paddingTop) + parseFloat(around.paddingBottom)
      const room = box.clientHeight - pad
      // smaller text gets a wider column, so the screen keeps its shape and needs less height
      const size = (z: number) => {
        el.style.zoom = String(z)
        el.style.setProperty('--z', String(z))
      }
      const tall = (z: number) => {
        size(z)
        return el.getBoundingClientRect().height
      }
      // a phone shows text at its real size and scrolls, except on a slide
      const min = box.clientWidth < 640 && !slide ? 1 : least
      if (tall(1) > room + 1 && min < 1) {
        let [lo, hi] = [min, 1]
        if (tall(min) < room) {
          for (let i = 0; i < 5; i++) {
            const mid = (lo + hi) / 2
            if (tall(mid) <= room) lo = mid
            else hi = mid
          }
        }
        size(lo)
      }
      seen = sign()
      // measured from the content itself: a part that is still moving in is not "more to read"
      setMore(el.offsetHeight * (Number(el.style.zoom) || 1) > room + 4)
    }
    fit()
    const ro = new ResizeObserver(() => {
      frame ||= requestAnimationFrame(fit)
    })
    ro.observe(box)
    ro.observe(el)
    return () => {
      ro.disconnect()
      cancelAnimationFrame(frame)
    }
  }, [k, least, slide])
  return { outer, inner, card, more }
}

const arrive: Variants = {
  enter: (dir: number) => ({ opacity: 0, x: dir * 28 }),
  center: { opacity: 1, x: 0, transition: { duration: 0.32, ease: [0.22, 1, 0.36, 1], staggerChildren: 0.05 } },
}

/** The next slide pushes in from the side, the way slides in a presentation do. It never changes size: its content is measured as it arrives. */
const push: Variants = {
  enter: (dir: number) => ({ opacity: 0, x: dir * 140 }),
  center: { opacity: 1, x: 0, transition: { duration: 0.42, ease: [0.22, 1, 0.36, 1] } },
}

/** Whether a screen has been open before: the first one on the page leaves the keyboard where it is. */
let moved = false

export function Screen({
  k,
  label,
  kicker,
  at = 0,
  of = 1,
  size = '',
  least,
  page,
  back,
  next,
  children,
}: {
  /** changes when another screen opens */
  k: string
  /** what this screen is, for a screen reader */
  label: string
  kicker?: React.ReactNode
  at?: number
  of?: number
  /** wide: slides and scenes. film: exactly as tall as the screen allows. slide: a page of a question deck, which never scrolls */
  size?: '' | 'wide' | 'film' | 'slide'
  least?: number
  /** slide only: which page of how many, for the dots */
  page?: [number, number]
  back?: (() => void) | null
  next?: Next | null
  children: React.ReactNode
}) {
  const shell = useContext(ShellContext)
  const slide = size === 'slide'
  const { outer, inner, card, more } = useFit(k, least ?? (slide ? SMALLEST_SLIDE : SMALLEST), slide)
  const { dir } = usePlayer()
  const { report } = shell
  useEffect(() => report(at, of), [report, at, of])
  // a new screen starts at its top and takes the keyboard with it, except the very first one on the page
  useEffect(() => {
    const box = outer.current
    if (!box) return
    box.scrollTo(0, 0)
    if (moved) box.focus({ preventScroll: true })
    moved = true
  }, [k, outer])
  // Enter goes on, when nothing on the screen has the keyboard
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.key !== 'Enter' || e.repeat || (e.target !== document.body && e.target !== outer.current)) return
      document.querySelector<HTMLButtonElement>('.fx-foot .fx-go:not(:disabled):not(.ghost)')?.click()
    }
    addEventListener('keydown', key)
    return () => removeEventListener('keydown', key)
  }, [outer])
  return (
    <>
      <div ref={outer} id="cx-stage" className={`fx-body ${size} ${more ? 'more' : ''}`} tabIndex={-1} role="region" aria-label={label}>
        <div className="fx-mid">
          {slide ? (
            <motion.div key={k} ref={card} className="fx-slide" custom={dir} variants={push} initial="enter" animate="center">
              <div ref={inner} className="fx-in">
                {kicker ? <p className="fx-kick cx-kicker">{kicker}</p> : null}
                {children}
              </div>
              {page ? (
                <span className="fx-dots" aria-hidden="true">
                  {Array.from({ length: page[1] }, (_, i) => (
                    <i key={i} className={i === page[0] ? 'on' : i < page[0] ? 'was' : ''} />
                  ))}
                </span>
              ) : null}
            </motion.div>
          ) : (
            <motion.div key={k} ref={inner} className="fx-in" custom={dir} variants={arrive} initial="enter" animate="center">
              {kicker ? <p className="fx-kick cx-kicker">{kicker}</p> : null}
              {children}
            </motion.div>
          )}
        </div>
      </div>
      {shell.back && back
        ? createPortal(
            <Btn type="button" className="cx-btn ghost fx-prev" aria-label="Back" onClick={() => (back(), setDir(-1))}>
              <Svg d={P.arrowL} /> <span>Back</span>
            </Btn>,
            shell.back,
          )
        : null}
      {shell.next && next ? createPortal(<Continue key={k} {...next} />, shell.next) : null}
    </>
  )
}
