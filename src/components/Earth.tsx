import { useEffect, useMemo, useRef } from 'react'
import { ShaderMaterial, Vector3 } from 'three'
import { subsolarPoint, toXYZ } from '@/lib/astro'
import { earthFrag, earthVert } from './earth-shader'

export function Earth({ now }: { now: Date }) {
  const uniforms = useMemo(() => ({ uSun: { value: new Vector3(1, 0, 0) } }), [])
  const mat = useRef<ShaderMaterial>(null)
  useEffect(() => {
    const s = subsolarPoint(now)
    mat.current?.uniforms.uSun.value.set(...toXYZ(s.lat, s.lon))
  }, [now])
  return (
    <group>
      <mesh>
        <sphereGeometry args={[1, 128, 96]} />
        <shaderMaterial ref={mat} vertexShader={earthVert} fragmentShader={earthFrag} uniforms={uniforms} />
      </mesh>
    </group>
  )
}
