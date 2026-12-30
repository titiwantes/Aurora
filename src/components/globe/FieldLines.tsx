import { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { AdditiveBlending, Color, ShaderMaterial, Vector3 } from 'three'
import { GEOMAGNETIC_POLE, subsolarPoint, toXYZ } from '@/lib/astro'
import { FIELD_COLOR, STILL } from '@/lib/view'
import { fieldFrag, fieldVert } from '@/components/shaders/field'


const SHELLS = [1.4, 1.9, 2.8, 4.5, 7]
const MERIDIANS = 16
const STEPS = 96
const PULSE_RATE = 0.15


function makeLines() {
  const axis = new Vector3(...GEOMAGNETIC_POLE)
  const east = new Vector3(0, 1, 0).cross(axis).normalize()
  const north = axis.clone().cross(east)
  const points: number[] = []
  const along: number[] = []
  for (const shell of SHELLS) {
    const foot = Math.asin(Math.sqrt(1 / shell))
    for (let m = 0; m < MERIDIANS; m++) {
      const lon = (m / MERIDIANS) * 2 * Math.PI
      const out = east.clone().multiplyScalar(Math.cos(lon)).addScaledVector(north, Math.sin(lon))
      const add = (step: number) => {
        const t = step / STEPS
        const colat = Math.PI - foot - t * (Math.PI - 2 * foot)
        const r = shell * Math.sin(colat) ** 2
        points.push(...axis.clone().multiplyScalar(r * Math.cos(colat)).addScaledVector(out, r * Math.sin(colat)).toArray())
        along.push(t)
      }
      for (let i = 0; i < STEPS; i++) {
        add(i)
        add(i + 1)
      }
    }
  }
  return { points: new Float32Array(points), along: new Float32Array(along) }
}

export function FieldLines({ now, nose }: { now: Date; nose: number }) {
  const { points, along } = useMemo(makeLines, [])
  const uniforms = useMemo(() => ({
    uNose: { value: 2 }, uSun: { value: new Vector3(1, 0, 0) }, uTime: { value: 0 }, uColor: { value: new Color(FIELD_COLOR) },
  }), [])
  const material = useRef<ShaderMaterial>(null)

  useEffect(() => {
    const sun = subsolarPoint(now)
    material.current!.uniforms.uSun.value.set(...toXYZ(sun.lat, sun.lon))
  }, [now])
  useEffect(() => { material.current!.uniforms.uNose.value = nose }, [nose])
  useFrame((_, dt) => { if (!STILL) material.current!.uniforms.uTime.value += PULSE_RATE * Math.min(dt, 0.1) })

  return (
    <lineSegments frustumCulled={false}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[points, 3]} />
        <bufferAttribute attach="attributes-aAlong" args={[along, 1]} />
      </bufferGeometry>
      <shaderMaterial ref={material} vertexShader={fieldVert} fragmentShader={fieldFrag} uniforms={uniforms}
        transparent depthWrite={false} blending={AdditiveBlending} />
    </lineSegments>
  )
}
