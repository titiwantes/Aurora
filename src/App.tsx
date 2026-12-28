import { useState } from 'react'
import { Controls } from '@/components/Controls'
import { CountryWindow } from '@/components/CountryWindow'
import Globe from '@/components/Globe'
import { SolarWindWindow } from '@/components/SolarWindWindow'
import type { View } from '@/components/Rig'
import { subsolarPoint, toXYZ } from '@/lib/astro'
import { useSolarWind } from '@/lib/solar-wind'
import {useNow} from '@/lib/use-now'
import { DEFAULT_DISTANCE, SHIELD_DISTANCE } from '@/lib/view'

const START: View = { dir: toXYZ(35, -10), dist: DEFAULT_DISTANCE }

export default function App() {
  const now = useNow()
  const { wind, failed } = useSolarWind()
  const [view, setView] = useState(START)
  const [distance, setDistance] = useState(DEFAULT_DISTANCE)
  const [country, setCountry] = useState<string | null>(null)
  // Side view, Sun on the left
  const showShield = () =>
    setView({ dir: toXYZ(15, subsolarPoint(new Date()).lon + 90), dist: SHIELD_DISTANCE })
  return (
    <main className="relative h-dvh overflow-hidden">
      <Globe now={now} view={view} distance={distance} onDistance={setDistance}
        wind={wind} country={country} onCountry={setCountry} />
      <h1 className="pointer-events-none absolute top-0 left-0 p-4 text-xl lg:p-5"
        style={{ color: 'var(--color-green)', textShadow: 'var(--text-glow-green)' }}>AURORA</h1>
      <CountryWindow id={country} />
      <SolarWindWindow wind={wind} failed={failed} />
      <Controls distance={distance} onDistance={setDistance} onShield={showShield} />
    </main>
  )
}
