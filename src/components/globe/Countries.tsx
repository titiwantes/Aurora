import { useEffect, useMemo, useRef } from 'react'
import { Line } from '@react-three/drei'
import { useFrame, useThree } from '@react-three/fiber'
import { Sphere, Vector2, Vector3 } from 'three'
import { toLatLon } from '@/lib/astro'
import type { World } from '@/lib/world'

const GLOBE = new Sphere(new Vector3(), 1)
const PICK_INTERVAL = 0.1

function Lines({ points, color, opacity }: { points: Float32Array; color: string; opacity: number }) {
  return (
    <lineSegments>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[points, 3]} />
      </bufferGeometry>
      <lineBasicMaterial color={color} transparent opacity={opacity} />
    </lineSegments>
  )
}

interface Props {
  world: World
  active: string | null
  onActive: (id: string | null) => void
}

export function Countries({ world, active, onActive }: Props) {
  const canvas = useThree((s) => s.gl.domElement)
  const pointer = useRef<Vector2 | null>(null)
  const elapsed = useRef(0)
  const hit = useRef(new Vector3())
  const outline = useMemo(() => (active ? world.outline(active) : []), [world, active])

  useEffect(() => {
    const move = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect()
      pointer.current = new Vector2(((e.clientX - r.left) / r.width) * 2 - 1, 1 - ((e.clientY - r.top) / r.height) * 2)
    }

    const leave = (e: PointerEvent) => { if (e.pointerType !== 'touch') pointer.current = null }
    canvas.addEventListener('pointermove', move)
    canvas.addEventListener('pointerdown', move)
    canvas.addEventListener('pointerleave', leave)
    return () => {
      canvas.removeEventListener('pointermove', move)
      canvas.removeEventListener('pointerdown', move)
      canvas.removeEventListener('pointerleave', leave)
    }
  }, [canvas])

  useFrame(({ raycaster, camera }, dt) => {
    elapsed.current += dt
    if (elapsed.current < PICK_INTERVAL) return
    elapsed.current = 0
    let id: string | null = null
    if (pointer.current) {
      raycaster.setFromCamera(pointer.current, camera)
      const p = raycaster.ray.intersectSphere(GLOBE, hit.current)
      if (p) {
        const { lat, lon } = toLatLon(p.x, p.y, p.z)
        id = world.countryAt(lat, lon)
      }
    }
    if (id !== active) onActive(id)
  })

  return (
    <group>
      <Lines points={world.coasts} color="#a9c8ff" opacity={0.55} />
      <Lines points={world.borders} color="#a9c8ff" opacity={0.18} />
      {active && outline.length > 0 && <Line key={active} points={outline} segments color="#f4f7ff" lineWidth={2} />}
    </group>
  )
}
