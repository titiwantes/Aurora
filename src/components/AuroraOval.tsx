import { useEffect, useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import { AdditiveBlending, Color, Data3DTexture, DataTexture, LinearFilter, RedFormat, RepeatWrapping, ShaderMaterial } from 'three'
import { GRID_HEIGHT, GRID_WIDTH } from '@/lib/aurora'
import { AURORA_COLOR, AURORA_TOP_COLOR } from '@/lib/view'
import { auroraFrag, auroraVert } from './aurora-shader'

const LAYERS = 5
const BASE = 1.008
const HEIGHT = 0.05
const NOISE_SIZE = 32
const CAP = Math.PI / 3 // down to 30° latitude

function makeTexture(grid: Uint8Array): DataTexture {
  const texture = new DataTexture(grid, GRID_WIDTH, GRID_HEIGHT, RedFormat)
  texture.wrapS = RepeatWrapping
  texture.minFilter = texture.magFilter = LinearFilter
  texture.needsUpdate = true
  return texture
}

function makeNoise(): Data3DTexture {
  const values = Uint8Array.from({ length: NOISE_SIZE ** 3 }, () => Math.random() * 256)
  const texture = new Data3DTexture(values, NOISE_SIZE, NOISE_SIZE, NOISE_SIZE)
  texture.format = RedFormat
  texture.wrapS = texture.wrapT = texture.wrapR = RepeatWrapping
  texture.minFilter = texture.magFilter = LinearFilter
  texture.needsUpdate = true
  return texture
}

function makeLayers() {
  const shared = {
    uTime: { value: 0 },
    uColor: { value: new Color(AURORA_COLOR) },
    uTopColor: { value: new Color(AURORA_TOP_COLOR) },
    uNoise: { value: makeNoise() },
    uGrid: { value: null as DataTexture | null },
  }
  const materials = Array.from({ length: LAYERS }, (_, i) => new ShaderMaterial({
    vertexShader: auroraVert, fragmentShader: auroraFrag, uniforms: { ...shared, uLevel: { value: i / LAYERS } },
    transparent: true, depthWrite: false, blending: AdditiveBlending,
  }))
  return { shared, materials }
}

export function AuroraOval({ grid, still }: { grid: Uint8Array; still: boolean }) {
  const { shared, materials } = useMemo(makeLayers, [])
  useEffect(() => () => {
    materials.forEach((m) => m.dispose())
    shared.uNoise.value.dispose()
  }, [materials, shared])
  useEffect(() => {
    const texture = makeTexture(grid)
    shared.uGrid.value = texture
    return () => texture.dispose()
  }, [grid, shared])
  useFrame((_, dt) => { if (!still) shared.uTime.value += Math.min(dt, 0.1) })

  return materials.flatMap((material, i) => [0, Math.PI - CAP].map((start) => (
    <mesh key={`${i}-${start}`} material={material}>
      <sphereGeometry args={[BASE + (i / LAYERS) * HEIGHT, 96, 24, 0, 2 * Math.PI, start, CAP]} />
    </mesh>
  )))
}
