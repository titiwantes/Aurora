import {Canvas} from '@react-three/fiber'
import { Stars } from '@react-three/drei'
import { toXYZ } from '@/lib/astro'
import type { Aurora } from '@/lib/aurora'
import { drawnNose, type SolarWind } from '@/lib/solar-wind'
import { useNow } from '@/lib/use-now'
import { useWorld } from '@/lib/world'
import { AuroraOval } from './AuroraOval'
import { Countries } from './Countries'
import { Earth } from './Earth'
import { FieldLines } from './FieldLines'
import { ParticleRain } from './ParticleRain'
import { Rig, type View } from './Rig'
import { SolarWindFlow } from './SolarWindFlow'

interface Props {
  view: View
  distance: number
  onDistance: (distance: number) => void
  wind: SolarWind | null
  aurora: Aurora | null
  country: string | null
  onCountry: (id: string | null) => void
}

export default function Globe({ view, distance, onDistance, wind, aurora, country, onCountry }: Props) {
  const now = useNow()
  const world = useWorld()
  return (
    <Canvas camera={{ position: toXYZ(35, -10, 3.4), fov: 45, near: 0.05, far: 200 }} dpr={[1, 2]}>
      <color attach="background" args={['#02030a']} />
      <Stars radius={60} depth={30} count={2500} factor={2.5} saturation={0} fade speed={0} />
      <Earth now={now} land={world?.land ?? null} />
      {world && <Countries world={world} active={country} onActive={onCountry} />}
      {aurora && <AuroraOval grid={aurora.grid} />}
      {aurora && <ParticleRain grid={aurora.grid} power={aurora.power} />}
      {wind && <FieldLines now={now} nose={drawnNose(wind)} />}
      {wind && <SolarWindFlow now={now} wind={wind} />}
      <Rig view={view} distance={distance} onDistance={onDistance} />
    </Canvas>
  )
}