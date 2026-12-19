'use client'

import { useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import { Vector3 } from 'three'
import { anchorOf, labelEls } from '@/lib/lab/labels'

/**
 * Pins the DOM labels from <LabLabels/> to their anchors in the world: one
 * projection per label per frame, written straight to style (no re-render).
 * Labels shrink with distance and hide when they fall behind the camera.
 */
export default function LabelProjector() {
  const v = useMemo(() => new Vector3(), [])
  useFrame(({ camera, size }) => {
    labelEls.forEach((el) => {
      const p = el.dataset.anchor ? anchorOf(el.dataset.anchor) : null
      if (!p) {
        el.style.visibility = 'hidden'
        return
      }
      v.set(p[0], p[1], p[2])
      const dist = camera.position.distanceTo(v)
      v.project(camera)
      if (v.z > 1 || Math.abs(v.x) > 1.3 || Math.abs(v.y) > 1.3) {
        el.style.visibility = 'hidden'
        return
      }
      const x = (v.x * 0.5 + 0.5) * size.width
      const y = (-v.y * 0.5 + 0.5) * size.height
      const s = Math.min(1.1, Math.max(0.55, 17 / dist))
      el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) scale(${s.toFixed(3)}) translate(-50%, -100%)`
      el.style.zIndex = String(Math.round((1 - v.z) * 10000))
      el.style.visibility = 'visible'
    })
  })
  return null
}
