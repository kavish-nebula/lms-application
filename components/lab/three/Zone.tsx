'use client'

import { useRef } from 'react'
import { useFrame, type ThreeEvent } from '@react-three/fiber'
import { Sparkles } from '@react-three/drei'
import type { Mesh } from 'three'
import { PLATFORM_R, RING_RADIUS, beaconLocal, objectLocal, zonePosition, type LabZone } from '@/lib/lab/data'
import { focusZone, openPuzzle, setHovered, useLabSelect, zoneFound } from '@/lib/lab/state'
import { REDUCE } from '@/lib/env'
import DiscoveryObject, { DRAG_PX } from './DiscoveryObject'
import type { ScenePalette } from './palette'

interface Props {
  zone: LabZone
  index: number
  palette: ScenePalette
  rich: boolean
}

/**
 * A zone: platform with a coloured rim, three discovery objects, and a floating
 * beacon crystal. The beacon opens the zone's puzzle once all three clues are
 * found, and burns bright (with sparkles) when the puzzle is solved.
 */
export default function Zone({ zone, index, palette, rich }: Props) {
  const [x, , z] = zonePosition(index)
  const beacon = beaconLocal(index)
  const crystal = useRef<Mesh>(null)
  const n = useLabSelect((s) => zoneFound(s, zone.id))
  const solved = useLabSelect((s) => !!s.solved[zone.id])
  const focused = useLabSelect((s) => s.focus === zone.id)
  const beaconHover = useLabSelect((s) => s.hovered === `beacon:${zone.id}`)
  const ready = n === 3

  useFrame((state, dt) => {
    const c = crystal.current
    if (!c) return
    if (!REDUCE()) {
      c.rotation.y += dt * (solved ? 1.4 : ready ? 0.9 : 0.35)
      c.position.y = 3 + Math.sin(state.clock.elapsedTime * 1.1 + index) * 0.15
    }
    const s = beaconHover ? 1.2 : 1
    c.scale.setScalar(c.scale.x + (s - c.scale.x) * 0.15)
  })

  const platformClick = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation()
    if (e.delta > DRAG_PX) return
    focusZone(zone.id)
  }
  const beaconClick = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation()
    if (e.delta > DRAG_PX) return
    if (ready) openPuzzle(zone.id)
    else focusZone(zone.id)
  }

  const rimGlow = solved ? 1.6 : focused ? 1 : 0.45

  return (
    <group position={[x, 0, z]}>
      {/* platform */}
      <mesh position={[0, 0.15, 0]} onClick={platformClick}>
        <cylinderGeometry args={[PLATFORM_R, PLATFORM_R + 0.2, 0.3, 48]} />
        <meshStandardMaterial color={palette.hub} roughness={0.8} metalness={0.1} />
      </mesh>
      <mesh position={[0, 0.31, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[PLATFORM_R - 0.18, PLATFORM_R - 0.04, 64]} />
        <meshStandardMaterial color={zone.color} emissive={zone.color} emissiveIntensity={rimGlow} toneMapped={false} />
      </mesh>

      {zone.objects.map((o, i) => {
        const { pos, facing } = objectLocal(index, i)
        return <DiscoveryObject key={o.id} obj={o} color={zone.color} position={pos} facing={facing} palette={palette} />
      })}

      {/* beacon: shows progress, opens the puzzle */}
      <group position={beacon}>
        <mesh position={[0, 1.2, 0]}>
          <cylinderGeometry args={[0.05, 0.05, 1.8, 8]} />
          <meshStandardMaterial color={palette.dim} />
        </mesh>
        <mesh
          ref={crystal}
          position={[0, 3, 0]}
          onClick={beaconClick}
          onPointerOver={(e) => {
            e.stopPropagation()
            setHovered(`beacon:${zone.id}`)
            document.body.style.cursor = 'pointer'
          }}
          onPointerOut={() => {
            setHovered(null)
            document.body.style.cursor = ''
          }}
        >
          <octahedronGeometry args={[0.5, 0]} />
          <meshStandardMaterial
            color={solved || ready ? zone.color : palette.dim}
            emissive={zone.color}
            emissiveIntensity={solved ? 2.2 : ready ? 1.1 : 0.15 + n * 0.2}
            roughness={0.25}
            metalness={0.3}
            toneMapped={!solved}
          />
        </mesh>
        {rich && solved ? <Sparkles position={[0, 3, 0]} count={24} scale={[2.4, 2.4, 2.4]} size={3} speed={REDUCE() ? 0 : 0.4} color={zone.color} /> : null}
      </group>

      {rich ? <pointLight position={[0, 3, 0]} color={zone.color} intensity={solved ? 22 : 8} distance={9} decay={2} /> : null}

    </group>
  )
}

/** Glowing walkway from the hub to a zone. */
export function Bridge({ index, color, palette, lit }: { index: number; color: string; palette: ScenePalette; lit: boolean }) {
  const [x, , z] = zonePosition(index)
  const a = Math.atan2(x, z)
  const from = 3.3
  const to = RING_RADIUS - PLATFORM_R
  const len = to - from
  const mid = from + len / 2
  return (
    <group rotation={[0, a, 0]}>
      <mesh position={[0, 0.04, mid]}>
        <boxGeometry args={[1.1, 0.08, len]} />
        <meshStandardMaterial color={palette.hub} roughness={0.85} />
      </mesh>
      <mesh position={[0, 0.09, mid]}>
        <boxGeometry args={[0.12, 0.02, len]} />
        <meshBasicMaterial color={lit ? color : palette.dim} toneMapped={false} />
      </mesh>
    </group>
  )
}
