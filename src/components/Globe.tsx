import {Canvas} from '@react-three/fiber'
import { Stars } from '@react-three/drei'
import { toXYZ } from '@/lib/astro'
import { DEFAULT_DISTANCE } from '@/lib/view'
import { useWorld } from '@/lib/world'
import { Countries } from './Countries'
import { Earth } from './Earth'
import { Rig, type View } from './Rig'


const VIEW: View = { dir: toXYZ(35, -10), dist: DEFAULT_DISTANCE }


interface Props {
  now: Date
  distance: number
  onDistance: (distance: number) => void
  speed: number
  country: string | null
  onCountry: (id: string | null) => void
}

export default function Globe({ now, distance, onDistance, speed, country, onCountry }: Props) {
  const world = useWorld()
  return (
    <Canvas camera={{ position: toXYZ(35, -10, 3.4), fov: 45, near: 0.05, far: 200 }} dpr={[1, 2]}>
      <color attach="background" args={['#030405']} />
      <Stars radius={60} depth={30} count={2500} factor={2.5} saturation={0} fade speed={0} />
      <Earth now={now} land={world?.land ?? null} />
      {world && <Countries world={world} active={country} onActive={onCountry} />}
      <Rig view={VIEW} distance={distance} onDistance={onDistance} speed={speed} />
    </Canvas>
  )
}