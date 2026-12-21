'use client'

import { useRef } from 'react'
import { useFrame, type ThreeEvent } from '@react-three/fiber'
import type { Group } from 'three'
import { ZONES } from '@/lib/lab/data'
import { focusZone, useLabSelect } from '@/lib/lab/state'
import { REDUCE } from '@/lib/env'
import { DRAG_PX } from './DiscoveryObject'
import type { ScenePalette } from './palette'

const SEG = (Math.PI * 2) / ZONES.length
const GAP = 0.12

/**
 * The hub at the centre of the Lab. Its ring has one segment per zone, lit in
 * the zone's colour once solved; the core spins faster as the Lab fills up.
 * Clicking it returns to the overview.
 */
export default function Hub({ palette }: { palette: ScenePalette }) {
  const core = useRef<Group>(null)
  const solvedKey = useLabSelect((s) => ZONES.map((z) => (s.solved[z.id] ? 1 : 0)).join(''))
  const solved = solvedKey.split('').map((c) => c === '1')
  const count = solved.filter(Boolean).length
  const all = count === ZONES.length

  useFrame((_, dt) => {
    if (!core.current || REDUCE()) return
    core.current.rotation.y += dt * (0.3 + count * 0.25)
    core.current.rotation.x += dt * 0.15
  })

  const click = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation()
    if (e.delta > DRAG_PX) return
    focusZone(null)
  }

  return (
    <group>
      <mesh position={[0, 0.2, 0]} onClick={click}>
        <cylinderGeometry args={[3, 3.3, 0.4, 64]} />
        <meshStandardMaterial color={palette.hub} roughness={0.75} metalness={0.15} />
      </mesh>
      <mesh position={[0, 0.9, 0]}>
        <cylinderGeometry args={[0.7, 1, 1, 32]} />
        <meshStandardMaterial color={palette.hub} roughness={0.6} metalness={0.3} />
      </mesh>

      {ZONES.map((z, i) => {
        // segment i is centred on zone i's angle (see zonePosition)
        const theta = i * SEG - Math.PI / 2
        return (
          <mesh key={z.id} position={[0, 0.42, 0]} rotation={[-Math.PI / 2, 0, theta - (SEG - GAP) / 2]}>
            <torusGeometry args={[2.55, 0.09, 8, 32, SEG - GAP]} />
            <meshStandardMaterial
              color={solved[i] ? z.color : palette.dim}
              emissive={z.color}
              emissiveIntensity={solved[i] ? 2 : 0.05}
              toneMapped={!solved[i]}
            />
          </mesh>
        )
      })}

      <group ref={core} position={[0, 2.6, 0]} onClick={click}>
        <mesh>
          <icosahedronGeometry args={[0.85, 0]} />
          <meshStandardMaterial
            color={all ? '#bdd1cf' : palette.body}
            emissive="#bdd1cf"
            emissiveIntensity={0.1 + count * 0.25}
            roughness={0.3}
            metalness={0.5}
            flatShading
          />
        </mesh>
        <mesh scale={1.25}>
          <icosahedronGeometry args={[0.85, 1]} />
          <meshBasicMaterial color="#5fa7b4" wireframe transparent opacity={0.35} />
        </mesh>
      </group>
      <pointLight position={[0, 4, 0]} color="#bdd1cf" intensity={6 + count * 4} distance={14} decay={2} />
    </group>
  )
}
