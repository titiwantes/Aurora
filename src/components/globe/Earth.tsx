import { useEffect, useMemo, useRef } from 'react'
import { AdditiveBlending, BackSide, ShaderMaterial, Vector3, type Texture } from 'three'
import { subsolarPoint, toXYZ } from '@/lib/astro'
import { earthFrag, earthVert, haloFrag } from '@/components/shaders/earth'

export function Earth({ now, land }: { now: Date; land: Texture | null }) {
  const uniforms = useMemo(() => ({ uSun: { value: new Vector3(1, 0, 0) }, uLand: { value: null as Texture | null } }), [])
  const mat = useRef<ShaderMaterial>(null)
  const halo = useRef<ShaderMaterial>(null)
  useEffect(() => {
    const s = subsolarPoint(now)
    for (const m of [mat, halo]) m.current?.uniforms.uSun.value.set(...toXYZ(s.lat, s.lon))
  }, [now])
  useEffect(() => {
    if (mat.current) mat.current.uniforms.uLand.value = land
  }, [land])
  return (
    <group>
      <mesh>
        <sphereGeometry args={[1, 128, 96]} />
        <shaderMaterial ref={mat} vertexShader={earthVert} fragmentShader={earthFrag} uniforms={uniforms} />
      </mesh>
      <mesh>
        <sphereGeometry args={[1.12, 96, 64]} />
        <shaderMaterial ref={halo} vertexShader={earthVert} fragmentShader={haloFrag} uniforms={uniforms}
          transparent depthWrite={false} side={BackSide} blending={AdditiveBlending} />
      </mesh>
    </group>
  )
}
