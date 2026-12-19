'use client'

import { useRef } from 'react'
import { useFrame, type ThreeEvent } from '@react-three/fiber'
import type { Group } from 'three'
import type { LabObject } from '@/lib/lab/data'
import { discover, setHovered, useLabSelect } from '@/lib/lab/state'
import { REDUCE } from '@/lib/env'
import { Asset } from './assets'
import type { ScenePalette } from './palette'

/** Pointer travel (px) above which a press counts as a camera drag, not a click. */
export const DRAG_PX = 6

interface Props {
  obj: LabObject
  color: string
  position: [number, number, number]
  /** turns the object to face out of the zone, toward the arriving camera */
  facing: number
  palette: ScenePalette
}

/**
 * One discovery object: a pedestal, the floating asset, and a ring that lights
 * up once its clue is found. Hover highlights it (its name tag lives in
 * <LabLabels/>); a click
 * (not a drag) inspects it, which also flies the camera to its zone.
 */
export default function DiscoveryObject({ obj, color, position, facing, palette }: Props) {
  const float = useRef<Group>(null)
  const found = useLabSelect((s) => !!s.found[obj.id])
  const hovered = useLabSelect((s) => s.hovered === obj.id)
  const selected = useLabSelect((s) => s.selected === obj.id)
  const phase = useRef(position[0] * 1.7 + position[2])

  useFrame((state) => {
    const g = float.current
    if (!g) return
    const t = state.clock.elapsedTime
    const lift = hovered || selected ? 0.18 : 0
    const bob = REDUCE() ? 0 : Math.sin(t * 1.3 + phase.current) * 0.06
    g.position.y += (0.62 + lift + bob - g.position.y) * 0.12
    const target = hovered || selected ? 1.12 : 1
    g.scale.setScalar(g.scale.x + (target - g.scale.x) * 0.15)
    if (!REDUCE() && (hovered || selected)) g.rotation.y += 0.012
  })

  const over = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation()
    setHovered(obj.id)
    document.body.style.cursor = 'pointer'
  }
  const out = () => {
    setHovered(null)
    document.body.style.cursor = ''
  }
  const click = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation()
    if (e.delta > DRAG_PX) return
    discover(obj.id)
  }

  const glow = (found ? 0.6 : 0) + (hovered || selected ? 0.5 : 0)

  return (
    <group position={position} rotation={[0, facing, 0]}>
      {/* pedestal */}
      <mesh position={[0, 0.25, 0]}>
        <cylinderGeometry args={[0.5, 0.58, 0.5, 28]} />
        <meshStandardMaterial color={palette.hub} roughness={0.7} metalness={0.2} />
      </mesh>
      <mesh position={[0, 0.51, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.36, 0.48, 40]} />
        <meshBasicMaterial color={found ? color : palette.dim} toneMapped={false} />
      </mesh>

      <group ref={float} position={[0, 0.62, 0]} onPointerOver={over} onPointerOut={out} onClick={click}>
        <Asset kind={obj.kind} color={color} glow={glow} body={palette.body} />
        {/* a generous invisible hit box, so small assets are easy to tap */}
        <mesh position={[0, 0.55, 0]}>
          <boxGeometry args={[1.15, 1.4, 1.15]} />
          <meshBasicMaterial transparent opacity={0} depthWrite={false} />
        </mesh>
      </group>

    </group>
  )
}
