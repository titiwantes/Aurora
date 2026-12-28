import {Canvas} from '@react-three/fiber'
import { Stars } from '@react-three/drei'
import { toXYZ } from '@/lib/astro'
import type { SolarWind } from '@/lib/solar-wind'
import { useWorld } from '@/lib/world'
import { Countries } from './Countries'
import { Earth } from './Earth'
import { Rig, type View } from './Rig'
import { SolarWindFlow } from './SolarWindFlow'


interface Props {
  now: Date
  view: View
  distance: number
  onDistance: (distance: number) => void
  wind: SolarWind | null
  country: string | null
  onCountry: (id: string | null) => void
}

export default function Globe({ now, view, distance, onDistance, wind, country, onCountry }: Props) {
  const world = useWorld()
  return (
    <Canvas camera={{ position: toXYZ(35, -10, 3.4), fov: 45, near: 0.05, far: 200 }} dpr={[1, 2]}>
      <color attach="background" args={['#030405']} />
      <Stars radius={60} depth={30} count={2500} factor={2.5} saturation={0} fade speed={0} />
      <Earth now={now} land={world?.land ?? null} />
      {world && <Countries world={world} active={country} onActive={onCountry} />}
      {wind && <SolarWindFlow now={now} wind={wind} />}
      <Rig view={view} distance={distance} onDistance={onDistance} />
    </Canvas>
  )
}