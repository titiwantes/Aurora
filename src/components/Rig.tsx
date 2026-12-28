import { useEffect, useRef } from 'react'
import { OrbitControls } from '@react-three/drei'
import { useFrame, useThree } from '@react-three/fiber'
import { Vector3 } from 'three'
import type { OrbitControls as Controls } from 'three-stdlib'

export interface View {
  dir: [number, number, number]
  dist: number
}

// Gestion de la rotation de la caméra

export function Rig({ view, autoRotate, maxDistance = 7 }: { view: View; autoRotate: boolean; maxDistance?: number }) {
  const { camera, size } = useThree()
  const ctl = useRef<Controls>(null)
  const goal = useRef<Vector3 | null>(null)

  
  // Reculer si l'ecran est etroit
  const dist = view.dist * Math.max(1, 1.12 / (size.width / size.height))
  useEffect(() => {
    goal.current = new Vector3(...view.dir).setLength(dist)
  }, [view, dist])
  useFrame((_, dt) => {
    if (!goal.current) return
    const len = camera.position.length()
    const k = 1 - Math.exp(-Math.min(dt, 0.1) * 4)
    
    // Direction et distance séparées, pour ne pas traverser le globe
    const dir = camera.position.clone().normalize().lerp(goal.current.clone().normalize(), k)
    camera.position.copy(dir).setLength(len + (goal.current.length() - len) * k)
    if (camera.position.distanceTo(goal.current) < 0.005 * dist) goal.current = null
    ctl.current?.update()
  })
  return <OrbitControls ref={ctl} enablePan={false} minDistance={1.35} maxDistance={maxDistance} rotateSpeed={0.5}
    autoRotate={autoRotate} autoRotateSpeed={0.35} onStart={() => { goal.current = null }} />
}
