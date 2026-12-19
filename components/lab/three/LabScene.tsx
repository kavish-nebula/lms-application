'use client'

import { useEffect, useRef } from 'react'
import { Canvas, useThree, type RootState } from '@react-three/fiber'
import { CameraControls, CameraControlsImpl } from '@react-three/drei'
import { Box3, Vector3 } from 'three'
import { ZONES, zonePosition } from '@/lib/lab/data'
import { lab, setHovered, setQuality, useLabSelect } from '@/lib/lab/state'
import { REDUCE } from '@/lib/env'
import Hub from './Hub'
import Zone, { Bridge } from './Zone'
import { usePalette } from './palette'
import LabelProjector from './LabelProjector'
import LabEnvironment from './Environment'

const OVERVIEW: [number, number, number] = [0, 15, 24]

/**
 * Moves the camera when the focused zone changes. The learner can still orbit,
 * pan and zoom freely in between (drag, right-drag, wheel or pinch); the next
 * zone pick takes the camera there again.
 */
function CameraRig() {
  const ref = useRef<CameraControlsImpl>(null)
  const focus = useLabSelect((s) => s.focus)
  // narrow screens need the camera further back to fit the ring (rounded so resizes don't refire)
  const reach = useThree((s) => Math.round(Math.min(2.6, Math.max(1, 1.35 / (s.size.width / s.size.height))) * 10) / 10)
  const narrow = useThree((s) => s.size.width < 860)

  useEffect(() => {
    // keep the orbit target inside the Lab, so nobody gets lost in the void
    ref.current?.setBoundary(new Box3(new Vector3(-15, 0, -15), new Vector3(15, 5, 15)))
  }, [])

  useEffect(() => {
    const c = ref.current
    if (!c) return
    const smooth = !REDUCE()
    const i = ZONES.findIndex((z) => z.id === focus)
    // Shift the framing away from the panels: the right panel on desktop, the
    // bottom sheet on phones (positive y lifts the scene up the screen).
    void c.setFocalOffset(narrow ? 0 : 1.6, narrow ? (i < 0 ? 3.2 * reach : 2.5) : 0, 0, smooth)
    if (i < 0) {
      // phones see the ring from almost overhead, so it fits the half-screen above the sheet
      if (narrow) void c.setLookAt(0, 19 * reach, 13 * reach, 0, 0, 0, smooth)
      else void c.setLookAt(OVERVIEW[0], OVERVIEW[1] * reach, OVERVIEW[2] * reach, 0, 0.5, 0, smooth)
      return
    }
    const k = Math.min(reach, 1.7)
    const [x, , z] = zonePosition(i)
    const d = Math.hypot(x, z)
    const ux = x / d
    const uz = z / d
    void c.setLookAt(x + ux * 9.5 * k, 6.4 * k, z + uz * 9.5 * k, x - ux * 0.6, 1.1, z - uz * 0.6, smooth)
  }, [focus, reach, narrow])

  return (
    <CameraControls
      ref={ref}
      makeDefault
      minDistance={4}
      maxDistance={90}
      minPolarAngle={0.15}
      maxPolarAngle={1.38}
      smoothTime={REDUCE() ? 0 : 0.55}
    />
  )
}

/** The 3D Discovery Lab. Loaded on demand, only on devices that passed check3D(). */
export default function LabScene({ onFail }: { onFail: (why: string) => void }) {
  const quality = useLabSelect((s) => s.quality)
  const solvedKey = useLabSelect((s) => ZONES.map((z) => (s.solved[z.id] ? 1 : 0)).join(''))
  const palette = usePalette()
  const rich = quality === 'high'

  // Unmounting the Canvas (switching to 2D) releases the GL context on purpose,
  // which also fires "webglcontextlost". Only a loss while the scene is still
  // meant to be on screen is a real failure.
  const disposed = useRef(false)
  // With cacheComponents, Next keeps a route mounted but hidden after you leave
  // it, and runs effect cleanups. The Canvas's own render loop lives in a
  // separate React root that hiding doesn't reach, so pause it here and
  // resume when the Lab is shown again.
  const r3f = useRef<RootState | null>(null)
  useEffect(() => {
    disposed.current = false
    r3f.current?.setFrameloop('always')
    return () => {
      disposed.current = true
      r3f.current?.setFrameloop('never')
      document.body.style.cursor = '' // set by hovered objects; never leave it stuck
    }
  }, [])

  return (
    <Canvas
      className="lab-canvas"
      dpr={rich ? [1, 1.75] : [1, 1.25]}
      camera={{ position: OVERVIEW, fov: 45, near: 0.1, far: 200 }}
      gl={{ antialias: rich, powerPreference: 'high-performance' }}
      onCreated={(state) => {
        r3f.current = state
        if (disposed.current) state.setFrameloop('never') // hidden before it finished starting
        state.gl.domElement.addEventListener('webglcontextlost', (e) => {
          e.preventDefault()
          if (disposed.current || lab.get().mode !== '3d') return
          onFail('The graphics driver dropped the 3D view, so the Lab switched to 2D. Your progress is kept.')
        })
      }}
      onPointerMissed={() => setHovered(null)}
    >
      <LabEnvironment palette={palette} rich={rich} onDecline={() => setQuality('low')} />

      <Hub palette={palette} />
      {ZONES.map((z, i) => (
        <group key={z.id}>
          <Bridge index={i} color={z.color} palette={palette} lit={solvedKey[i] === '1'} />
          <Zone zone={z} index={i} palette={palette} rich={rich} />
        </group>
      ))}

      <CameraRig />
      <LabelProjector />
    </Canvas>
  )
}
