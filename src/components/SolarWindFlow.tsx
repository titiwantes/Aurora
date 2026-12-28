import { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { AdditiveBlending, BufferGeometry, Color, Group, ShaderMaterial, Vector3 } from 'three'
import { subsolarPoint, toXYZ } from '@/lib/astro'
import { standoff, type SolarWind } from '@/lib/solar-wind'
import { Shield } from './Shield'
import { windFrag, windVert } from './solar-wind-shader'

const MAX_STREAKS = 10000
const MIN_STREAKS = 600
const STREAKS_PER_DENSITY = 700
const RADIUS = 4
const SUNWARD = new Vector3(1, 0, 0)
const CALM = new Color('#6DC3BB')
const STORM = new Color('#ff5a1f')

function makeSeeds() {
  const seeds = new Float32Array(MAX_STREAKS * 6)
  const tails = new Float32Array(MAX_STREAKS * 2)
  for (let i = 0; i < MAX_STREAKS; i++) {
    const seed = [RADIUS * Math.random(), Math.random() * 2 * Math.PI, Math.random()]
    seeds.set([...seed, ...seed], i * 6)
    tails[i * 2 + 1] = 1
  }
  return { seeds, tails }
}

export function SolarWindFlow({ now, wind }: { now: Date; wind: SolarWind }) {
  const { seeds, tails } = useMemo(makeSeeds, [])
  const uniforms = useMemo(() => ({
    uTravel: { value: 0 }, uNose: { value: 2 }, uStreak: { value: 0.25 }, uColor: { value: CALM.clone() },
  }), [])
  // Schematic scale: 10 Earth radii drawn at 1.9
  const nose = 1 + standoff(wind) * 0.09
  const group = useRef<Group>(null)
  const geometry = useRef<BufferGeometry>(null)
  const material = useRef<ShaderMaterial>(null)
  const still = useMemo(() => matchMedia('(prefers-reduced-motion: reduce)').matches, [])

  useEffect(() => {
    const sun = subsolarPoint(now)
    group.current?.quaternion.setFromUnitVectors(SUNWARD, new Vector3(...toXYZ(sun.lat, sun.lon)))
  }, [now])

  useEffect(() => {
    const u = material.current!.uniforms
    u.uNose.value = nose
    u.uStreak.value = wind.speed / 1600
    u.uColor.value.lerpColors(CALM, STORM, Math.min(1, Math.max(0, -wind.bz / 10)))
    const streaks = Math.min(MAX_STREAKS, Math.max(MIN_STREAKS, Math.round(wind.density * STREAKS_PER_DENSITY)))
    geometry.current!.setDrawRange(0, streaks * 2)
  }, [wind, nose])

  useFrame((_, dt) => {
    if (!still) material.current!.uniforms.uTravel.value += (wind.speed / 400) * Math.min(dt, 0.1)
  })

  return (
    <group ref={group}>
      <Shield nose={nose} />
      <lineSegments frustumCulled={false}>
        <bufferGeometry ref={geometry}>
          <bufferAttribute attach="attributes-position" args={[seeds, 3]} />
          <bufferAttribute attach="attributes-aSeed" args={[seeds, 3]} />
          <bufferAttribute attach="attributes-aTail" args={[tails, 1]} />
        </bufferGeometry>
        <shaderMaterial ref={material} vertexShader={windVert} fragmentShader={windFrag} uniforms={uniforms}
          transparent depthWrite={false} blending={AdditiveBlending} />
      </lineSegments>
    </group>
  )
}
