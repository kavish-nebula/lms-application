'use client'

import type { ReactNode } from 'react'
import type { AssetKind } from '@/lib/lab/data'

/**
 * Reusable lab props, built from primitives so nothing has to be downloaded.
 * Every asset sits on y = 0, fits in roughly a 1 × 1.2 × 1 box, and takes the
 * zone colour plus a glow level (0 resting · higher when hovered or found).
 */
export interface AssetProps {
  color: string
  glow: number
  /** neutral body colour for the current theme */
  body: string
}

/** Accent material: tinted and self-lit, so found objects read at a distance. */
export function Accent({ color, glow, opacity = 1 }: { color: string; glow: number; opacity?: number }) {
  return (
    <meshStandardMaterial
      color={color}
      emissive={color}
      emissiveIntensity={0.25 + glow}
      roughness={0.35}
      metalness={0.15}
      transparent={opacity < 1}
      opacity={opacity}
    />
  )
}

export function Body({ color, metal = 0.3 }: { color: string; metal?: number }) {
  return <meshStandardMaterial color={color} roughness={0.55} metalness={metal} />
}

const Rack = ({ color, glow, body }: AssetProps) => (
  <group>
    <mesh position={[0, 0.6, 0]}>
      <boxGeometry args={[0.7, 1.2, 0.5]} />
      <Body color={body} />
    </mesh>
    {[0.25, 0.5, 0.75, 1].map((y) => (
      <mesh key={y} position={[0, y, 0.26]}>
        <boxGeometry args={[0.56, 0.08, 0.02]} />
        <Accent color={color} glow={glow} />
      </mesh>
    ))}
  </group>
)

const Globe = ({ color, glow, body }: AssetProps) => (
  <group>
    <mesh position={[0, 0.08, 0]}>
      <cylinderGeometry args={[0.3, 0.38, 0.16, 24]} />
      <Body color={body} />
    </mesh>
    <mesh position={[0, 0.65, 0]}>
      <sphereGeometry args={[0.42, 24, 16]} />
      <Accent color={color} glow={glow} opacity={0.55} />
    </mesh>
    <mesh position={[0, 0.65, 0]}>
      <sphereGeometry args={[0.44, 12, 8]} />
      <meshBasicMaterial color={color} wireframe />
    </mesh>
    <mesh position={[0, 0.65, 0]} rotation={[0.4, 0, 0.3]}>
      <torusGeometry args={[0.56, 0.025, 8, 48]} />
      <Body color={body} metal={0.7} />
    </mesh>
  </group>
)

const Gauge = ({ color, glow, body }: AssetProps) => (
  <group>
    <mesh position={[0, 0.3, 0]}>
      <boxGeometry args={[0.5, 0.6, 0.35]} />
      <Body color={body} />
    </mesh>
    <mesh position={[0, 0.85, 0]} rotation={[Math.PI / 2, 0, 0]}>
      <cylinderGeometry args={[0.38, 0.38, 0.12, 32]} />
      <Body color={body} metal={0.6} />
    </mesh>
    <mesh position={[0, 0.85, 0.065]}>
      <circleGeometry args={[0.32, 32]} />
      <Accent color={color} glow={glow * 0.6} />
    </mesh>
    <mesh position={[0.08, 0.92, 0.08]} rotation={[0, 0, -0.8]}>
      <boxGeometry args={[0.04, 0.3, 0.02]} />
      <meshStandardMaterial color="#1c1320" />
    </mesh>
  </group>
)

const Blocks = ({ color, glow, body }: AssetProps) => (
  <group>
    <mesh position={[0, 0.2, 0]}>
      <boxGeometry args={[0.8, 0.4, 0.6]} />
      <Body color={body} />
    </mesh>
    <mesh position={[-0.08, 0.58, 0]}>
      <boxGeometry args={[0.56, 0.36, 0.5]} />
      <Accent color={color} glow={glow} />
    </mesh>
    <mesh position={[0.05, 0.9, 0]}>
      <boxGeometry args={[0.34, 0.28, 0.4]} />
      <Body color={body} />
    </mesh>
  </group>
)

const Prism = ({ color, glow, body }: AssetProps) => (
  <group>
    <mesh position={[0, 0.06, 0]}>
      <cylinderGeometry args={[0.4, 0.4, 0.12, 6]} />
      <Body color={body} />
    </mesh>
    <mesh position={[0, 0.62, 0]} rotation={[0, 0.5, 0]}>
      <cylinderGeometry args={[0.42, 0.42, 1, 3]} />
      <Accent color={color} glow={glow} opacity={0.75} />
    </mesh>
  </group>
)

const Lever = ({ color, glow, body }: AssetProps) => (
  <group>
    <mesh position={[0, 0.15, 0]}>
      <boxGeometry args={[0.7, 0.3, 0.5]} />
      <Body color={body} />
    </mesh>
    <mesh position={[0.12, 0.6, 0]} rotation={[0, 0, -0.5]}>
      <cylinderGeometry args={[0.04, 0.04, 0.8, 12]} />
      <Body color={body} metal={0.8} />
    </mesh>
    <mesh position={[0.32, 0.95, 0]}>
      <sphereGeometry args={[0.13, 20, 14]} />
      <Accent color={color} glow={glow} />
    </mesh>
  </group>
)

const Scope = ({ color, glow, body }: AssetProps) => (
  <group>
    {[0, 2.1, 4.2].map((a) => (
      <mesh key={a} position={[Math.sin(a) * 0.2, 0.3, Math.cos(a) * 0.2]} rotation={[Math.cos(a) * 0.35, 0, -Math.sin(a) * 0.35]}>
        <cylinderGeometry args={[0.025, 0.025, 0.66, 8]} />
        <Body color={body} metal={0.7} />
      </mesh>
    ))}
    <mesh position={[0, 0.8, 0]} rotation={[0.9, 0, 0]}>
      <cylinderGeometry args={[0.12, 0.17, 0.9, 20]} />
      <Body color={body} />
    </mesh>
    <mesh position={[0, 1.1, -0.27]} rotation={[0.9, 0, 0]}>
      <cylinderGeometry args={[0.13, 0.13, 0.04, 20]} />
      <Accent color={color} glow={glow} />
    </mesh>
  </group>
)

const Bars = ({ color, glow, body }: AssetProps) => (
  <group>
    <mesh position={[0, 0.04, 0]}>
      <boxGeometry args={[0.9, 0.08, 0.4]} />
      <Body color={body} />
    </mesh>
    {[
      [-0.28, 0.45],
      [0, 0.8],
      [0.28, 1.15],
    ].map(([x, h], i) => (
      <mesh key={i} position={[x, 0.08 + h / 2, 0]}>
        <boxGeometry args={[0.2, h, 0.24]} />
        {i === 2 ? <Accent color={color} glow={glow} /> : <Body color={body} />}
      </mesh>
    ))}
  </group>
)

const Funnel = ({ color, glow, body }: AssetProps) => (
  <group>
    <mesh position={[0, 0.25, 0]}>
      <cylinderGeometry args={[0.07, 0.07, 0.5, 12]} />
      <Body color={body} metal={0.7} />
    </mesh>
    <mesh position={[0, 0.78, 0]}>
      <cylinderGeometry args={[0.48, 0.08, 0.6, 28, 1, true]} />
      <meshStandardMaterial color={body} side={2} roughness={0.5} metalness={0.3} />
    </mesh>
    {[-0.15, 0.1, 0.22].map((x, i) => (
      <mesh key={i} position={[x, 0.95 + i * 0.05, (i - 1) * 0.12]}>
        <boxGeometry args={[0.1, 0.1, 0.1]} />
        <Accent color={color} glow={glow} />
      </mesh>
    ))}
  </group>
)

const Lattice = ({ color, glow }: AssetProps) => (
  <group position={[0, 0.65, 0]}>
    <mesh>
      <icosahedronGeometry args={[0.5, 1]} />
      <meshBasicMaterial color={color} wireframe />
    </mesh>
    <mesh>
      <icosahedronGeometry args={[0.22, 0]} />
      <Accent color={color} glow={glow + 0.3} />
    </mesh>
  </group>
)

const Scale = ({ color, glow, body }: AssetProps) => (
  <group>
    <mesh position={[0, 0.05, 0]}>
      <cylinderGeometry args={[0.25, 0.3, 0.1, 20]} />
      <Body color={body} />
    </mesh>
    <mesh position={[0, 0.55, 0]}>
      <cylinderGeometry args={[0.035, 0.035, 1, 10]} />
      <Body color={body} metal={0.8} />
    </mesh>
    <mesh position={[0, 1.02, 0]} rotation={[0, 0, 0.12]}>
      <boxGeometry args={[1, 0.04, 0.04]} />
      <Body color={body} metal={0.8} />
    </mesh>
    <mesh position={[-0.45, 0.82, 0]}>
      <cylinderGeometry args={[0.2, 0.14, 0.06, 20]} />
      <Accent color={color} glow={glow} />
    </mesh>
    <mesh position={[0.45, 0.94, 0]}>
      <cylinderGeometry args={[0.2, 0.14, 0.06, 20]} />
      <Body color={body} />
    </mesh>
  </group>
)

const Mirror = ({ color, glow, body }: AssetProps) => (
  <group>
    <mesh position={[0, 0.3, 0]}>
      <cylinderGeometry args={[0.04, 0.04, 0.6, 10]} />
      <Body color={body} metal={0.8} />
    </mesh>
    <group position={[0, 0.9, 0]} scale={[0.8, 1, 1]}>
      <mesh>
        <torusGeometry args={[0.4, 0.05, 10, 40]} />
        <Accent color={color} glow={glow} />
      </mesh>
      <mesh>
        <circleGeometry args={[0.38, 40]} />
        <meshStandardMaterial color="#cfd8da" metalness={1} roughness={0.08} side={2} />
      </mesh>
    </group>
  </group>
)

const Chair = ({ body, x, ry }: { body: string; x: number; ry: number }) => (
  <group position={[x, 0, 0]} rotation={[0, ry, 0]}>
    <mesh position={[0, 0.32, 0]}>
      <boxGeometry args={[0.32, 0.06, 0.32]} />
      <Body color={body} />
    </mesh>
    <mesh position={[0, 0.16, 0]}>
      <cylinderGeometry args={[0.03, 0.03, 0.32, 8]} />
      <Body color={body} metal={0.8} />
    </mesh>
    <mesh position={[0, 0.55, -0.15]}>
      <boxGeometry args={[0.32, 0.42, 0.05]} />
      <Body color={body} />
    </mesh>
  </group>
)

const Chairs = ({ color, glow, body }: AssetProps) => (
  <group>
    <Chair body={body} x={-0.38} ry={Math.PI / 2} />
    <Chair body={body} x={0.38} ry={-Math.PI / 2} />
    <mesh position={[0, 0.25, 0]}>
      <cylinderGeometry args={[0.14, 0.14, 0.5, 16]} />
      <Accent color={color} glow={glow} />
    </mesh>
  </group>
)

const Easel = ({ color, glow, body }: AssetProps) => (
  <group>
    {[-0.28, 0.28].map((x) => (
      <mesh key={x} position={[x, 0.55, 0]} rotation={[0, 0, x > 0 ? 0.12 : -0.12]}>
        <boxGeometry args={[0.05, 1.1, 0.05]} />
        <Body color={body} />
      </mesh>
    ))}
    <mesh position={[0, 0.5, -0.25]} rotation={[0.45, 0, 0]}>
      <boxGeometry args={[0.05, 1, 0.05]} />
      <Body color={body} />
    </mesh>
    <mesh position={[0, 0.8, 0.04]} rotation={[-0.08, 0, 0]}>
      <boxGeometry args={[0.7, 0.5, 0.03]} />
      <meshStandardMaterial color="#f4f0ec" roughness={0.9} />
    </mesh>
    {[0.92, 0.8, 0.68].map((y, i) => (
      <mesh key={y} position={[i === 1 ? 0.05 : -0.05, y, 0.065]} rotation={[-0.08, 0, 0]}>
        <boxGeometry args={[i === 1 ? 0.42 : 0.5, 0.05, 0.01]} />
        <Accent color={color} glow={glow} />
      </mesh>
    ))}
  </group>
)

const Compass = ({ color, glow, body }: AssetProps) => (
  <group position={[0, 0.5, 0]} rotation={[0.6, 0, 0]}>
    <mesh rotation={[Math.PI / 2, 0, 0]}>
      <cylinderGeometry args={[0.45, 0.45, 0.1, 36]} />
      <Body color={body} metal={0.6} />
    </mesh>
    <mesh position={[0, 0, 0.055]}>
      <circleGeometry args={[0.38, 36]} />
      <meshStandardMaterial color="#f4f0ec" roughness={0.8} />
    </mesh>
    <mesh position={[0, 0.14, 0.07]}>
      <coneGeometry args={[0.06, 0.28, 4]} />
      <Accent color={color} glow={glow} />
    </mesh>
    <mesh position={[0, -0.14, 0.07]} rotation={[0, 0, Math.PI]}>
      <coneGeometry args={[0.06, 0.28, 4]} />
      <Body color={body} />
    </mesh>
  </group>
)

const Crate = ({ color, glow, body }: AssetProps) => (
  <group>
    <mesh position={[0, 0.35, 0]}>
      <boxGeometry args={[0.7, 0.7, 0.7]} />
      <Body color={body} />
    </mesh>
    {[0.12, 0.58].map((y) => (
      <mesh key={y} position={[0, y, 0]}>
        <boxGeometry args={[0.72, 0.06, 0.72]} />
        <Accent color={color} glow={glow} />
      </mesh>
    ))}
  </group>
)

const ASSETS: Record<AssetKind, (p: AssetProps) => ReactNode> = {
  rack: Rack,
  globe: Globe,
  gauge: Gauge,
  blocks: Blocks,
  prism: Prism,
  lever: Lever,
  scope: Scope,
  bars: Bars,
  funnel: Funnel,
  lattice: Lattice,
  scale: Scale,
  mirror: Mirror,
  chairs: Chairs,
  easel: Easel,
  compass: Compass,
  crate: Crate,
}

export function Asset({ kind, ...p }: AssetProps & { kind: AssetKind }) {
  const A = ASSETS[kind]
  return <A {...p} />
}
