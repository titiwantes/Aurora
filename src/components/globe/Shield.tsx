import { useEffect, useMemo, useRef } from 'react'
import { AdditiveBlending, Color, DoubleSide, ShaderMaterial } from 'three'
import { shieldFrag, shieldVert } from '@/components/shaders/shield'

export function Shield({ nose }: { nose: number }) {
  const uniforms = useMemo(() => ({ uNose: { value: 2 }, uColor: { value: new Color('#6a7dff') } }), [])
  const material = useRef<ShaderMaterial>(null)
  useEffect(() => { material.current!.uniforms.uNose.value = nose }, [nose])
  return (
    <mesh frustumCulled={false}>
      <planeGeometry args={[1, 1, 96, 64]} />
      <shaderMaterial ref={material} vertexShader={shieldVert} fragmentShader={shieldFrag} uniforms={uniforms}
        transparent depthWrite={false} side={DoubleSide} blending={AdditiveBlending} />
    </mesh>
  )
}
