import type { LabQuality } from './state'

export type Capability = { ok: true; quality: LabQuality } | { ok: false; why: string }

interface NavigatorHints {
  deviceMemory?: number
  connection?: { saveData?: boolean }
}

/**
 * Decides, before any 3D code is downloaded, whether this device should get
 * the 3D Lab. Anything that can't create a WebGL context, is very low on
 * memory, or has data saver on gets the 2D Lab, which plays exactly the same.
 * `?lab=2d` / `?lab=3d` force a view (handy for testing). `manual` is set when
 * the learner pressed "3D view" themselves: then only a missing WebGL stops it.
 */
export function check3D(manual = false): Capability {
  const force = manual ? '3d' : new URLSearchParams(location.search).get('lab')
  if (force === '2d') return { ok: false, why: '' }

  let webgl2 = false
  try {
    const c = document.createElement('canvas')
    const gl = (c.getContext('webgl2') as WebGLRenderingContext | null) ?? c.getContext('webgl')
    if (!gl) return { ok: false, why: 'This browser can’t run WebGL, so the Lab is shown in 2D.' }
    webgl2 = typeof WebGL2RenderingContext !== 'undefined' && gl instanceof WebGL2RenderingContext
    gl.getExtension('WEBGL_lose_context')?.loseContext() // free the probe context straight away
  } catch {
    return { ok: false, why: 'This browser can’t run WebGL, so the Lab is shown in 2D.' }
  }

  const nav = navigator as Navigator & NavigatorHints
  if (force !== '3d') {
    if (nav.connection?.saveData) return { ok: false, why: 'Data saver is on, so the Lab is shown in 2D.' }
    if (nav.deviceMemory !== undefined && nav.deviceMemory < 2) {
      return { ok: false, why: 'This device is low on memory, so the Lab is shown in 2D.' }
    }
  }

  const cores = nav.hardwareConcurrency || 4
  const smallTouch = matchMedia('(pointer: coarse)').matches && Math.min(innerWidth, innerHeight) < 500
  const low = !webgl2 || cores <= 4 || (nav.deviceMemory !== undefined && nav.deviceMemory <= 4) || smallTouch
  return { ok: true, quality: low ? 'low' : 'high' }
}
