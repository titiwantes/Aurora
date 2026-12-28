import { useEffect, useRef } from 'react'
import { OrbitControls } from '@react-three/drei'
import { useFrame, useThree } from '@react-three/fiber'
import { Vector3 } from 'three'
import type { OrbitControls as Controls } from 'three-stdlib'
import { MAX_DISTANCE, MIN_DISTANCE } from '@/lib/view'

export interface View {
  dir: [number, number, number]
  dist: number
}

interface Props {
  view: View
  distance: number
  onDistance: (distance: number) => void
  speed: number // deg/s
}

export function Rig({ view, distance, onDistance, speed }: Props) {
  const { camera, size } = useThree()
  const ctl = useRef<Controls>(null)
  const goalDir = useRef<Vector3 | null>(null)
  const goalDist = useRef<number | null>(null)
  // Last distance sent to the UI
  const reported = useRef(distance)

  const report = (d: number) => {
    reported.current = d
    onDistance(d)
  }

  // Step back on narrow screens
  const dist = Math.min(MAX_DISTANCE, view.dist * Math.max(1, 1.12 / (size.width / size.height)))
  useEffect(() => {
    goalDir.current = new Vector3(...view.dir).normalize()
    goalDist.current = dist
    report(dist)
  }, [view, dist])

  useEffect(() => {
    if (distance === reported.current) return
    reported.current = distance
    goalDist.current = distance
  }, [distance])

  useFrame((_, dt) => {
    const controls = ctl.current
    if (!controls) return
    const k = 1 - Math.exp(-Math.min(dt, 0.1) * 4)
    const len = camera.position.length()

    // Direction and distance eased separately to avoid crossing the globe
    if (goalDir.current) {
      const dir = camera.position.clone().normalize().lerp(goalDir.current, k).normalize()
      if (dir.distanceTo(goalDir.current) < 0.005) goalDir.current = null
      camera.position.copy(dir).setLength(len)
      controls.autoRotateSpeed = 0
      controls.update()
    }
    if (goalDist.current !== null) {
      const next = len + (goalDist.current - len) * k
      const done = Math.abs(next - goalDist.current) < 0.002
      camera.position.setLength(done ? goalDist.current : next)
      if (done) goalDist.current = null
    } else if (Math.abs(len - reported.current) > 0.005) {
      report(len)
    }

    // OrbitControls turns 0.1° × autoRotateSpeed per frame
    controls.autoRotateSpeed = goalDir.current ? 0 : speed * Math.min(dt, 0.1) * 10
  })

  return <OrbitControls ref={ctl} enablePan={false} minDistance={MIN_DISTANCE} maxDistance={MAX_DISTANCE} rotateSpeed={0.5}
    autoRotate={speed !== 0} onStart={() => { goalDir.current = null; goalDist.current = null }} />
}
