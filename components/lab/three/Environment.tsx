'use client'

import { Grid, PerformanceMonitor, Stars } from '@react-three/drei'
import { REDUCE } from '@/lib/env'
import type { ScenePalette } from './palette'

/**
 * The world the Discovery Lab's 3D scene stands in: background, fog, lights,
 * floor, grid and stars, following the app
 * theme. `onDecline` fires when frames drop, so the scene can step quality down.
 */
export default function LabEnvironment({ palette, rich, onDecline }: { palette: ScenePalette; rich: boolean; onDecline: () => void }) {
  return (
    <>
      <color attach="background" args={[palette.bg]} />
      <fog attach="fog" args={[palette.bg, 60, 150]} />
      {/* steps quality down (pixel ratio, lights, sparkles) if frames drop */}
      <PerformanceMonitor onDecline={onDecline} onFallback={onDecline} flipflops={2} />

      <ambientLight intensity={palette.ambient} />
      <hemisphereLight args={['#bdd1cf', palette.floor, 0.6]} />
      <directionalLight position={[8, 18, 10]} intensity={palette.sun} />

      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, 0]} onClick={(e) => e.stopPropagation()}>
        <circleGeometry args={[26, 64]} />
        <meshStandardMaterial color={palette.floor} roughness={0.95} />
      </mesh>
      <Grid
        position={[0, 0.005, 0]}
        args={[52, 52]}
        cellSize={1}
        cellThickness={0.6}
        cellColor={palette.grid}
        sectionSize={5}
        sectionThickness={1}
        sectionColor={palette.gridSection}
        fadeDistance={42}
        fadeStrength={1.5}
      />
      {palette.stars ? <Stars radius={80} depth={40} count={rich ? 2200 : 700} factor={3.2} fade speed={REDUCE() ? 0 : 0.6} /> : null}
    </>
  )
}
