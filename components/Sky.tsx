'use client'

import { useEffect, useRef } from 'react'
import { REDUCE } from '@/lib/env'
import { onThemeChange } from '@/lib/theme'
import { pointer } from '@/lib/pointer'

interface Star {
  x: number
  y: number
  r: number
  vx: number
  vy: number
  ph: number
  tw: number
  ci: number
}

// light theme needs stronger, larger dots to read on the pale background
const PAL = {
  dark: ['#bdd1cf', '#9ca4a6', '#c7a699', '#c9c1be'],
  light: ['#335a64', '#3f1932', '#592d58', '#a63826'],
} as const

/** The full-page starfield canvas behind everything. */
export default function Sky() {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const cv = ref.current
    const ctx = cv?.getContext('2d')
    if (!cv || !ctx) return
    let W = 0
    let H = 0
    let stars: Star[] = []

    const resize = () => {
      const dpr = Math.min(devicePixelRatio || 1, 2)
      W = innerWidth
      H = innerHeight
      cv.width = W * dpr
      cv.height = H * dpr
      cv.style.width = W + 'px'
      cv.style.height = H + 'px'
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      const n = Math.round(Math.min(110, (W * H) / 14000))
      stars = Array.from({ length: n }, () => ({
        x: Math.random() * W,
        y: Math.random() * H,
        r: Math.random() * 1.6 + 0.3,
        vx: (Math.random() - 0.5) * 0.06,
        vy: (Math.random() - 0.5) * 0.06,
        ph: Math.random() * 6.28,
        tw: 0.4 + Math.random() * 1.2,
        ci: Math.floor(Math.random() * 4),
      }))
    }

    const drawSky = (t: number) => {
      const dark = document.documentElement.dataset.theme === 'dark'
      const pal = PAL[dark ? 'dark' : 'light']
      const base = dark ? 0.7 : 0.9
      const rs = dark ? 1 : 1.55
      ctx.clearRect(0, 0, W, H)
      for (const s of stars) {
        if (!REDUCE()) {
          s.x += s.vx
          s.y += s.vy
          if (s.x < -5) s.x = W + 5
          if (s.x > W + 5) s.x = -5
          if (s.y < -5) s.y = H + 5
          if (s.y > H + 5) s.y = -5
        }
        const px = s.x + (pointer.mx - 0.5) * s.r * 14
        const py = s.y + (pointer.my - 0.5) * s.r * 14
        ctx.globalAlpha = base * (0.55 + 0.45 * Math.sin(t * 0.001 * s.tw + s.ph))
        ctx.fillStyle = pal[s.ci]
        ctx.beginPath()
        ctx.arc(px, py, s.r * rs, 0, 6.283)
        ctx.fill()
      }
      ctx.globalAlpha = 1
    }

    let raf = 0
    const loop = (t: number) => {
      drawSky(t)
      raf = requestAnimationFrame(loop)
    }
    const onTheme = () => {
      if (REDUCE()) drawSky(0)
    }

    resize()
    addEventListener('resize', resize)
    const off = onThemeChange(onTheme)
    if (REDUCE()) drawSky(0)
    else raf = requestAnimationFrame(loop)

    return () => {
      removeEventListener('resize', resize)
      off()
      cancelAnimationFrame(raf)
    }
  }, [])

  return <canvas id="sky" aria-hidden="true" ref={ref} />
}
