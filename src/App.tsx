import { useState } from 'react'
import { AlertsWindow } from '@/components/windows/AlertsWindow'
import { AuroraWindow } from '@/components/windows/AuroraWindow'
import { Controls } from '@/components/windows/Controls'
import { CountryWindow } from '@/components/windows/CountryWindow'
import Globe from '@/components/globe/Globe'
import { KpWindow } from '@/components/windows/KpWindow'
import { MagneticWindow } from '@/components/windows/MagneticWindow'
import { ShieldWindow } from '@/components/windows/ShieldWindow'
import { SolarWindWindow } from '@/components/windows/SolarWindWindow'
import type { View } from '@/components/globe/Rig'
import { subsolarPoint, toXYZ } from '@/lib/astro'
import { loadActivity } from '@/lib/activity'
import { loadAurora } from '@/lib/aurora'
import { loadSolarWind } from '@/lib/solar-wind'
import { useLive } from '@/lib/use-live'
import { DEFAULT_DISTANCE, SHIELD_DISTANCE } from '@/lib/view'

const START: View = { dir: toXYZ(35, -10), dist: DEFAULT_DISTANCE }

export default function App() {
  const wind = useLive(loadSolarWind, 60e3)
  const aurora = useLive(loadAurora, 5 * 60e3)
  const activity = useLive(loadActivity, 5 * 60e3)
  const [view, setView] = useState(START)
  const [distance, setDistance] = useState(DEFAULT_DISTANCE)
  const [country, setCountry] = useState<string | null>(null)
  // Side view, Sun on the left
  const showShield = () =>
    setView({ dir: toXYZ(15, subsolarPoint(new Date()).lon + 90), dist: SHIELD_DISTANCE })
  return (
    <main className="relative h-dvh overflow-hidden">
      <Globe view={view} distance={distance} onDistance={setDistance}
        wind={wind.data} aurora={aurora.data} country={country} onCountry={setCountry} />
      <h1 className="pointer-events-none absolute top-0 left-0 p-4 text-xl lg:p-5"
        style={{ color: 'var(--color-green)', textShadow: 'var(--text-glow-green)' }}>AURORA</h1>
      <CountryWindow id={country} />
      <div className="pointer-events-none absolute top-12 right-0 flex flex-col gap-3 p-4 lg:p-5">
        <SolarWindWindow wind={wind} />
        <MagneticWindow wind={wind} />
        <AuroraWindow aurora={aurora} />
      </div>
      <div className="pointer-events-none absolute inset-x-0 bottom-0 flex flex-col gap-3 p-4 sm:flex-row sm:items-end sm:justify-between lg:p-5">
        <div className="grid grid-cols-3 items-end gap-2 sm:flex sm:flex-col sm:items-start sm:gap-3">
          <ShieldWindow wind={wind} />
          <KpWindow activity={activity} />
          <AlertsWindow activity={activity} />
        </div>
        <Controls distance={distance} onDistance={setDistance} onShield={showShield} />
      </div>
    </main>
  )
}
