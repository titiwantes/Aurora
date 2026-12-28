import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { AdditiveBlending, Color, ShaderMaterial, Vector3 } from 'three'
import { toXYZ } from '@/lib/astro'
import { sampleFootpoints } from '@/lib/aurora'
import { PARTICLE_COLOR } from '@/lib/view'
import { rainFrag, rainVert } from './aurora-shader'

const MAX_STREAKS = 6000
const MIN_STREAKS = 400
const STREAKS_PER_GW = 30
const DEFAULT_POWER = 40
const FALL_RATE = 0.35
const GEOMAGNETIC_POLE = toXYZ(80.8, -72.8)

export function ParticleRain({ grid, power, still }: { grid: Uint8Array; power: number | null; still: boolean }) {
  const count = Math.round(Math.min(MAX_STREAKS, Math.max(MIN_STREAKS, (power ?? DEFAULT_POWER) * STREAKS_PER_GW)))
  const { feet, phases, tails } = useMemo(() => {
    const points = sampleFootpoints(grid, count)
    const feet = new Float32Array(count * 6)
    const phases = new Float32Array(count * 2)
    const tails = new Float32Array(count * 2)
    for (let i = 0; i < count; i++) {
      const foot = points.subarray(i * 3, i * 3 + 3)
      feet.set(foot, i * 6)
      feet.set(foot, i * 6 + 3)
      phases[i * 2] = phases[i * 2 + 1] = Math.random()
      tails[i * 2 + 1] = 1
    }
    return { feet, phases, tails }
  }, [grid, count])
  const uniforms = useMemo(() => ({
    uTime: { value: 0 }, uPole: { value: new Vector3(...GEOMAGNETIC_POLE) }, uColor: { value: new Color(PARTICLE_COLOR) },
  }), [])
  const material = useRef<ShaderMaterial>(null)
  useFrame((_, dt) => { if (!still) material.current!.uniforms.uTime.value += FALL_RATE * Math.min(dt, 0.1) })

  if (!grid.some(Boolean)) return null
  return (
    <lineSegments key={count} frustumCulled={false}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[feet, 3]} />
        <bufferAttribute attach="attributes-aPhase" args={[phases, 1]} />
        <bufferAttribute attach="attributes-aTail" args={[tails, 1]} />
      </bufferGeometry>
      <shaderMaterial ref={material} vertexShader={rainVert} fragmentShader={rainFrag} uniforms={uniforms}
        transparent depthWrite={false} blending={AdditiveBlending} />
    </lineSegments>
  )
}
